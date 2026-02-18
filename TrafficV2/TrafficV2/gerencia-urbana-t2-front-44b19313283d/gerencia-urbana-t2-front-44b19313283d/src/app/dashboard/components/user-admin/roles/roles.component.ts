import { Component, OnInit, AfterViewInit, ViewChild, ViewContainerRef, inject, OnDestroy } from '@angular/core';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Validators } from '@angular/forms';
import { IRole, IRoleGetAll, IResponseRoleCreateOrUpdate } from '../../../interfaces/role.interface';
import { AdminUserService } from '../../../services/admin-user-role.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort, Sort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { Observable, of as observableOf, Subject, throwError, Subscription } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { ModalComponent } from '../../utils/modal/modal.component';
import { ModalService } from '../../../services/modal.service';
import { createRole, editRole } from '../../models/roles.actions.model';
import { FuntionsHelpers } from '../../../helpers/funtions';
import * as _ from 'lodash';

import { Store, select } from '@ngrx/store';
import { AppState } from '../../../../app.reducer';
import { AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';

import * as modalActions from '../../../store/actions/modal.actions';
import * as rolesActions from '../../../store/actions/roles.actions'
import * as formActions from '../../../store/actions/forms.actions';
import { selectRoles } from '../../../store/selector/roles.selector';




declare const $: any;

@Component({
  selector: 'app-roles',
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.css'],
  providers: [ModalService]
})
export class RolesComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: true }) modalHost!: ViewContainerRef;


  public dataSource = new MatTableDataSource<IRoleGetAll>();
  public displayedColumns: string[] = [];  
  public component:string = 'rol';
  public isLoadingResults: boolean = true;
  public isRateLimitReached: boolean = false;
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public roleData: IRoleGetAll[];
  public $closeModal = new Subject<boolean>();
  public liveAnnouncements: any;


  // Roles
  crearAction: boolean = false;
  editarAction: boolean = false;
  verActions: boolean = false;

  // Ngrx
  private store = inject( Store<AppState> );
  private store2 = inject( Store );
  private storeModal = inject( Store<AppStateWithModal> );
  private formStore = inject(Store<AppStateWithForms>);
  private $roles= this.store2.pipe(select(selectRoles));


  // General Services
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);
  private readonly adminUserService = inject
  (AdminUserService);

  // Subcriptions
  secretarieSubcription: Subscription;
  formSubcription: Subscription;
  roleSubcription: Subscription;

  public form = {
    rolName: ['', [Validators.maxLength(50), Validators.required]],
    status: [false],
  }

  constructor() { }

  ngOnInit() {
    this.formStore.dispatch(formActions.sendInformationForms(undefined));
    this.liveAnnouncements = new FuntionsHelpers(this._liveAnnouncer);
    this.roleSubcription = this.store.select('auth')
    .subscribe( (user: any) => {
      if (!_.isUndefined(user)) {
        user = user.user.menu;
        const userFilter: any = _.flattenDeep(user.filter(usr => usr.collapse === "usuarios").map(u => u.actions));
        this.crearAction = userFilter.filter(user => user.prefix === "crear")[0]?.selected;
        this.editarAction = userFilter.filter(user => user.prefix === "editar")[0]?.selected;
        this.verActions = userFilter.filter(user => user.prefix === "ver")[0]?.selected;
      } else {
      }
    });
    this.loadFormdata();
  }

  ngAfterViewInit() {
    // if (this.verActions) {
      this.loadDataSourceData();
    // }
  }

  ngOnDestroy(): void {
    this.roleSubcription.unsubscribe();
    this.formSubcription.unsubscribe();

  }

  loadDataSourceData(){
    this.isLoadingResults = false;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));

    this.paginator.page
    .pipe(
      startWith({}),
      switchMap(() => {
        this.isLoadingResults = true;
        this.getAllRoles( this.paginator.pageSize, this.paginator.pageIndex + 1)
        return this.$roles
        .pipe(catchError(() => observableOf(null)))
      }),
      map((roles) => {
        this.isLoadingResults = false;
        this.isRateLimitReached = roles === null;
        if (roles == null) return [];
        this.totalData = roles.count;
        this.displayedColumns = roles.headers;
        return roles.data;
      }),
    )
    .subscribe(rolesData => {
      // this.isLoadingResults = false;
      this.roleData = rolesData;
      this.dataSource = new MatTableDataSource(this.roleData);
      this.dataSource.sort = this.sort;
    });
    this.isLoadingResults = true;
  }

  loadComponent(action?: string, row?: any): void {
    // TODO: verificar undefined is not iterable
    this.modalHost.clear();
    const modal = this.modalHost.createComponent(ModalComponent);
    const dataReducerModal = {
      properties: createRole,
      component: this.component,
      fbuilt: this.form,
      valuesToEdit: row
    }

    action !== 'create' ? dataReducerModal : delete dataReducerModal.valuesToEdit;
    action !== 'create' ? dataReducerModal.properties = editRole : dataReducerModal;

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
          this.roleEdited(data);
        } else {
          this.roleCreate(data);
        }
      }
    });

  }

  async roleCreate(data) {
    const { id, rolName, actions,...rest } = data;
    const roleCompact = _.uniq(_.compact(actions)).filter((resp: any) => resp.fullName !== "Rutas");

    const cratedRolePlane: IRole = {
      name: rolName,
      actions: roleCompact,
      ...rest
    };    

    try {
      this.adminUserService.createRol(cratedRolePlane)
      .pipe(
        catchError((error): any => {
          this.liveAnnouncements.showNotification('top', 'right', 4, `Ohh!, ha ocurrido un error inesperado - Verifica la información registrada`);
          observableOf(error);
        })
      )
      .subscribe(response => {
        if (response !== null) {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
          this.$closeModal.next(false);
        } else {
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Rol creado con exito.');
          this.$closeModal.next(true);
          this.getAllRoles( this.paginator.pageSize, this.paginator.pageIndex + 1);

        }
        this.getAllRoles( this.paginator.pageSize, this.paginator.pageIndex + 1);

      })
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
      return;
    }

  }

  async roleEdited(data) {

    const { id, rolName, actions,...rest } = data;
    const roleCompactEdited = _.uniq(_.compact(actions)).filter((resp: any) => resp.fullName !== "Rutas");

    const editedRolePlane: IRole = {
      name: rolName,
      actions: roleCompactEdited,
      ...rest
    };
    
    try {
      this.adminUserService.editRol(id, editedRolePlane)
      .subscribe(async(response) => {
        if (!response) {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
          this.$closeModal.next(false);
        } else {
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Rol editado con exito.');
          this.$closeModal.next(true);
          this.getAllRoles( this.paginator.pageSize, this.paginator.pageIndex + 1);

        }
      });
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
      return;
    }

  }

  getAllRoles(limit?: any, offset?: any) {
    this.store2.dispatch( rolesActions.cargarRoles({
      limit,
      offset
    }));
    // return this.adminUserService.getAllRoles(limit, offset);
  }
}
