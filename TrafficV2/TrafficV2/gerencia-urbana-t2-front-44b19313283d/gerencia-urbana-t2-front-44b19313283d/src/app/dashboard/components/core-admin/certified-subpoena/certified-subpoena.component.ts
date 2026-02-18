import { Component, OnInit, inject, ViewChild, ViewContainerRef, OnDestroy, AfterViewInit, Input } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Subject, Subscription, of as observableOf, throwError } from 'rxjs';
import { startWith, switchMap, catchError, map } from 'rxjs/operators';
import { ModalService } from '../../../services/modal.service';
import { FuntionsHelpers } from '../../../helpers/funtions';
import * as _ from 'lodash';

import { Store, select } from '@ngrx/store';
import { AppState } from '../../../../app.reducer';
import { AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';
import * as formActions from '../../../store/actions/forms.actions';
import * as modalActions from '../../../store/actions/modal.actions';
import * as subpoenaCertificateActions from '../../../store/actions/certificate.actions';

import { ModalComponent } from '../../utils/modal/modal.component';
import { IComparendo, Datum } from '../../../interfaces/IComparendo';
import { selectSubpoenaCertificate } from '../../../store/selector/certificate.selector';
import { AdminCoreService } from '../../../services/admin-core.service';
import { createSubpoenaCertified } from '../../models/subpoena.model';
import { SelectionModel } from '@angular/cdk/collections';


@Component({
  selector: 'app-certified-subpoena',
  templateUrl: './certified-subpoena.component.html',
  styleUrls: ['./certified-subpoena.component.css'],
  providers: [ModalService]
})
export class CertifiedSubpoenaComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: false }) modalHost!: ViewContainerRef;
  
  // table variables
  public dataSource = new MatTableDataSource<IComparendo>();
  public selection = new SelectionModel<IComparendo>(true, []);
  public displayedColumns: string[] = [];
  public component: string = 'subpoenaCerified_edit';
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public subpoenaCertificateData: IComparendo[];
  public $closeModal = new Subject<boolean>();
  public charge: any = false;


  // form variables
  public isLoadingResults: boolean = true;
  public isRateLimitReached: boolean = false;
  public validNameRoleRegister: boolean = false;
  public functionsServices: any;
  public liveAnnouncements: any;
  public idSubpoena: any;

  
  // Roles
  crearAction: boolean = true;
  editarAction: boolean = true;
  verActions: boolean = true;

  private store = inject(Store<AppState>);
  private store2 = inject(Store);
  private storeModal = inject(Store<AppStateWithModal>);
  private formStore = inject(Store<AppStateWithForms>);

  private $subpoenaCertificate = this.store2.pipe(select(selectSubpoenaCertificate));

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
      this.loadFormdata();

  }

  ngAfterViewInit(): void {
    this.loadDataSourceData();
  }

  ngOnDestroy(): void {
    this.formSubcription.unsubscribe();
    this.subpoenaSubcription.unsubscribe();
    this.serviceAdminCoreSubcription?.unsubscribe();
    this.coreSubcritriion?.unsubscribe();
  }

  loadDataSourceData() {
    this.isLoadingResults = false;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));
    // TODO: Realizar este unsubscribe en todos los demas dservices
    this.serviceAdminCoreSubcription = this.paginator.page
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          this.getAllSubpoenasCertificate(this.paginator.pageSize, this.paginator.pageIndex + 1)
          return this.$subpoenaCertificate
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
        this.subpoenaCertificateData = subpoenaData;
        this.dataSource = new MatTableDataSource(this.subpoenaCertificateData);
        this.dataSource.sort = this.sort;
      });
      this.isLoadingResults = true;
  }

  async loadComponent(action: string, row: any) {
    this.idSubpoena = row.Id;
    this.modalHost.clear();
    const modal = this.modalHost.createComponent(ModalComponent);
    const dataReducerModal = {
      properties: createSubpoenaCertified,
      component: this.component,
      fbuilt: [],
      valuesToEdit: row,
    }
    this.storeModal.dispatch(modalActions.cargarComponentsModal(dataReducerModal));
    modal.instance.closeModal$ = this.$closeModal;
  }

  loadFormdata() {
    this.formSubcription = this.formStore.select('form')
      .pipe(
        catchError((error): any => {
          this.$closeModal.next(false)
          this.functionsServices.showNotification('top', 'right', 4, `Ohh!, ha ocurrido un error inesperado - Verifica la información registrada`);
          observableOf(error);
        })
      )
      .subscribe(async ({ action, data }) => {
        if (!_.isUndefined(data)) {
          if (action === 'decertify') {
            this.decertifySubpoena()
          }
        }
      });
  }

  decertifySubpoena() {
    this.$closeModal.next(true);
    this.getAllSubpoenasCertificate( this.paginator.pageSize, this.paginator.pageIndex + 1);
  }

  getAllSubpoenasCertificate(limit?: any, offset?: any) {
    this.store2.dispatch(subpoenaCertificateActions.cargarSubpoenaCertificate({
      limit,
      offset
    }));
  }


  // checkboxes
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  toggleAllRows() {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }

    this.selection.select(...this.dataSource.data);
  }

  checkboxLabel(row?: any): string {
    // console.log("🚀 ~ file: certified-subpoena.component.ts:209 ~ CertifiedSubpoenaComponent ~ checkboxLabel ~ row:", row)
    if (!row) {
      return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.Id + 1}`;
  }

  /**
   * Envía a Moviliza v2: solo IDs. El backend carga los comparendos desde la DB.
   */
  validSelection() {
    const ids = this.selection.selected.map((s: any) => s.Id);
    if (!ids.length) return;

    this.coreSubcritriion = this.adminCoreService.sendToMovilizaV2(ids).pipe(
      catchError((error) => {
        const message = error?.error?.message || error?.message || 'Error al enviar a Moviliza';
        this.functionsServices.showNotification('top', 'right', 4, message);
        return throwError(() => error);
      })
    ).subscribe({
      next: (response: any) => {
        const isError = response?.status != null && response.status !== 200;
        if (isError) {
          this.functionsServices.showNotification('top', 'right', 4, response?.message || 'Error al enviar a Moviliza');
        } else {
          this.functionsServices.showNotification('top', 'right', 2, response?.message || 'Comparendos enviados a Moviliza correctamente');
          this.selection.clear();
          this.getAllSubpoenasCertificate(this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
      },
      error: () => {
        this.functionsServices.showNotification('top', 'right', 4, 'Error inesperado al enviar a Moviliza. Verifica la información.');
      }
    });
  }
}
