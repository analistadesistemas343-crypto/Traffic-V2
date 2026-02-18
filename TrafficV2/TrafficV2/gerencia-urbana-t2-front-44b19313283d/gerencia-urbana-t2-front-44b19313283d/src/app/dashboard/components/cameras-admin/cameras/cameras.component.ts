import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild, ViewContainerRef, inject } from '@angular/core';
import { Validators } from '@angular/forms';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Subject, Subscription, of as observableOf } from 'rxjs';
import { startWith, switchMap, catchError, map } from 'rxjs/operators';
import * as _ from 'lodash';
import { ICameras } from '../../../interfaces/ICamera.interfaces';
import { AdminRadarsCameraService } from '../../../services/admin-radars-camera.service';
import { ModalService } from '../../../services/modal.service';
import { FuntionsHelpers } from '../../../helpers/funtions';


import { Store, select } from '@ngrx/store';
import { AppState } from '../../../../app.reducer';
import { AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';
import { selectCameras } from '../../../store/selector/camera.selector'
import * as formActions from '../../../store/actions/forms.actions';
import * as cameraActions from '../../../store/actions/camera.actions';
import * as modalActions from '../../../store/actions/modal.actions';
import { ModalComponent } from '../../utils/modal/modal.component';
import { createCamera, editCamera } from '../../models/cameras.model';
import { AdminParameterService } from '../../../services/admin-parameter.service';


@Component({
  selector: 'app-cameras',
  templateUrl: './cameras.component.html',
  styleUrls: ['./cameras.component.css'],
  providers: [ModalService]
})
export class CamerasComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: true }) modalHost!: ViewContainerRef;

  public dataSource = new MatTableDataSource<ICameras>();
  public displayedColumns: string[] = [];
  public component: string = 'cameras';
  public isLoadingResults: boolean = true;
  public isRateLimitReached: boolean = false;
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public camerasData: ICameras[];
  public $closeModal = new Subject<boolean>();
  public secretariesToWhiteListForm: any;
  public liveAnnouncements: any;
  public charge: any = false;

  // Regex
  private urlRegex = /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w\.-]+)+[\w\-\._~:/?#[\]@!\$&'\(\)\*\+,;=.]+$/;
  private specialCharapterRegex = `^(?:(?![.'"*])[a-zA-Z])+$`
  private onlyNumberAndCharactersRegex = /^[0-9-.]*$/;


  // Roles
  crearAction: boolean = true;
  editarAction: boolean = true;
  verActions: boolean = true;


  // Ngrx
  private store = inject( Store<AppState> );
  private store2 = inject( Store );
  private storeModal = inject( Store<AppStateWithModal> );
  private formStore = inject(Store<AppStateWithForms>);
  private $cameras = this.store2.pipe(select(selectCameras));

  private test = inject(ModalService);
  // General Services
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);
  private readonly adminRadarsCameraService = inject(AdminRadarsCameraService);
  private readonly adminParameterService = inject(AdminParameterService);


  // Subcriptions
  cameraSubcription: Subscription;
  formSubcription: Subscription;

  public form = {
    code: ['', [Validators.maxLength(50), Validators.minLength(1), Validators.required]],
    name: ['', [Validators.maxLength(100), Validators.minLength(1), Validators.required]],
    url: ['', [Validators.maxLength(200), Validators.minLength(4),Validators.pattern(this.urlRegex)]],
    type_status: ['', [Validators.maxLength(200), Validators.minLength(1)]],
    velMax: ['', [Validators.maxLength(100), Validators.minLength(1)]],
    secretarie_id: ['', [Validators.maxLength(200), Validators.minLength(1)]],
    latitud: ['', [Validators.maxLength(200), Validators.minLength(1), Validators.pattern(this.onlyNumberAndCharactersRegex)]],
    longitud: ['', [Validators.maxLength(200), Validators.minLength(1), Validators.pattern(this.onlyNumberAndCharactersRegex)]],
    address: ['', [Validators.maxLength(200), Validators.minLength(1), Validators.required]],
    localidad: ['', [Validators.maxLength(100), Validators.minLength(1), Validators.required]],
    pri_via: ['', [Validators.maxLength(100), Validators.minLength(1), Validators.required]],
    pri_tipo_via: ['', [Validators.maxLength(100), Validators.minLength(1), Validators.required]],
    sec_via: ['', [Validators.maxLength(100), Validators.minLength(1), Validators.required]],
    sec_tipo_via: ['', [Validators.maxLength(100), Validators.minLength(1), Validators.required]],
    status: [false],
  }

  constructor() { }

  ngOnInit(): void {
    this.formStore.dispatch(formActions.sendInformationForms(undefined))
    this.liveAnnouncements = new FuntionsHelpers(this._liveAnnouncer);
    this.cameraSubcription = this.store.select('auth')
    .subscribe( (user: any) => {

      if (!_.isUndefined(user)) {
        user = user.user.menu;
        const userFilter: any = _.flattenDeep(user.filter(usr => usr.collapse === "radares").map(u => u.actions));
        this.crearAction = userFilter.filter(user => user.prefix === "crear")[0]?.selected;
        this.editarAction = userFilter.filter(user => user.prefix === "editar")[0]?.selected;
        this.verActions = userFilter.filter(user => user.prefix === "ver")[0]?.selected;
      } else {
      }
    });

    this.adminParameterService.getAllSecretariesFromUserForm().subscribe((secretarie: []) => {
      this.secretariesToWhiteListForm = secretarie;
    });
    this.loadFormdata();
  }

  ngAfterViewInit(): void {
    this.loadDataSourceData();
  }

  ngOnDestroy(): void {
    this.cameraSubcription.unsubscribe();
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
        this.getAllCamaras( this.paginator.pageSize, this.paginator.pageIndex + 1)
        return this.$cameras
        .pipe(catchError(() => observableOf(null)))
      }),
      map((cameras) => {
        this.isLoadingResults = false;
        this.isRateLimitReached = cameras === null;
        if (cameras == null) return [];
        this.totalData = cameras.count;
        this.displayedColumns = cameras.headers;
        return cameras.data;
      }),
    )
    .subscribe(camerasData => {
      this.camerasData = camerasData;
      this.dataSource = new MatTableDataSource(this.camerasData);
      this.dataSource.sort = this.sort;
    });
    this.isLoadingResults = true;
  }

  loadComponent(action?: string, row?: any): void {
    this.modalHost.clear();
    const modal = this.modalHost.createComponent(ModalComponent);
    const dataReducerModal = {
      properties: createCamera,
      component: this.component,
      fbuilt: this.form,
      valuesToEdit: row,
      aditionalParams: {
        secretariesToFrom: this.secretariesToWhiteListForm,
      }
    }

    action !== 'create' ? dataReducerModal : delete dataReducerModal.valuesToEdit;
    action !== 'create' ? dataReducerModal.properties = editCamera : dataReducerModal;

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
          this.cameraEdited(data);
        } else {
          this.cameraCreate(data);
        }
      }
    });

  }

  cameraCreate(data: any) {
    const { code, name, url, status, type_status, velMax, secretarie_id, ...rest }: any = data;

    const cameraCreating = {
      code,
      name,
      url,
      status,
      type_status,
      velMax,
      secretarie_id,
      settings: {
        ...rest
      }
    }

    try {
      this.adminRadarsCameraService.createCameras(cameraCreating)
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
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Camara creada con exito.');
          this.$closeModal.next(true);
          this.getAllCamaras( this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
      });
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
      return;
    }
  }

  cameraEdited(data: any) {
    const { id, code, name, url, status, type_status, velMax, secretarie_id, ...rest }: any = data;

    const cameraEdited = {
      code,
      name,
      url,
      status,
      type_status,
      velMax,
      secretarie_id,
      settings: {
        ...rest
      }
    }

    try {
      this.adminRadarsCameraService.updateCameras(id, cameraEdited)
      .subscribe(async (response) => {
        if (response  !== null ) {
          this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
          this.$closeModal.next(false);
        } else {
          this.liveAnnouncements.showNotification('top', 'right', 2, 'Camara editada con exito.');
          this.$closeModal.next(true);
          this.getAllCamaras( this.paginator.pageSize, this.paginator.pageIndex + 1);
        }
      });
    } catch (error) {
      this.liveAnnouncements.showNotification('top', 'right', 4, 'Ohh!, ha currido un error inesperado');
      return;
    }
  }

  getAllCamaras(limit?: any, offset?: any) {
    this.store2.dispatch( cameraActions.cargarCameras({
      limit,
      offset
    }));
  }

}
