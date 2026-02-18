import { Component, OnInit, AfterViewInit, ViewChild, ViewContainerRef, inject, OnDestroy, AfterContentChecked, AfterViewChecked } from '@angular/core';

import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';



import { Store, select } from '@ngrx/store';
import * as infractionsActions from '../../../store/actions/infractions.actions';
import { Infraction } from '../../../interfaces/infractions.interface';


import { startWith, switchMap, catchError, map, takeUntil } from 'rxjs/operators';
import { Observable, of as observableOf, Subject, throwError, firstValueFrom, Subscription, take } from 'rxjs';
import { ModalService } from '../../../services/modal.service';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { AdminParameterInfractionsService } from '../../../services/admin-parameter-infractions.service';
import { FuntionsHelpers } from '../../../helpers/funtions';
import { ModalComponent } from '../../utils/modal/modal.component';
import { createInfractions, editInfractions } from '../../models/infractions.model';
import { AppStateWithInfractions, AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';
import * as modalActions from '../../../store/actions/modal.actions';
import { Validators } from '@angular/forms';
import { selectInfractions } from '../../../store/selector/infractions.selector';
import { cargarInfracciones, crearInfracciones } from '../../../store/actions/infractions.actions';

import ls from 'localstorage-slim';
import * as _ from 'lodash';
import { getFormSecre } from '../../../store/selector/form.selector';
import * as formActions from '../../../store/actions/forms.actions';


@Component({
  selector: 'app-infractions',
  templateUrl: './infractions.component.html',
  styleUrls: ['./infractions.component.css'],
  providers: [ModalService]
})
export class InfractionsComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: true }) modalHost!: ViewContainerRef;


  public dataSource = new MatTableDataSource<Infraction>();
  public displayedColumns: string[] = [];
  public component: string = 'infractions';
  public isLoadingResults: boolean = true;
  public isRateLimitReached: boolean = false;
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public infractionsData: Infraction[];
  public $closeModal = new Subject<boolean>();
  public liveAnnouncements: any;

  // Roles
  crearAction: boolean = false;
  editarAction: boolean = false;
  verActions: boolean = false;

  
  // Ngrx
  private store = inject( Store<AppStateWithInfractions> );
  private store2 = inject( Store );
  private storeModal = inject( Store<AppStateWithModal> );
  private formStore = inject(Store<AppStateWithForms>);
  private $infractions = this.store2.pipe(select(selectInfractions));


  // General Services
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);
  private readonly adminParameterInfractionsService = inject
  (AdminParameterInfractionsService);
  private onlyNumberRegex = `^[0-9]*$`;

  // Subcriptions
  infractionsSubcription: Subscription;
  formSubcription: Subscription;

  public form = {
    code: ['', [Validators.maxLength(10), Validators.minLength(1), Validators.required]],
    description: ['', [ Validators.minLength(1), Validators.required]],
    value: ['', [Validators.required, Validators.pattern(this.onlyNumberRegex)]],
    interval_days: ['', [Validators.maxLength(10), Validators.minLength(1), Validators.required, Validators.pattern(this.onlyNumberRegex)]],
    status: [false],
  }

  constructor() { }

  ngOnInit(): void {
    this.formStore.dispatch(formActions.sendInformationForms(undefined))
    this.liveAnnouncements = new FuntionsHelpers(this._liveAnnouncer);
    this.infractionsSubcription = this.store.select('auth')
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
    this.infractionsSubcription.unsubscribe();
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
        this.getAlInfractions( this.paginator.pageSize, this.paginator.pageIndex + 1)
        return this.$infractions
        .pipe(catchError(() => observableOf(null)))
      }),
      map((infractions) => {
        this.isLoadingResults = false;
        this.isRateLimitReached = infractions === null;
        if (infractions == null) return [];
        this.totalData = infractions.count;
        this.displayedColumns = infractions.headers;
        return infractions.data;
      }),
    )
    .subscribe(infractionData => {
      this.isLoadingResults = false;
      this.infractionsData = infractionData;
      this.dataSource = new MatTableDataSource(this.infractionsData);
      this.dataSource.sort = this.sort;
    });
    this.isLoadingResults = true;
  }

  loadComponent(action?: string, row?: any) {
    this.modalHost.clear();
    const modal = this.modalHost.createComponent(ModalComponent);
    const dataReducerModal = {
      properties: createInfractions,
      component: this.component,
      fbuilt: this.form,
      valuesToEdit: row
    }
    
    action !== 'create' ? dataReducerModal : delete dataReducerModal.valuesToEdit;
    action !== 'create' ? dataReducerModal.properties = editInfractions : dataReducerModal
    
    this.storeModal.dispatch(modalActions.cargarComponentsModal(dataReducerModal));
    modal.instance.closeModal$ = this.$closeModal;
  }

  loadFormdata( ) {
    this.formSubcription = this.formStore.select('form')
    .pipe(
      catchError((error): any => {
        this.$closeModal.next(false)
        this.liveAnnouncements.showNotification('top', 'right', 4, `Ohh!, ha ocurrido un error inesperado - Verifica la información registrada`);
        observableOf(error);
      })
    )
    .subscribe(({ action, data, modal }) => {
      if (!_.isUndefined(data)) {
        if (action !== 'create' ) {
          this.InfractionsEdit(data);
        } else {
          this.InfractionsCreate(data);
        }
      }
    });

  }

  InfractionsCreate(values) {
    try {
      this.adminParameterInfractionsService.createInfractions(values)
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
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Infraccion creada con exito.');
          this.$closeModal.next(true);
          this.getAlInfractions( this.paginator.pageSize, this.paginator.pageIndex + 1)
        }
      });
      // this.getAlInfractions( this.paginator.pageSize, this.paginator.pageIndex + 1);
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
      return
    }
  }

  InfractionsEdit({id, actions,...rest}) {
    try {
      this.adminParameterInfractionsService.updateInfractions(id, rest)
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
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Infraccion editada con exito.');
          this.$closeModal.next(true);
          this.getAlInfractions( this.paginator.pageSize, this.paginator.pageIndex + 1)
        }
      });

    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
      return
    }
  }

  getAlInfractions(limit?: any, offset?: any) {
    this.store2.dispatch( infractionsActions.cargarInfracciones({
      limit,
      offset
    }));
  }

}
