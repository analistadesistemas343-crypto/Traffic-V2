import { Component, OnInit, AfterViewInit, ViewChild, ViewContainerRef, inject, OnDestroy } from '@angular/core';
import { ModalService } from '../../../services/modal.service';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { ISecretaries } from '../../../interfaces/secretaries.interface';
import { AdminParameterService } from '../../../services/admin-parameter.service';
import { FuntionsHelpers } from '../../../helpers/funtions';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { startWith, switchMap, catchError, map } from 'rxjs/operators';
import { Observable, of as observableOf, Subject, throwError, firstValueFrom, Subscription } from 'rxjs';
import { ModalComponent } from '../../utils/modal/modal.component';
import { Validators } from '@angular/forms';
import { createSecretarie, editSecretarie } from '../../models/secretaries.model';
import { IResponseUserCreateOrUpdate, IUserCreate } from '../../../interfaces/user.interface';
import * as _ from 'lodash';

import { Store, select } from '@ngrx/store';
import { AppState } from '../../../../app.reducer';
import { AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';
import * as modalActions from '../../../store/actions/modal.actions';
import { selectSecretaries } from '../../../store/selector/secretaries.selector';
import * as secretariesActions from '../../../store/actions/secretaries.actions'
import * as formActions from '../../../store/actions/forms.actions';

@Component({
  selector: 'app-secretaries',
  templateUrl: './secretaries.component.html',
  styleUrls: ['./secretaries.component.css'],
  providers: [ModalService]
})
export class SecretariesComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: true }) modalHost!: ViewContainerRef;


  public dataSource = new MatTableDataSource<ISecretaries>();
  public displayedColumns: string[] = [];
  public component: string = 'secretaries';
  public isLoadingResults: boolean = true;
  public isRateLimitReached: boolean = false;
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public secretariesData: ISecretaries[];
  public $closeModal = new Subject<boolean>();
  public liveAnnouncements: any;
  public charge: any = false;
  
  // Regex
  private urlRegex = /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w\.-]+)+[\w\-\._~:/?#[\]@!\$&'\(\)\*\+,;=.]+$/;
  private emailPattern = "^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$";
  private specialCharapterRegex = `^(?:(?![.'"*])[a-zA-Z])+$`
  private onlyNumberRegex = `^[0-9]*$`;

  // Roles
  crearAction: boolean = false;
  editarAction: boolean = false;
  verActions: boolean = false;
  
  // Ngrx
  private store = inject( Store<AppState> );
  private store2 = inject( Store );
  private storeModal = inject( Store<AppStateWithModal> );
  private formStore = inject(Store<AppStateWithForms>);
  private $secretaries= this.store2.pipe(select(selectSecretaries));


  // General Services
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);
  private readonly adminParameterService = inject
  (AdminParameterService);

  // Subcriptions
  secretarieSubcription: Subscription;
  formSubcription: Subscription;

  public form = {
    name: ['', [Validators.maxLength(50), Validators.minLength(1), Validators.pattern(this.specialCharapterRegex), Validators.required]],
    address: ['', [Validators.maxLength(50), Validators.minLength(1), Validators.required]],
    nit: ['', [Validators.required, Validators.pattern(this.onlyNumberRegex)]],
    email_1: ['', [Validators.maxLength(50), Validators.minLength(1), Validators.required,  Validators.pattern(this.emailPattern)]],
    phone: ['', [Validators.maxLength(50), Validators.minLength(4), Validators.pattern(/^-?(0|[0-9]\d*)?$/), Validators.required]],
    days_attentions: ['', [Validators.maxLength(50), Validators.minLength(4)]],
    working_hours_am: ['', [Validators.maxLength(50), Validators.minLength(4), , Validators.required]],
    working_hours_pm: ['', [Validators.maxLength(50), Validators.minLength(4), , Validators.required]],
    email_2: ['', [Validators.maxLength(50), Validators.minLength(1), Validators.pattern(this.emailPattern)]],
    page: ['', [Validators.maxLength(200), Validators.minLength(4),
    Validators.pattern(this.urlRegex)]],
    comparecer: ['', [Validators.maxLength(50), Validators.minLength(4)]],
    city: [''],
  }

  constructor() { }

  ngOnInit(): void {
    this.formStore.dispatch(formActions.sendInformationForms(undefined))
    this.liveAnnouncements = new FuntionsHelpers(this._liveAnnouncer);
    this.secretarieSubcription = this.store.select('auth')
    .subscribe( (user: any) => {
      if (!_.isUndefined(user)) {
        user = user.user.menu;
        const userFilter: any = _.flattenDeep(user.filter(usr => usr.collapse === "parametros").map(u => u.actions));
        this.crearAction = userFilter.filter(user => user.prefix === "crear")[0]?.selected;
        this.editarAction = userFilter.filter(user => user.prefix === "editar")[0]?.selected;
        this.verActions = userFilter.filter(user => user.prefix === "ver")[0]?.selected;
      } else {
      }
    });
    this.loadFormdata();
  }

  ngAfterViewInit(): void {
    // if (this.verActions) {
      this.loadDataSourceData();
    // }
  }

  ngOnDestroy(): void {
    this.secretarieSubcription.unsubscribe();
    this.formSubcription.unsubscribe();
  }

  loadDataSourceData() {
    this.isLoadingResults = false;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));

    this.paginator.page
    .pipe(
      startWith({}),
      switchMap(() => {
        this.isLoadingResults = true;
        this.getAllSecretaries( this.paginator.pageSize, this.paginator.pageIndex + 1)
        return this.$secretaries
        .pipe(catchError(() => observableOf(null)))
      }),
      map((secretaries) => {
        this.isLoadingResults = false;
        this.isRateLimitReached = secretaries === null;
        if (secretaries == null) return [];
        this.totalData = secretaries.count;
        this.displayedColumns = secretaries.headers;
        return secretaries.data;
      }),
    )
    .subscribe(secretariesData => {
      // this.isLoadingResults = false;
      this.secretariesData = secretariesData;
      this.dataSource = new MatTableDataSource(this.secretariesData);
      this.dataSource.sort = this.sort;
    });
    this.isLoadingResults = true;
  }

  loadComponent(action?: string, row?: any): void {
    this.modalHost.clear();
    const modal = this.modalHost.createComponent(ModalComponent);
    const dataReducerModal = {
      properties: createSecretarie,
      component: this.component,
      fbuilt: this.form,
      valuesToEdit: row,
      aditionalParams: {
        getDepartament: this.adminParameterService.getDepartament()
      }
    }

    action !== 'create' ? dataReducerModal : delete dataReducerModal.valuesToEdit;
    action !== 'create' ? dataReducerModal.properties = editSecretarie : dataReducerModal;
    action !== 'create' ? dataReducerModal : dataReducerModal.aditionalParams['getItem'] = this.adminParameterService.getCity()

    this.storeModal.dispatch(modalActions.cargarComponentsModal(dataReducerModal));

    modal.instance.closeModal$ = this.$closeModal;
  }

  loadFormdata() {
    this.formSubcription = this.formStore.select('form')
    .pipe(
      catchError((error): any => {
        this.$closeModal.next(false)
        this.liveAnnouncements.showNotification('top', 'right', 4, `Ohh!, ha ocurrido un error inesperado - Verifica la información registrada`);
        observableOf(error);
      })
    )
    .subscribe(({ action, data }) => {
      if (!_.isUndefined(data)) {
        if (action !== 'create' ) {
          this.secretarieEdit(data);
        } else {
          this.secretariesCreate(data);
        }
      }
    });

  }

  async secretariesCreate(data) {
    const { actions, name, address, nit, email_1, phone ,...rest }: any = data;
    const secretariesCreating = {
      name,
      address,
      nit,
      email_1,
      phone: `57${ phone }`,
      settings: {
        ...rest
      }
    }

    try {
      this.adminParameterService.create(secretariesCreating)
      .pipe(
        catchError((error): any => {
          this.liveAnnouncements.showNotification('top', 'right', 4, `Ohh!, ha ocurrido un error inesperado - Verifica la información registrada`);
          observableOf(error);
        })
      )
      .subscribe( async (response: any) => {
        if (response !== null) {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
          this.$closeModal.next(false);
        } else {
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Secretaria creada con exito.');
          this.$closeModal.next(true);
          this.getAllSecretaries( this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
        this.getAllSecretaries( this.paginator.pageSize, this.paginator.pageIndex + 1);
      });
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
      return
    }
  }

  async secretarieEdit(data) {
    const { id, name, address, nit, email_1, phone, ...rest } = data;

    const formatData = {
      name,
      address,
      nit,
      email_1,
      phone,
      settings: {
        ...rest
      }
    }
    try {
      this.adminParameterService.updateSecretarie(id,formatData)
      .subscribe( async(reponse) => {
        if (reponse  !== null ) {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
          this.$closeModal.next(false);
        } else {
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Secretarie editada con exito.');
          this.$closeModal.next(true);
          this.getAllSecretaries( this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
      });
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
      return;
    }

  }

  getAllSecretaries(limit?: any, offset?: any) {
    this.store2.dispatch( secretariesActions.cargarSecretarias({
      limit,
      offset
    }));
  }

}
