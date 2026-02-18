import { Component, OnInit, AfterViewInit, ViewChild, ViewContainerRef, inject, OnDestroy, AfterContentChecked, AfterViewChecked } from '@angular/core';

import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { startWith, switchMap, catchError, map, takeUntil } from 'rxjs/operators';
import { Observable, of as observableOf, Subject, throwError, firstValueFrom, Subscription, take } from 'rxjs';
import { ModalService } from '../../../services/modal.service';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Validators } from '@angular/forms';
import * as _ from 'lodash';

import { FuntionsHelpers } from '../../../helpers/funtions';
import { ModalComponent } from '../../utils/modal/modal.component';
import { createWhiteList, editWhiteList } from '../../models/whiteLists.model';
import { WhiteList } from '../../../interfaces/whiteList.interface';

import { Store, select } from '@ngrx/store';
import * as whiteListActions from '../../../store/actions/whitelist.actions'
import * as modalActions from '../../../store/actions/modal.actions';
import * as formActions from '../../../store/actions/forms.actions';
import { AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';
import { AppState } from '../../../../app.reducer';
import { selectWhiteList } from '../../../store/selector/whitelist.selector';
import { AdminParameterWhitelistService } from '../../../services/admin-parameter-whitelist.service';
import { AdminParameterService } from '../../../services/admin-parameter.service';





@Component({
  selector: 'app-white-list',
  templateUrl: './white-list.component.html',
  styleUrls: ['./white-list.component.css']
})
export class WhiteListComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: true }) modalHost!: ViewContainerRef;

  public dataSource = new MatTableDataSource<WhiteList>();
  public displayedColumns: string[] = [];
  public component: string = 'whiteList';
  public isLoadingResults: boolean = false;
  public isRateLimitReached: boolean = false;
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public whiteListData: WhiteList[];
  public $closeModal = new Subject<boolean>();
  public secretariesToWhiteListForm: any;
  public liveAnnouncements: any;
  public regexTest = /^([A-Za-z]{3}\d{3}|[A-Za-z]{2}\d{4}|[A-Za-z]{2}\d{3}[A-Za-z]|[A-Za-z]\d{4,5}|[A-Za-z]{3}\d{2}[A-Za-z])$/g;

  // Roles
  crearAction: boolean = true;
  editarAction: boolean = true;
  verActions: boolean = true;

  // Ngrx
  private store = inject( Store<AppState> );
  private store2 = inject( Store );
  private storeModal = inject( Store<AppStateWithModal> );
  private formStore = inject(Store<AppStateWithForms>);
  private $whiteLists = this.store2.pipe(select(selectWhiteList));


  // General Services
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);
  private readonly adminParameterWhitelistService = inject
  (AdminParameterWhitelistService);
  private readonly adminParameterService = inject(AdminParameterService);


  // Subcriptions
  whiteListsSubcription: Subscription;
  formSubcription: Subscription;
  formdat: any;
  userSubcription: Subscription;


  public form = {
    plate: ['', [Validators.maxLength(10), Validators.minLength(1), Validators.pattern(this.regexTest),Validators.required]],
    secretarie_id: ['', [ Validators.minLength(1), Validators.required]],
    observation: [''],
  }

  constructor() { }

  ngOnInit(): void {

    this.userSubcription = this.store.select('auth')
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
    



    this.formStore.dispatch(formActions.sendInformationForms(undefined))
    this.liveAnnouncements = new FuntionsHelpers(this._liveAnnouncer);
    this.adminParameterService.getAllSecretariesFromUserForm().subscribe((secretarie: []) => {
      this.secretariesToWhiteListForm = secretarie;
    })

    this.loadFormdata();
  }

  ngAfterViewInit(): void {
    this.loadDataSourceData();
  }
  
  ngOnDestroy(): void {
    // this.whiteListsSubcription.unsubscribe();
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
        this.getAllWhiteList( this.paginator.pageSize, this.paginator.pageIndex + 1)
        return this.$whiteLists
        .pipe(catchError(() => observableOf(null)))
      }),
      map((whiteList) => {
        this.isLoadingResults = false;
        this.isRateLimitReached = whiteList === null;
        if (whiteList == null) return [];
        this.totalData = whiteList.count;
        this.displayedColumns = whiteList.headers;
        return whiteList.data;
      }),
    )
    .subscribe(whiteListData => {
      this.whiteListData = whiteListData;
      this.dataSource = new MatTableDataSource(this.whiteListData);
      this.dataSource.sort = this.sort;
    });
    this.isLoadingResults = true;
  }

  loadComponent(action?: string, row?: any): void {
    this.modalHost.clear();
    const modal = this.modalHost.createComponent(ModalComponent);
    const dataReducerModal = {
      properties: createWhiteList,
      component: this.component,
      fbuilt: this.form,
      valuesToEdit: row,
      aditionalParams: {
        secretariesToFrom: this.secretariesToWhiteListForm,
      }
    }

    action !== 'create' ? dataReducerModal : delete dataReducerModal.valuesToEdit;
    action !== 'create' ? dataReducerModal.properties = editWhiteList : dataReducerModal;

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
          this.whiteListEdited(data);
        } else {
          this.whitelistCreate(data);
        }
      }
    });

  }

  whitelistCreate(data: any) {
    try {
      this.adminParameterWhitelistService.createWhiteList(data)
      .pipe(
        catchError((error): any => {
          this.liveAnnouncements.showNotification('top', 'right', 4, `Ohh!, ha ocurrido un error inesperado - Verifica la información registrada`);
          observableOf(error);
        })
      )
      .subscribe(async (userReponse: any) => {
        if (userReponse !== null) {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
          this.$closeModal.next(false);
        } else {
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Placa agregada con exito.');
          this.$closeModal.next(true);
          this.getAllWhiteList( this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
      });
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
      return;
    }
  }

  whiteListEdited(data) {
    const { id, plate, observation, secretarie_id } = data;
    const dataToEdit = {
      plate,
      observation,
      secretarie_id
    }
    try {
      this.adminParameterWhitelistService.updateWhiteList(id, dataToEdit)
      .subscribe(async (response) => {
        if (response  !== null ) {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
          this.$closeModal.next(false);
        } else {
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Placa editada con exito.');
          this.$closeModal.next(true);
          this.getAllWhiteList( this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
      });
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
      return;
    }
  }

  getAllWhiteList(limit?: any, offset?: any) {
    this.store2.dispatch( whiteListActions.cargarWhiteLists({
      limit,
      offset
    }));
  }
}
