import { Component, OnInit, ViewChild, AfterViewInit, ViewContainerRef, OnDestroy, inject } from '@angular/core';
import { UserService } from '../../../services/admin-user-users.service';
import { MatSort, Sort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { FuntionsHelpers } from '../../../helpers/funtions';
import { MatTableDataSource } from '@angular/material/table';
import { IUser, IResponseUserCreateOrUpdate } from '../../../interfaces/user.interface';
import { Observable, of as observableOf, Subject, throwError, firstValueFrom, Subscription, tap } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { ModalComponent } from '../../utils/modal/modal.component';
import { ModalService } from '../../../services/modal.service';
import { Validators } from '@angular/forms';
import { createUser, editUser } from '../../models/users.model';
import { AdminUserService } from '../../../services/admin-user-role.service';
import { UploadService } from '../../../services/upload.service';
import { AdminParameterService } from '../../../services/admin-parameter.service';
import * as _ from 'lodash';
import ls from 'localstorage-slim';
import moment from 'moment-timezone';

import { Store, select } from '@ngrx/store';
import { AppState } from '../../../../app.reducer';
import { AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';

import * as modalActions from '../../../store/actions/modal.actions';
import * as userActions from '../../../store/actions/user.actions'
import * as formActions from '../../../store/actions/forms.actions';
import { selectUsers } from '../../../store/selector/user.selector';




@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css'],
  providers: [ModalService]
})
export class UsersComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: true }) modalHost!: ViewContainerRef;


  public dataSource = new MatTableDataSource<IUser>();
  public displayedColumns: string[] = [];
  public component: string = 'user';
  public isLoadingResults: boolean = true;
  public isRateLimitReached: boolean = false;
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public userData: IUser[];
  public $closeModal = new Subject<boolean>();
  public liveAnnouncements: any;
  public rolesToUserForm: any;
  public secretariesToUserForm: any;
  public id_user: string;

  // Regex
  private emailPattern = "^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$";
  private specialCharapterRegex = `^(?:(?![.'"*])[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ ])+$`
  
  // Roles
  crearAction: boolean = false;
  editarAction: boolean = false;
  verActions: boolean = false;
  
  private store = inject( Store<AppState> );
  private store2 = inject( Store );
  private storeModal = inject( Store<AppStateWithModal> );
  private formStore = inject(Store<AppStateWithForms>);
  private $users = this.store2.pipe(select(selectUsers));
  

  // General Services
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);
  private readonly adminParameterService = inject(AdminParameterService);
  private readonly userService = inject(UserService);
  private readonly roleService = inject(AdminUserService);

  // Subcriptions
  userSubcription: Subscription;
  formSubcription: Subscription;


  public form = {
    name: ['', [Validators.maxLength(50), Validators.minLength(1), Validators.pattern(this.specialCharapterRegex), Validators.required]],
    last_name: ['', [Validators.maxLength(50), Validators.minLength(1), Validators.pattern(this.specialCharapterRegex), Validators.required]],
    city: ['', [Validators.required]],
    identification_type: ['', [Validators.maxLength(50), Validators.minLength(1), Validators.required]],
    identification_number: ['', [Validators.min(9999), Validators.max(9999999999), Validators.pattern(/^-?(0|[0-9]\d*)?$/), Validators.required]],
    email: ['', [Validators.maxLength(100), Validators.minLength(1), Validators.pattern(this.emailPattern), Validators.email, Validators.required]],
    role_id: ['', [Validators.maxLength(100), Validators.minLength(1), Validators.required]],
    status: [false],
    is_agent: [false],
    agent_plate: ['' ,[Validators.maxLength(100), Validators.minLength(1), Validators.pattern(/^-?(0|[0-9]\d*)?$/)]],
    who_cerificate: [''],
    user_who_certificate_date: [''],
    certified_as: ['']
  }


  constructor() { }



  ngOnInit(): void {
    const storageValue: any = ls.get('state', { decrypt: true });
    this.formStore.dispatch(formActions.sendInformationForms(undefined))
    this.liveAnnouncements = new FuntionsHelpers(this._liveAnnouncer);
    this.userSubcription = this.store.select('auth')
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
    
    this.roleService.getAllRolesFromUserForm().subscribe((rol: []) => {
      this.rolesToUserForm = rol;
    });
    this.adminParameterService.getAllSecretariesFromUserForm().subscribe((secretarie: []) => {
      this.secretariesToUserForm = secretarie;
    })
    this.loadFormdata();

  }

  ngAfterViewInit(): void {
    // if (this.verActions) {
      this.loadDataSourceData();
    // }
  }

  ngOnDestroy(): void {
    this.userSubcription.unsubscribe();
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
        this.getAllUsers( this.paginator.pageSize, this.paginator.pageIndex + 1)
        return this.$users
        .pipe(catchError(() => observableOf(null)))
      }),
      map((users) => {
        this.isLoadingResults = false;
        this.isRateLimitReached = users === null;
        if (users == null) return [];
        this.totalData = users.count;
        this.displayedColumns = users.headers;
        return users.data;
      }),
    )
    .subscribe(usersData => {
      this.userData = usersData;
      this.dataSource = new MatTableDataSource(this.userData);
      this.dataSource.sort = this.sort;
    });
    this.isLoadingResults = true;
  }

  loadComponent(action?: string, row?: any): void {
    this.modalHost.clear();
    const modal = this.modalHost.createComponent(ModalComponent);
    const dataReducerModal = {
      properties: createUser,
      component: this.component,
      fbuilt: this.form,
      valuesToEdit: row,
      aditionalParams: {
        secretariesToFrom: this.secretariesToUserForm,
        rolesToForm: this.rolesToUserForm
      }
    }

    action !== 'create' ? dataReducerModal : delete dataReducerModal.valuesToEdit;
    action !== 'create' ? dataReducerModal.properties = editUser : dataReducerModal;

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
          this.userEdited(data);
        } else {
          this.userCreate(data);
        }
      }
    });

  }

  async userCreate(data: any) {
    const { role_id, city, ...rest }: any = data;
    const userCreating = {
      role_id: String(role_id),
      secretarie_id: String(city),
      ...rest
    };

    try {
      this.userService.createUser(userCreating)
      .pipe(
        catchError((error): any => {
          this.$closeModal.next(true);
          return throwError(() => new Error(error));
        })
      )
      .subscribe(async (userReponse: any) => {
        if (userReponse !== null) {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
          this.$closeModal.next(false);
        } else {
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Usuario creado con exito.');
          this.$closeModal.next(true);
          this.getAllUsers( this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
      });
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
      return;
    }
  }

  async userEdited(data) {
    const { id, role_id, city, files, identification_number, ...rest } = data;
    let newFilesEdited: any = [];

    if ( files && data.edited ) {
      const filesS3 = data.edited;
      const filesEdites = data.files;
      for (const file of filesEdites) {
        for (const { id, type } of filesS3) {
          if (type === file.type) {
            newFilesEdited.push({
              id,
              ...file
            }) 
          }
        }
      }
    }


    newFilesEdited = rest.newFiles ? rest.newFiles: newFilesEdited; 

    const userEditedObj = {
      role_id: String(role_id),
      secretarie_id: String(city),
      files: newFilesEdited,
      identification_number: Number(identification_number),
      ...rest
    }
    userEditedObj.newFiles ? delete userEditedObj.files: null;
    delete userEditedObj.edited;

    try {
      this.userService.editUser(id, userEditedObj)
      .subscribe(async (response) => {
        if (response  !== null ) {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
          this.$closeModal.next(false);
        } else {
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Usuario editado con exito.');
          this.$closeModal.next(true);
          this.getAllUsers( this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
      } )
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
      return;
    }
  }

  getAllUsers(limit?: any, offset?: any) {
    this.store2.dispatch( userActions.cargarUsuarios({
      limit,
      offset
    }));
  }

}
