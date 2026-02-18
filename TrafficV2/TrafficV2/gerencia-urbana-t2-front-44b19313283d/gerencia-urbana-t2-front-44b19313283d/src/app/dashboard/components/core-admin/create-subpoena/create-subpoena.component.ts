import { Component, OnInit, inject, ViewChild, ViewContainerRef, OnDestroy, AfterViewInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl, FormGroupDirective, NgForm } from '@angular/forms';
import { AdminParameterService } from '../../../services/admin-parameter.service';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { AdminRadarsCameraService } from '../../../services/admin-radars-camera.service';
import { AdminParameterInfractionsService } from '../../../services/admin-parameter-infractions.service';
import { ErrorStateMatcher } from '@angular/material/core';
import { FuntionsHelpers } from '../../../helpers/funtions';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { UploadService } from '../../../services/upload.service';
import { firstValueFrom, Subject, Subscription, of as observableOf, throwError } from 'rxjs';
import { AdminCoreService } from '../../../services/admin-core.service';
import { startWith, switchMap, catchError, map, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { ModalService } from '../../../services/modal.service';
import { IComparendo } from '../../../interfaces/IComparendo';
import * as _ from 'lodash';
import moment from 'moment-timezone';


import { Store, select } from '@ngrx/store';
import { AppState } from '../../../../app.reducer';
import { AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';
import { selectSubpoena } from '../../../store/selector/subpoena.selector';
import * as formActions from '../../../store/actions/forms.actions';
import * as modalActions from '../../../store/actions/modal.actions';
import * as subpoenaActions from '../../../store/actions/subpoena.actions';
import { ModalComponent } from '../../utils/modal/modal.component';
import { createSubpoena } from '../../models/subpoena.model';


class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

@Component({
  selector: 'app-create-subpoena',
  templateUrl: './create-subpoena.component.html',
  styleUrls: ['./create-subpoena.component.css'],
  providers: [ModalService]
})
export class CreateSubpoenaComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: true }) modalHost!: ViewContainerRef;



  // form variables
  public isLoadingResults: boolean = true;
  public isRateLimitReached: boolean = false;
  public validNameRoleRegister: boolean = false;
  public matcher = new MyErrorStateMatcher();
  public fbuilt: any
  public form: FormGroup;
  public creation: boolean = false;
  public cameraToForm: any;
  public infractionsToForm: any;
  public val: boolean = true;
  public files: File[] = [];
  public liveAnnouncements: any;
  public functionsServices: any;
  private folderS3 = 'comparendos';
  public optionUploadS3: string = 'private';
  public messageUploadFront = 'Cargando Archivos';
  public disableDropZone = false;
  public loaderSelect1 = true;
  public loaderSelect2 = true;

  // pdf info
  public pdfCameraSecreatiriesFilesImages: any;
  private pdfConfigration: any;

  // table variables
  public dataSource = new MatTableDataSource<IComparendo>();
  public displayedColumns: string[] = [];
  public component: string = 'subpoena_edit';
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public subpoenaData: IComparendo[];
  public $closeModal = new Subject<boolean>();
  public secretariesToWhiteListForm: any;
  public charge: any = false;
  public statusDbChanged = false;
  public esAgente = false;
  public isRetrying = false;
  // Regex
  public pattherPlateNumber = /^([a-zA-Z0-9]{3}\d{3}|[a-zA-Z]{3}\d{2}[a-zA-Z]|[a-zA-Z]{3}\d{2}|\d{3}[a-zA-Z]{3})$/;


  // Roles
  crearAction: boolean = true;
  editarAction: boolean = true;
  verActions: boolean = true;

  // Ngrx
  private store = inject(Store<AppState>);
  private store2 = inject(Store);
  private storeModal = inject(Store<AppStateWithModal>);
  private formStore = inject(Store<AppStateWithForms>);
  private $subpoena = this.store2.pipe(select(selectSubpoena));


  private readonly fb = inject(FormBuilder)
  private readonly adminRadarsCameraService = inject(AdminRadarsCameraService);
  private readonly adminParameterInfractionsService = inject(AdminParameterInfractionsService);
  private readonly adminCoreService = inject(AdminCoreService);
  private readonly _liveAnnouncer = inject(LiveAnnouncer);
  private readonly uploadService = inject(UploadService);
  private readonly actions$ = inject(Actions);


  steps = ['Imagenes', 'Pdf']


  // datepicker
  oktTheme = {
    container: {
      buttonColor: "#DFA81B"
    },
  };

  // Subcriptions
  subpoenaSubcription: Subscription;
  uploadSubcription: Subscription;
  formSubcription: Subscription;
  coreSubcritriion: Subscription;
  serviceAdminCoreSubcription: Subscription;
  socketSubcription2: Subscription;
  paginatorSubcription: Subscription;
  retrySubscriptions: Subscription[] = [];

  constructor() { }

  ngOnInit(): void {
    this.getStatus();
    this.formStore.dispatch(formActions.sendInformationForms(undefined))
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer, this.uploadService);
    // this.adminRadarsCameraService.getCamerasUserForm().subscribe((camera: any) => {
    //   this.cameraToForm = camera;
    //   this.loaderSelect1 = false;
    // })
    // this.adminParameterInfractionsService.getInfractionsUserForm().subscribe((infractions) => {
    //   this.infractionsToForm = infractions;
    //   this.loaderSelect2 = false;
    // });

    this.form = this.fb.group({
      plate_number: ['', [Validators.min(1),
      Validators.pattern(this.pattherPlateNumber),
      Validators.required]],
      camera_id: ['', [Validators.required]],
      infraction_id: ['', [Validators.required]],
      date: ['', [Validators.required]],
      hour_time: ['', [Validators.required]],
    });


    this.subpoenaSubcription = this.store.select('auth')
      .subscribe((user: any) => {
        if (!_.isUndefined(user)) {
          this.esAgente = user.is_agent;
          user = user.user.menu;
          const userFilter: any = _.flattenDeep(user.filter(usr => usr.collapse === "creacion").map(u => u.actions));
          this.crearAction = userFilter.filter(user => user.prefix === "crear")[0]?.selected;
          if (!this.crearAction) {
            this.form.disable();
            this.disableDropZone = true;
          }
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
    this.subpoenaSubcription?.unsubscribe();
    this.formSubcription?.unsubscribe();
    this.uploadSubcription?.unsubscribe();
    this.serviceAdminCoreSubcription?.unsubscribe();
    this.paginatorSubcription?.unsubscribe();
    this.retrySubscriptions.forEach(sub => sub?.unsubscribe());
  }

  loadDataSourceData() {
    this.isLoadingResults = false;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));

    this.paginatorSubcription = this.paginator.page
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          this.getAllSubpoenas(this.paginator.pageSize, this.paginator.pageIndex + 1)
          return this.$subpoena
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
        this.subpoenaData = subpoenaData;
        this.dataSource = new MatTableDataSource(this.subpoenaData);
        this.dataSource.sort = this.sort;
      });
    this.isLoadingResults = true;
  }

  loadComponent(action: string, row: any): void {
    this.modalHost.clear();
    const modal = this.modalHost.createComponent(ModalComponent);
    const addData: any = {
      edit: this.editarAction,
      create: this.crearAction,
      see: this.verActions
    }
    const dataReducerModal = {
      aditionalParams: addData,
      properties: createSubpoena,
      component: this.component,
      fbuilt: this.form,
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
          this.functionsServices.showNotification('top', 'right', 4, `¡Oh!, ha ocurrido un error inesperado - Verifica la información registrada.`);
          observableOf(error);
        })
      )
      .subscribe(async ({ action, data }) => {
        if (!_.isUndefined(data)) {
          if (action === 'edit') {
            // this.rangeEdited(data);
          } else if (action === 'edit-subpoena') {
            this.subpoenaEdit(data);
          } else if (action === 'create') {
            // this.rangeCreate(data);
          } else if (action === 'byCertify') {
            await this.byCertifyEvent();
          } else if (action === 'rejected') {
            await this.byCertifyEvent();
          }
          else {
            this.functionsServices.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
          }
        }
      });

  }

  subpoenaEdit(data: any) {
    const { plate, actions, id } = data;
    const subpoenaEdit = {
      numberPlate: plate
    }

    try {
      this.serviceAdminCoreSubcription = this.adminCoreService.updateSubpoena(id, subpoenaEdit)
        .pipe(
          catchError((error): any => {  
            return throwError(() => new Error(error));
          })
        )
        .subscribe(async (userReponse: any) => {
          if (userReponse !== null) {
            this.functionsServices.showNotification('top', 'right', 4, `¡Oh!, ha ocurrido un error inesperado - Verifica la información registrada.`);
            this.$closeModal.next(false);
          } else {
            this.functionsServices.showNotification('top', 'right', 2, 'Placa editada con éxito.');
            this.$closeModal.next(true);
            this.getAllSubpoenas(this.paginator.pageSize, this.paginator.pageIndex + 1);
          }
        });
    } catch (error) {
      this.functionsServices.showNotification('top', 'right', 4, '¡Oh!, ha ocurrido un error inesperado.');
      return;
    }
  }

  async createSubpoena(subpoenaData: any) {
    this.creation = true;
    try {
      return await new Promise<void>((resolve) => {
        this.serviceAdminCoreSubcription = this.adminCoreService.createSuppoena(subpoenaData)
          .pipe(
            catchError((error): any => {
              return throwError(() => new Error('¡Oh!, ha ocurrido un error inesperado - Verifica la información registrada.'));
            })
          )
          .subscribe(async (userReponse: any) => {
            if (typeof (userReponse) !== 'object') {
              throw new Error("Ohh!, ha ocurrido un error inesperado");
            } else {
              this.functionsServices.showNotification('top', 'right', 2, 'Comparendo creado con exito.');
              this.form.reset();
              setTimeout(() => {
                this.files = [];
              }, 100);
              this.creation = false;
              this.getAllSubpoenas(this.paginator.pageSize, this.paginator.pageIndex + 1);
            }
            resolve(userReponse);
          });
      })
    } catch (error) {
      this.functionsServices.showNotification('top', 'right', 4, error);
      return;
    }
  }

  async submitForm() {
    this.creation = true;
    const epochTimeStamp = moment().tz('America/Bogota').unix()
    const urlS3: any = [];
    const { infraction_id, plate_number, camera_id, date, hour_time } = this.form.value;
    const filterCodeInfractions = this.infractionsToForm?.filter(f => f.id === infraction_id)[0]?.name.split('|')[0];
    let count = 0;
    const bodyFormatCreate = {
      numberPlate: plate_number,
      cameraId: camera_id,
      infractionId: infraction_id,
      date,
      hour_minute: hour_time,
      files: urlS3,
      step: 0
    }

    try {
      if (this.files.length === 0 || this.files.length <= 1) {
        throw new Error("Tienes que agregar mínimo dos evidencias por comparendo.");
      }
      const { id }: any = await this.createSubpoena(bodyFormatCreate);
      this.messageUploadFront = 'Creando Comparendo';
      for await (const file of this.files) {
        count++
        const fileBody = {
          type: `${filterCodeInfractions}_${epochTimeStamp}_${count}`,
          file
        }
        const filesUpload = await firstValueFrom(this.functionsServices.uploadFiles(fileBody, id, this.folderS3, 'public'));
        urlS3.push(filesUpload);
      };
      await this.createQueueTest(camera_id, id, bodyFormatCreate, filterCodeInfractions, urlS3, id)

      // TODO: validate this
      // this.getAllSubpoenas(this.paginator.pageSize, this.paginator.pageIndex + 1);
    } catch (error) {
      this.creation = false;
      this.functionsServices.showNotification('top', 'right', 4, error);
      return;
    }
  }

  roleNameValidationRegister(e) {
    if (e !== null) {
      if (e.length > 2) {
        this.validNameRoleRegister = true;
      } else {
        this.validNameRoleRegister = false;
      }
    }
  }

  getStatus() {
    this.serviceAdminCoreSubcription = this.adminCoreService.changeDataBasesCreatePdf('change-data-base-inprocess').subscribe((data: any) => {
      this.statusDbChanged = data.status;
      if (this.statusDbChanged) {
        setTimeout(() => {
          this.getAllSubpoenas(this.paginator.pageSize, this.paginator.pageIndex + 1);
        }, 1000);
      }
    })

    this.serviceAdminCoreSubcription = this.adminCoreService.changeDataBasesCreatePdf('change-data-base-pdf').subscribe((data: any) => {
      this.statusDbChanged = data.status;
      if (this.statusDbChanged) {
        setTimeout(() => {
          this.getAllSubpoenas(this.paginator.pageSize, this.paginator.pageIndex + 1);
        }, 1000);
      }
    })

    this.serviceAdminCoreSubcription = this.adminCoreService.changeDataBasesCreatePdf('change-from-queue-url').subscribe((data: any) => {
      this.statusDbChanged = data.status;
      if (this.statusDbChanged) {
        setTimeout(() => {
          this.getAllSubpoenas(this.paginator.pageSize, this.paginator.pageIndex + 1);
        }, 1000);
      }
    })

  }

  async createQueueTest(camera_id: any, idSubpoena: any, infoSubpoena: any, infractionCode: any, evidencias: [any], idComparendoDb: string) {
    const filterCameraNoMap = this.cameraToForm?.filter((camera: any) => camera.id === camera_id)[0];
    const changeTime = moment(new Date(`${infoSubpoena.date} ${infoSubpoena.hour_minute}`).toString()).format('hh:mm A');

    this.pdfConfigration = {
      idComparendo: String(idSubpoena),
      logoheaders: filterCameraNoMap.files,
      fecha: `${infoSubpoena.date} ${changeTime}`,
      // placa: infoSubpoena.numberPlate,
      codeInfraction: infractionCode,
      ciudad: filterCameraNoMap.city,
      configCamera: filterCameraNoMap.cameraSettings,
      evidencias: evidencias.map((evidencias: any) => evidencias.path),
      secretarieConfig: filterCameraNoMap.secretarieConfig,
      idComparendoFolderS3: String(idComparendoDb),
      urlS3: evidencias
    }

    const data = {
      body: this.pdfConfigration
    }

    this.serviceAdminCoreSubcription = this.adminCoreService.testQueue(data)
      .pipe(
        catchError((error): any => {
          this.functionsServices.showNotification('top', 'right', 4, `¡Oh!, ha ocurrido un error inesperado - Queue`);
          observableOf(error);
        })
      )
      .subscribe(data => {
      })

  }

  async byCertifyEvent() {
    this.$closeModal.next(true);

    setTimeout(() => {
      this.getAllSubpoenas(this.paginator.pageSize, this.paginator.pageIndex + 1);
    }, 1500);
  }

  onSelect(event) {
    this.files.push(...event.addedFiles);
  }

  eventClose() {
    const event = document.querySelector('ngx-material-timepicker-container') as HTMLElement;
    event.remove();
  }

  manageErrors(error) {
    const message = {
      empty: 'Tienes que agregar minimo dos evidencias por comparendo'
    }

    this.functionsServices.showNotification('top', 'right', 4, message[error]);
  }

  getAllSubpoenas(limit?: any, offset?: any) {
    this.store2.dispatch(subpoenaActions.cargarSubpoena({
      limit,
      offset
    }));
  }

  retrySubpoena(id: number) {
    this.isRetrying = true;
    this.store2.dispatch(subpoenaActions.retrySubpoena({ id }));
    
    const successSubscription = this.actions$.pipe(
      ofType(subpoenaActions.retrySubpoenaSuccess),
      take(1)
    ).subscribe(() => {
      this.isRetrying = false;
      this.functionsServices.showNotification('top', 'right', 2, 'Comparendo reintentado con éxito.');
      setTimeout(() => {
        this.getAllSubpoenas(this.paginator.pageSize, this.paginator.pageIndex + 1);
      }, 1000);
      const index = this.retrySubscriptions.indexOf(successSubscription);
      if (index > -1) {
        this.retrySubscriptions.splice(index, 1);
      }
      successSubscription.unsubscribe();
    });

    const errorSubscription = this.actions$.pipe(
      ofType(subpoenaActions.retrySubpoenaError),
      take(1)
    ).subscribe(() => {
      this.isRetrying = false;
      this.functionsServices.showNotification('top', 'right', 4, '¡Oh!, ha ocurrido un error al reintentar el comparendo.');
      const index = this.retrySubscriptions.indexOf(errorSubscription);
      if (index > -1) {
        this.retrySubscriptions.splice(index, 1);
      }
      errorSubscription.unsubscribe();
    });

    this.retrySubscriptions.push(successSubscription, errorSubscription);
  }
}
