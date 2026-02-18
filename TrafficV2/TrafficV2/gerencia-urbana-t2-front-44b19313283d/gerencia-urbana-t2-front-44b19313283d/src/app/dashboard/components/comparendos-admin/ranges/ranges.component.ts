import { Component, OnInit, ViewChild, ViewContainerRef, OnDestroy, AfterViewInit, inject } from '@angular/core';
import { Validators } from '@angular/forms';
import { LiveAnnouncer } from '@angular/cdk/a11y';

import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Subject, Subscription, of as observableOf, take, firstValueFrom } from 'rxjs';
import { startWith, switchMap, catchError, map, takeLast } from 'rxjs/operators';
import * as _ from 'lodash';

import { ModalService } from '../../../services/modal.service';
import { IRanges } from '../../../interfaces/IRanges';
import { AdminParameterService } from '../../../services/admin-parameter.service';
import { AdminComparendosRangesService } from '../../../services/admin-comparendos-ranges.service';

import { AppState } from '../../../../app.reducer';
import { Store, select } from '@ngrx/store';
import { AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';
import { selectRange } from '../../../store/selector/ranges.selector';
import * as formActions from '../../../store/actions/forms.actions';
import * as rangeActions from '../../../store/actions/ranges.actions';
import * as modalActions from '../../../store/actions/modal.actions';
import { FuntionsHelpers } from '../../../helpers/funtions';
import { ModalComponent } from '../../utils/modal/modal.component';
import { createRange, editRange } from '../../models/range.model';


@Component({
  selector: 'app-ranges',
  templateUrl: './ranges.component.html',
  styleUrls: ['./ranges.component.css'],
  providers: [ModalService]
})
export class RangesComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: true }) modalHost!: ViewContainerRef;

  public dataSource = new MatTableDataSource<IRanges>();
  public displayedColumns: string[] = [];
  public component: string = 'ranges';
  public isLoadingResults: boolean = true;
  public isRateLimitReached: boolean = false;
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public rangesData: IRanges[];
  public $closeModal = new Subject<boolean>();
  public secretariesToWhiteListForm: any;
  public liveAnnouncements: any;
  public charge: any = false;

  // Regex
  private onlyNumberRegex = /^[0-9]*$/;


  // Roles
  crearAction: boolean = true;
  editarAction: boolean = true;
  verActions: boolean = true;

  // Ngrx
  private store = inject( Store<AppState> );
  private store2 = inject( Store );
  private storeModal = inject( Store<AppStateWithModal> );
  private formStore = inject(Store<AppStateWithForms>);
  private $ranges = this.store2.pipe(select(selectRange));

  // General Services
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);
  private readonly adminComparendosRangesService = inject(AdminComparendosRangesService);
  private readonly adminParameterService = inject(AdminParameterService);

  // Subcriptions
  rangeSubcription: Subscription;
  formSubcription: Subscription;
  secretariesFormFrontSubscription: Subscription;
  public form = {
    initial_range: ['', [Validators.min(1), Validators.required, Validators.pattern(this.onlyNumberRegex)]],
    end_range: ['', [Validators.min(1), Validators.required, Validators.pattern(this.onlyNumberRegex)]],
    secretarie: [''],
    status: [false]
  }
  constructor() {}


  ngOnInit(): void {
    this.formStore.dispatch(formActions.sendInformationForms(undefined));
    this.liveAnnouncements = new FuntionsHelpers(this._liveAnnouncer);
    this.rangeSubcription = this.store.select('auth')
    .subscribe( (user: any) => {

      if (!_.isUndefined(user)) {
        user = user.user.menu;
        const userFilter: any = _.flattenDeep(user.filter(usr => usr.collapse === "radares").map(u => u.actions));
        this.crearAction = userFilter.filter(user => user.prefix === "crear")[0]?.selected;
        this.editarAction = userFilter.filter(user => user.prefix === "editar")[0]?.selected;
        this.verActions = userFilter.filter(user => user.prefix === "ver")[0]?.selected;
      } else { }
    });

    this.secretariesFormFrontSubscription = this.adminParameterService.getAllSecretariesFromUserForm().subscribe((secretarie: []) => {
      this.secretariesToWhiteListForm = secretarie;
    });

    this.loadFormdata();
  }

  ngAfterViewInit(): void {
    this.loadDataSourceData();
  }

  ngOnDestroy(): void {
    this.formSubcription.unsubscribe();
    this.rangeSubcription .unsubscribe();
    this.secretariesFormFrontSubscription?.unsubscribe();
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
        this.getAllRanges( this.paginator.pageSize, this.paginator.pageIndex + 1)
        return this.$ranges
        .pipe(catchError(() => observableOf(null)))
      }),
      map((ranges) => {
        this.isLoadingResults = false;
        this.isRateLimitReached = ranges === null;
        if (ranges == null) return [];
        this.totalData = ranges.count;
        this.displayedColumns = ranges.headers;
        return ranges.data;
      }),
    )
    .subscribe(rangesData => {
      this.rangesData = rangesData;
      this.dataSource = new MatTableDataSource(this.rangesData);
      this.dataSource.sort = this.sort;
    });
    this.isLoadingResults = true;
  }

  loadComponent(action?: string, row?: any): void {
    this.modalHost.clear();
    const modal = this.modalHost.createComponent(ModalComponent);
    const dataReducerModal = {
      properties: createRange,
      component: this.component,
      fbuilt: this.form,
      valuesToEdit: row,
      aditionalParams: {
        secretariesToFrom: this.secretariesToWhiteListForm,
      }
    }

    action !== 'create' ? dataReducerModal.component = 'ranges_edit': dataReducerModal.component = this.component;
    action !== 'create' ? dataReducerModal : delete dataReducerModal.valuesToEdit;
    action !== 'create' ? dataReducerModal.properties = editRange : dataReducerModal;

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
        if (action === 'edit' ) {
          this.rangeEdited(data);
        } else if ( action === 'edit-range' ) {
          this.rangeOnlyEdited(data);
        } else if (action === 'create') {
          this.rangeCreate(data);
        } 
        else {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
        }
      }
    });

  }

  rangeCreate(data: any) {
    const { status, secretarie, initial_range, end_range }: any = data;

    const rangeCreating = {
      initial_range,
      final_range: end_range,
      state: status,
      secretarie_id: secretarie
    }

    try {
      this.adminComparendosRangesService.createRanges(rangeCreating)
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
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Rango creado con exito.');
          this.$closeModal.next(true);
          this.getAllRanges( this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
      });
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
      return;
    }
  }

  rangeEdited(data: any) {
    const { id, blocked } = data;
    const data2 = {
      state: blocked
    }
    try {
      this.adminComparendosRangesService.updateStatusRangesById(id, data2)
      .subscribe(async (response) => {
        if (response  !== null ) {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
          this.$closeModal.next(false);
        } else {
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Sin Bloqueo modificado con exito.');
          this.$closeModal.next(true);
          this.getAllRanges( this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
      });
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
      return;
    }
  }

  rangeOnlyEdited(data: any) {
    const { id, initial_range ,end_range } = data;
    const body = {
      initial_range,
      final_range: end_range
    }

    try {
      this.adminComparendosRangesService.updateRangesById(id, body)
      .subscribe(async (response) => {
        if (response  !== null ) {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
          // this.$closeModal.next(false);
        } else {
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Excepciones creadas con con exito.');
          this.$closeModal.next(true);
          this.getAllRanges( this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
      });
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
      return;
    }
  }

  getAllRanges(limit?: any, offset?: any) {
    this.store2.dispatch( rangeActions.cargarRanges({
      limit,
      offset
    }));
  }
}
