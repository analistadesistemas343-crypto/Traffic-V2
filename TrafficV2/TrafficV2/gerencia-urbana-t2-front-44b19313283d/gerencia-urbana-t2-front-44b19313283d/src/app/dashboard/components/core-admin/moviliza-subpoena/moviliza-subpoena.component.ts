import { Component, OnInit, inject, ViewChild, ViewContainerRef, OnDestroy, AfterViewInit, Input } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { firstValueFrom, Subject, Subscription, of as observableOf, Observable } from 'rxjs';
import { startWith, switchMap, catchError, map, mergeMap } from 'rxjs/operators';
import { ModalService } from '../../../services/modal.service';
import { FuntionsHelpers } from '../../../helpers/funtions';
import * as _ from 'lodash';

import { Store, select } from '@ngrx/store';
import { AppState } from '../../../../app.reducer';
import { AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';
import * as formActions from '../../../store/actions/forms.actions';
import * as modalActions from '../../../store/actions/modal.actions';
import * as movilizaActions from '../../../store/actions/moviliza.actions';
import { ModalComponent } from '../../utils/modal/modal.component';
import { IMovilizaReponse } from '../../../interfaces/IMoviliza';
import { selectMoviliza } from '../../../store/selector/moviliza.selector';
import { AdminCoreService } from '../../../services/admin-core.service';

@Component({
  selector: 'app-moviliza-subpoena',
  templateUrl: './moviliza-subpoena.component.html',
  styleUrls: ['./moviliza-subpoena.component.css']
})
export class MovilizaSubpoenaComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: false }) modalHost!: ViewContainerRef;

  // table variables
  public dataSource = new MatTableDataSource<any>();
  public displayedColumns: string[] = [];
  public component: string = 'moviliza';
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public movilizaData: any[];
  public $closeModal = new Subject<boolean>();
  public charge: any = false;

  // form variables
  public isLoadingResults: boolean = true;
  public isRateLimitReached: boolean = false;
  public validNameRoleRegister: boolean = false;
  public functionsServices: any;
  public liveAnnouncements: any;

  // Roles
  crearAction: boolean = true;
  editarAction: boolean = true;
  verActions: boolean = true;

  private store = inject(Store<AppState>);
  private store2 = inject(Store);
  private storeModal = inject(Store<AppStateWithModal>);
  private formStore = inject(Store<AppStateWithForms>);

  private $moviliza = this.store2.pipe(select(selectMoviliza));

  // General Services
  private readonly adminCoreService = inject(AdminCoreService);
  private readonly _liveAnnouncer = inject(LiveAnnouncer);
  private readonly modalService = inject(ModalService);

  // Subcriptions
  subpoenaSubcription: Subscription;
  uploadSubcription: Subscription;
  formSubcription: Subscription;
  coreSubcritriion: Subscription;
  serviceAdminCoreSubcription: Subscription;

  constructor() { }

  ngOnInit(): void {
    this.formStore.dispatch(formActions.sendInformationForms(undefined))
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer);

    this.subpoenaSubcription = this.store.select('auth')
      .subscribe((user: any) => {

        if (!_.isUndefined(user)) {
          user = user.user.menu;
          const userFilter: any = _.flattenDeep(user.filter(usr => usr.collapse === "radares").map(u => u.actions));
          this.crearAction = userFilter.filter(user => user.prefix === "crear")[0]?.selected;
          this.editarAction = userFilter.filter(user => user.prefix === "editar")[0]?.selected;
          this.verActions = userFilter.filter(user => user.prefix === "ver")[0]?.selected;
        } else {
        }
      });

  }

  ngAfterViewInit(): void {
    this.loadDataSourceData();
  }

  ngOnDestroy(): void {
    this.formSubcription?.unsubscribe();
    this.subpoenaSubcription?.unsubscribe();
    this.serviceAdminCoreSubcription?.unsubscribe();
  }

  loadDataSourceData() {
    this.isLoadingResults = false;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));

    this.serviceAdminCoreSubcription =this.paginator.page
      .pipe(
        startWith({}),
        mergeMap(() => {
          this.isLoadingResults = true;
          this.getAllMoviliza(this.paginator.pageSize, this.paginator.pageIndex + 1)
          return this.$moviliza
            .pipe(catchError(() => observableOf(null)))
        }),
        map((subpoena) => {
          this.isLoadingResults = false;
          this.isRateLimitReached = subpoena === null;
          if (subpoena == null) return [];
          this.totalData = subpoena.count;
          this.displayedColumns = subpoena.headers;
          return subpoena.data;
        }),
      )
      .subscribe(subpoenaData => {
        this.movilizaData = subpoenaData;
        this.dataSource = new MatTableDataSource(this.movilizaData);
        this.dataSource.sort = this.sort;
      });
    this.isLoadingResults = true;
  }

  getAllMoviliza(limit?: any, offset?: any) {
    this.store2.dispatch(movilizaActions.cargarMoviliza({
      limit,
      offset
    }));
  }
}
