import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { FormGroup, FormControl, FormGroupDirective, NgForm, FormBuilder, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import moment from 'moment-timezone';
import * as _ from 'lodash';

import { AdminRadarsCameraService } from '../../../services/admin-radars-camera.service';
import { AdminParameterInfractionsService } from '../../../services/admin-parameter-infractions.service';
import { FuntionsHelpers } from '../../../helpers/funtions';

import { firstValueFrom, Subject, Subscription, of as observableOf, throwError, Observable, Observer } from 'rxjs';
import { AdminCoreService } from '../../../services/admin-core.service';
import { catchError } from 'rxjs/operators';
import { AppState } from '../../../../app.reducer';
import { Store, select, on } from '@ngrx/store';

import { AppStateWithModal, AppStateWithForms } from '../../../store/reducers/index';
import { selectSubpoena } from '../../../store/selector/subpoena.selector';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { UploadService } from '../../../services/upload.service';

import * as formActions from '../../../store/actions/forms.actions';
import { NotificationsService } from '../../../../services/notifications.service';


class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}


@Component({
  selector: 'app-create-form-subpoena',
  templateUrl: './create-form-subpoena.component.html',
  styleUrls: ['./create-form-subpoena.component.css']
})
export class CreateFormSubpoenaComponent implements OnInit, OnDestroy {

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
  public optionUploadS3: string = 'private';
  public messageUploadFront = 'Cargando Archivos';
  public disableDropZone = false;
  public loaderSelect1 = true;
  public loaderSelect2 = true;
  
  
  // pdf info
  public pdfCameraSecreatiriesFilesImages: any;
  private pdfConfigration: any;
  
  // Regex
  public pattherPlateNumber = /^([a-zA-Z0-9]{3}\d{3}|[a-zA-Z]{3}\d{2}[a-zA-Z]|[a-zA-Z]{3}\d{2}|\d{3}[a-zA-Z]{3})$/;
  
  // Services
  private readonly folderS3 = 'comparendos';
  private readonly fb = inject(FormBuilder)
  private readonly adminRadarsCameraService = inject(AdminRadarsCameraService);
  private readonly adminParameterInfractionsService = inject(AdminParameterInfractionsService);
  private readonly adminCoreService = inject(AdminCoreService);
  private readonly _liveAnnouncer = inject(LiveAnnouncer);
  private readonly uploadService = inject(UploadService);

  // Ngrx
  private readonly store = inject(Store<AppState>);
  private readonly store2 = inject(Store);
  private readonly storeModal = inject(Store<AppStateWithModal>);
  private readonly formStore = inject(Store<AppStateWithForms>);
  private readonly $subpoena = this.store2.pipe(select(selectSubpoena));
  // Roles
  crearAction: boolean = true;
  editarAction: boolean = true;
  verActions: boolean = true;

  public esAgente = false;

  // Subcriptions
  subpoenaSubcription: Subscription;
  uploadSubcription: Subscription;
  formSubcription: Subscription;
  serviceAdminCoreSubcription: Subscription;
  adminRadarSubcription: Subscription;
  adminParameterSubcription: Subscription;


  constructor() {}

  ngOnInit(): void {
    this.formStore.dispatch(formActions.sendInformationForms(undefined))
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer, this.uploadService);
    this.getInfomationSelect();

    this.form = this.fb.group({
      plate_number: ['', [Validators.min(1),
      Validators.pattern(this.pattherPlateNumber),
      Validators.required]],
      camera_id: ['', [Validators.required]],
      infraction_id: ['', [Validators.required]],
      date: ['', [Validators.required]],
      hour_time: ['', [Validators.required]],
    });

    this.getRoleConfig();
  }

  ngOnDestroy(): void {
    this.adminParameterSubcription?.unsubscribe();
    this.adminRadarSubcription?.unsubscribe();
    this.serviceAdminCoreSubcription?.unsubscribe();
    this.subpoenaSubcription?.unsubscribe();
  }

  async submitForm() {
    this.creation = true;
    const epochTimeStamp = moment().tz('America/Bogota').unix()
    const urlS3: any = [];
    const { infraction_id, plate_number, camera_id, date, hour_time } = this.form.value;
    const filterCodeInfractions = this.infractionsToForm?.filter(f => f.id === infraction_id)[0]?.name.split('|')[0];
    let count = 0;
    let fileUpload;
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
        if (file.type.includes("video" || "mp4")) {
          fileUpload = await this.uploadFile(fileBody.type, id, this.folderS3, 'public', file)
        } else {
          fileUpload = await firstValueFrom(this.functionsServices.uploadFiles(fileBody, id, this.folderS3, 'public'));
        }
        urlS3.push(fileUpload);
        this.creation = false;
      };

      await this.createQueueTest(camera_id, id, bodyFormatCreate, filterCodeInfractions, urlS3, id)

    } catch (error) {
      this.creation = false;
      this.functionsServices.showNotification('top', 'right', 4, error);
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
              this.creation = false;
              return throwError(() => new Error('¡Oh!, ha ocurrido un error inesperado - Verifica la información registrada.'));
            })
          )
          .subscribe(async (userReponse: any) => {
            if (typeof (userReponse) !== 'object') {
              throw new Error("Ohh!, ha ocurrido un error inesperado");
              // this.$closeModal.next(false);
            } else {
              this.functionsServices.showNotification('top', 'right', 2, 'Comparendo creado con exito.');
              this.form.reset();
              setTimeout(() => {
                this.files = [];
              }, 100);
              this.creation = false;
            }
            resolve(userReponse);
          });
      })
    } catch (error) {
      this.creation = false;
      this.functionsServices.showNotification('top', 'right', 4, error);
      return;
    }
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

  getRoleConfig() {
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
  }

  getInfomationSelect() {
    this.adminRadarSubcription = this.adminRadarsCameraService.getCamerasUserForm().subscribe((camera: any) => {
      this.cameraToForm = camera;
      this.loaderSelect1 = false;
    })
    this.adminParameterSubcription = this.adminParameterInfractionsService.getInfractionsUserForm().subscribe((infractions) => {
      this.infractionsToForm = infractions;
      this.loaderSelect2 = false;
    });
  }

  onSelect(event) {
    this.files.push(...event.addedFiles);
  }

  onRemove(event) {
    this.files.splice(this.files.indexOf(event), 1);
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

  async uploadFile(file: any, idNumber, folder, option, fileReal: File) {
      const data = {
        "id_number": idNumber,
        "type": file,
        "folder": folder,
        "option": option,
        "realname": fileReal.name.split('.')[0],
        "contenttype": fileReal.type
    }

    const { url } : any = await firstValueFrom(this.uploadService.presignedUrls(data))

    return await this.uploadFileDirectS3(url , fileReal, data)
  }

  async uploadFileDirectS3(url: any, file: File, dataSub) {
    const rep = await firstValueFrom(this.uploadService.putPresigned(url, file))    
    const baseUrl = "https://trafficsoftcomparendoss3.s3-accelerate.amazonaws.com";
    const fileName = `${dataSub.id_number}_${dataSub.type}.mp4`
    let packageForm = {
      "path": "",
      "file_type": file.type,
      "original_file_name": file.name,
      "type": dataSub.type,
    }

    if (rep === null || undefined) {
      packageForm.path = `${baseUrl}/comparendos/${dataSub.id_number}/${fileName}`
    } else {
      packageForm.path = ""
    }
    return packageForm
  }

}
