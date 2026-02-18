import { Component, OnInit, inject, ViewChild, ViewContainerRef, OnDestroy, AfterViewInit, Input } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { firstValueFrom, Subject, Subscription, of as observableOf, Observable } from 'rxjs';
import { startWith, switchMap, catchError, map } from 'rxjs/operators';
import { ModalService } from '../../../services/modal.service';
import { FuntionsHelpers } from '../../../helpers/funtions';
import * as _ from 'lodash';
import moment from 'moment-timezone';


import { Store, select } from '@ngrx/store';
import { AppState } from '../../../../app.reducer';
import { AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';
import * as formActions from '../../../store/actions/forms.actions';
import * as modalActions from '../../../store/actions/modal.actions';
import * as subpoenaByCertifyActions from '../../../store/actions/subpoenaByCertify.actions';

import { ModalComponent } from '../../utils/modal/modal.component';
import { IComparendo } from '../../../interfaces/IComparendo';
import { selectSubpoenaByCertify } from '../../../store/selector/subpoenaByCertify.selector';
import { AdminCoreService } from '../../../services/admin-core.service';
import { createSubpoenaByCertify } from '../../models/subpoena.model';
import ls from 'localstorage-slim';
import { NotificationsService } from '../../../../services/notifications.service';

@Component({
  selector: 'app-to-certify-subpoena',
  templateUrl: './to-certify-subpoena.component.html',
  styleUrls: ['./to-certify-subpoena.component.css'],
  providers: [ModalService]
})
export class ToCertifySubpoenaComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: false }) modalHost!: ViewContainerRef;

  // table variables
  public dataSource = new MatTableDataSource<IComparendo>();
  public displayedColumns: string[] = [];
  public component: string = 'subpoenaByCertify_edit';
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public subpoenaByCertifyData: IComparendo[];
  public $closeModal = new Subject<boolean>();
  public charge: any = false;
  public statusDbChanged: boolean = false;
  public emailOcup: string = '';

  // form variables
  public isLoadingResults: boolean = true;
  public isRateLimitReached: boolean = false;
  public validNameRoleRegister: boolean = false;
  public functionsServices: any;
  public liveAnnouncements: any;
  public esAgente = false;
  public canRejectSubpoena = false;

  public idSubpoena: any;
  public disableButton: boolean = false;

  // Roles
  crearAction: boolean = true;
  editarAction: boolean = true;
  verActions: boolean = true;

  // Ngrx
  private readonly store = inject(Store<AppState>);
  private readonly store2 = inject(Store);
  private readonly storeModal = inject(Store<AppStateWithModal>);
  private readonly formStore = inject(Store<AppStateWithForms>);
  private readonly notificationService = inject(NotificationsService);
  private readonly $subpoenaByCertify = this.store2.pipe(select(selectSubpoenaByCertify));

  private readonly adminCoreService = inject(AdminCoreService);
  private readonly _liveAnnouncer = inject(LiveAnnouncer);

  private readonly modalService = inject(ModalService);

  // Subcriptions
  subpoenaSubcription: Subscription;
  uploadSubcription: Subscription;
  formSubcription: Subscription;
  coreSubcritriion: Subscription;
  serviceAdminCoreSubcription: Subscription;
  socketSubcription: Subscription;
  socketSubcription2: Subscription;
  paginatorSubcription: Subscription;
  sortSubcription: Subscription;
  closeModalSubcription: Subscription;

  constructor() {
  }

  ngOnInit(): void {
    this.getStatus();
    this.formStore.dispatch(formActions.sendInformationForms(undefined))
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer);
    this.subpoenaSubcription = this.store.select('auth')
      .subscribe((user: any) => {
        // TODO: Cuando el usuario certifica pero no es un agente, tomar el certified_as
        if (!_.isUndefined(user)) {
          this.esAgente = user.user.is_agent;
          const roleName = (user.user.role?.name || '').toString().toLowerCase();
          const trimRoleName = roleName.toLowerCase().trim();
          this.canRejectSubpoena = this.esAgente || trimRoleName === 'admin' || trimRoleName === 'super admin';
          const actualDate = moment().tz('America/Bogota').format('YYYY-MM-DD');
          if (user.user.is_agent) {
            const diffTwoDates = moment(user.user.user_who_certificate_date).diff(actualDate, 'days')
            if (diffTwoDates <= 5 && diffTwoDates > 0) {
              this.functionsServices.showNotification('top', 'right', 6, `Señor Agente en ${diffTwoDates} dias, ya no podras certificar mas comparendos`);
            } else if (diffTwoDates <= 0) {
              this.functionsServices.showNotification('top', 'right', 6, `No puedes certificar comparendos`);
              this.disableButton = true;
            }
          }
          user = user.user.menu;
          const userFilter: any = _.flattenDeep(user.filter(usr => usr.collapse === "creacion").map(u => u.actions));
          this.crearAction = userFilter.filter(user => user.prefix === "crear")[0]?.selected;
          this.editarAction = userFilter.filter(user => user.prefix === "editar")[0]?.selected;
          this.verActions = userFilter.filter(user => user.prefix === "ver")[0]?.selected;
        }
      });

    this.loadFormdata();
    this.closeSubpoenaModal()
  }

  ngAfterViewInit(): void {
    this.loadDataSourceData();
  }

  ngOnDestroy(): void {
    this.formSubcription?.unsubscribe();
    this.subpoenaSubcription?.unsubscribe();
    this.socketSubcription?.unsubscribe();
    this.socketSubcription2?.unsubscribe();
    this.paginatorSubcription?.unsubscribe();
    this.sortSubcription?.unsubscribe();
    this.closeModalSubcription?.unsubscribe();
  }

  loadDataSourceData() {
    this.isLoadingResults = false;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.sortSubcription = this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));

    this.paginatorSubcription = this.paginator.page
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          this.getAllSubpoenasByCertify(this.paginator.pageSize, this.paginator.pageIndex + 1)
          return this.$subpoenaByCertify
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
        this.subpoenaByCertifyData = subpoenaData;
        this.dataSource = new MatTableDataSource(this.subpoenaByCertifyData);
        this.dataSource.sort = this.sort;
      });
    this.isLoadingResults = true;
  }

  async loadComponent(action: string, row: any) {
    this.idSubpoena = row.Id;
    this.modalHost.clear();
    const modal = this.modalHost.createComponent(ModalComponent);
    const addData: any = {
      edit: this.editarAction,
      create: this.crearAction,
      see: this.verActions
    }
    const dataReducerModal = {
      properties: createSubpoenaByCertify,
      component: this.component,
      fbuilt: [],
      valuesToEdit: row,
      aditionalParams: {
        disableButton: this.disableButton,
        esAgente: this.esAgente,
        canRejectSubpoena: this.canRejectSubpoena,
        ...addData
      }
    }
    this.storeModal.dispatch(modalActions.cargarComponentsModal(dataReducerModal));
    modal.instance.closeModal$ = this.$closeModal;


    if (this.editarAction) {
      const storageValue: any = ls.get('state', { decrypt: true }) || JSON.stringify({
        "user": {
          "email": "",
        }
      });
      // console.log("🚀 ~ ToCertifySubpoenaComponent ~ loadComponent ~ storageValue:", storageValue)
      const dataFromls = JSON.parse(storageValue)
      this.adminCoreService.touchedSubpoena({
        id: row.Id,
        occupied: true,
        user: dataFromls.user.email
      })



      // console.log('***>',this.adminCoreService.reloadDataBase)

      // if (this.adminCoreService.reloadDataBase) {
      //   this.getAllSubpoenasByCertify(this.paginator.pageSize, this.paginator.pageIndex + 1);
      // } 
      // await firstValueFrom(this.adminCoreService.updateOcupped(row.Id, { occupied: true }));
      // this.functionsServices.showNotification('top', 'right', 2, 'Comparendo Ocupado');
    }

    // console.log('---->',this.adminCoreService.reloadDataBase)


    // console.log('====>',this.adminCoreService.dectectChangesInDataBases())

    // 
  }

  getStatus() {
    this.socketSubcription?.unsubscribe();
    this.socketSubcription2?.unsubscribe();

    this.socketSubcription = this.adminCoreService.dectectChangesInDataBases('change-data-base').subscribe((data: any) => {
      const storageValue: any = ls.get('state', { decrypt: true });

      // console.log("🚀 ~ ToCertifySubpoenaComponent ~ this.adminCoreService.dectectChangesInDataBases ~ data:", data)
      const message = data.occupied ? "Ocupado" : "Libre";
      this.statusDbChanged = data.status;
      this.emailOcup = `Ocupado por: ${data.user}`
      if (this.statusDbChanged) {
        setTimeout(() => {
          this.getAllSubpoenasByCertify(this.paginator.pageSize, this.paginator.pageIndex + 1);
          this.functionsServices.showNotification('top', 'right', 2, `Comparendo ${data.id} - ${message}`);
        }, 1000);
      }
    })


    // Get comparendos por ceritificar
    this.socketSubcription2 = this.adminCoreService.changeFromByCertify('change-data-by-certify').subscribe((data: any) => {
      this.functionsServices.showNotification('top', 'right', 2, `Comparendo ${data.id} Completado`);
      this.getAllSubpoenasByCertify(this.paginator.pageSize, this.paginator.pageIndex + 1);
    })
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
          if (action === 'edit') {
            // this.rangeEdited(data);
          } else if (action === 'certify') {
            await this.certifyEvent();
          } else if (action === 'rejected') {
            await this.certifyEvent();
            ;
          }
          else {
            this.functionsServices.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
          }
        }
      });
  }

  // async validateOccupiedSubpoena(id: number) {
  //   try {
  //     this.adminCoreService.getOccupedSubpoena(id)
  //       .pipe(
  //         catchError((error): any => {
  //           this.functionsServices.showNotification('top', 'right', 4, `Ohh!, ha ocurrido un error inesperado - ocupado`);
  //           observableOf(error);
  //         })
  //       )
  //       .subscribe(({ occupied }: any) => {
  //         if (occupied) {
  //           this.functionsServices.showNotification('top', 'right', 4, 'Comparendo Ocupado');
  //           return;
  //         } else {
  //           this.functionsServices.showNotification('top', 'right', 2, 'Comparendo Libre');
  //         }
  //       })
  //   } catch (error) {
  //     this.functionsServices.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
  //     return;
  //   }
  // }
  
  async certifyEvent() {
    this.$closeModal.next(true);
    this.getAllSubpoenasByCertify(this.paginator.pageSize, this.paginator.pageIndex + 1);
  }

  getAllSubpoenasByCertify(limit?: any, offset?: any) {
    this.store2.dispatch(subpoenaByCertifyActions.cargarSubpoenaByCertify({
      limit,
      offset
    }));
  }

  async closeSubpoenaModal() {
    this.closeModalSubcription?.unsubscribe();
    this.closeModalSubcription = this.modalService.messageSubject.subscribe(async (message) => {
      if (this.crearAction && this.editarAction && this.verActions) {
        this.adminCoreService.touchedSubpoena({
          id: this.idSubpoena,
          occupied: false
        })
      }
    });
  }
}
