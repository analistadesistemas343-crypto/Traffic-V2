import { Component, EventEmitter, Input, OnInit, Output, inject, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, FormGroupDirective, NgForm, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { UploadService } from '../../../../services/upload.service';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { FuntionsHelpers } from '../../../../helpers/funtions';
import { DomSanitizer } from '@angular/platform-browser';
import DataSource from 'devextreme/data/data_source';
import { AdminParameterService, Task } from '../../../../services/admin-parameter.service';
import { ICitys } from '../../../../interfaces/secretaries.interface';
import { startWith, map, catchError } from 'rxjs/operators';
import { Observable, Observer, firstValueFrom, Subscription, of as observableOf, } from 'rxjs';

import { Store } from '@ngrx/store';
import { AppStateWithModal, AppStateWithForms } from '../../../../store/reducers/index';
import * as formActions from '../../../../store/actions/forms.actions';

import * as _ from 'lodash';
class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

export const _filter = (opt: string[], value: string): string[] => {
  const filterValue = value.toLowerCase();

  return opt.filter(item => item.toLowerCase().includes(filterValue));
};

@Component({
  selector: 'utils-modal-forms-parameters',
  templateUrl: './forms-parameter-admin.component.html',
  styleUrls: ['./forms-parameter-admin.component.css']
})
export class FormsParameterAdminComponent implements OnInit, OnDestroy {
  componentRender: string;
  fBuilt;
  @Input() valuesToEdit: any = {};
  createOrEditOptions: any;
  @Input() getItem: string[];
  @Input() getDepartament: any;
  @Input() secretariesToFrom: [];


  valueImageSign: any = '';

  @Output()
  rolesResult = new EventEmitter<any>();

  public functionsServices: any;

  public validNameRoleRegister: boolean = false;
  public validDescRoleRegister: boolean = false;
  public form: FormGroup;
  public optionUploadS3: string = 'private';
  public logoFile: any;
  public logoEntitysFile: any;
  public imagePath = './assets/img/image_placeholder.jpg';
  public val = true;
  public isDisabled = true;

  private folderS3 = 'secretarias';
  private modalStore = inject(Store<AppStateWithModal>);
  private formStore = inject(Store<AppStateWithForms>);

  // Cities input
  employees: Task[];
  selectedEmployee: any;
  applyValueMode: string;
  applyValueModes: string[];
  dataSource: DataSource;
  stateGroups: ICitys[];

  // Imagenes 
  imagePathLogo: any = this.imagePath;
  imagePathEntity: any = this.imagePath;
  txtLogo = '';
  txtEntity = '';

  private onlyNumberRegex = `^[0-9]*$`;
  public regexTest = /^([A-Za-z]{3}\d{3}|[A-Za-z]{2}\d{4}|[A-Za-z]{2}\d{3}[A-Za-z]|[A-Za-z]\d{4,5}|[A-Za-z]{3}\d{2}[A-Za-z])$/g;


  modalSubcription: Subscription;

  // UserFormVar
  stateGroupOptions: Observable<ICitys[]>;

  private readonly _liveAnnouncer = inject(LiveAnnouncer);


  actionsToRoles: [];
  headerModal: string;
  buttonFooterModal: string;
  actionModal: string;
  matcher = new MyErrorStateMatcher();
  actionsInRole: any[];
  creation: boolean = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly uploadService: UploadService,
    private readonly sanitizer: DomSanitizer,
  ) {
  }

  ngOnInit() {
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer, this.uploadService);

    this.modalSubcription = this.modalStore.select('modal')
      .subscribe(({ properties, component, fbuilt, valuesToEdit, aditionalParams }) => {
        this.createOrEditOptions = properties;
        this.componentRender = component;
        this.fBuilt = fbuilt;
        this.valuesToEdit = valuesToEdit;
        this.getDepartament = aditionalParams?.getDepartament;
        this.secretariesToFrom = aditionalParams?.secretariesToFrom;
      })

    this.actionsAndStylesForm();

    if (this.componentRender !== 'infractions' && this.componentRender !== 'whiteList') {
      this.stateGroups = this.getDepartament;
      this.stateGroupOptions = this.form?.get('city')!.valueChanges.pipe(
        startWith(''),
        map(value => this._filterGroup(value || '')),
      );
    }

  }

  ngOnDestroy(): void {
    this.modalSubcription.unsubscribe();
  }

  actionsAndStylesForm(): void {
    if (this.valuesToEdit && this.createOrEditOptions.action !== 'create') {
      this.isDisabled = false;
      this.fBuilt = this.fBuiltContruction(this.componentRender);
      if (this.valuesToEdit.settings?.files && this.componentRender === 'secretaries') {
        for (const file of this.valuesToEdit.settings.files) {
          const path = `${file.path.split('/')[3]}/${file.path.split('/')[4]}/${file.path.split('/')[5]}`
          this.uploadService.getFilesFromS3({
            "mimetype": file.file_type,
            "filename": path,
            "option": this.optionUploadS3
          })
            .subscribe((d: any) => {
              if (d.type === 'logo') {
                this.val = true;
                let objectURL = `data:${file.file_type};base64,` + d.base64;
                this.imagePathLogo = this.sanitizer.bypassSecurityTrustUrl(objectURL);
              } else if (d.type === 'entity') {
                this.val = true;
                let objectURL = `data:${file.file_type};base64,` + d.base64;
                this.imagePathEntity = this.sanitizer.bypassSecurityTrustUrl(objectURL);
              } else {
                this.imagePathLogo;
                this.imagePathEntity;
              }
            })
        }
      }
      this.form = this.fb.group(this.fBuilt);
    }
    this.headerModal = this.createOrEditOptions.message;
    this.buttonFooterModal = this.createOrEditOptions.messageButton;
    this.actionModal = this.createOrEditOptions.action

    this.form = this.fb.group(this.fBuilt);
  }

  fBuiltContruction(component: string) {
    if (this.valuesToEdit) {
      const objectProt = {
        'infractions': {
          id: [this.valuesToEdit.Id],
          code: [this.valuesToEdit.Codigo],
          description: [this.valuesToEdit.Descripcion],
          value: [this.valuesToEdit.Valor?.split('.')[0].replace(/[^a-zA-Z0-9_-]/g, ''), [Validators.pattern(this.onlyNumberRegex)]],
          interval_days: [this.valuesToEdit.Intervalo_de_dias, [Validators.pattern(this.onlyNumberRegex)]],
          status: [this.valuesToEdit.status],
        },
        'secretaries': {
          name: [this.valuesToEdit.Nombre],
          address: [this.valuesToEdit.Direccion],
          nit: [this.valuesToEdit.nit],
          email_1: [this.valuesToEdit.Email],
          phone: [this.valuesToEdit.Telefono],
          days_attentions: [this.valuesToEdit.settings?.days_attentions],
          working_hours_am: [this.valuesToEdit.settings?.working_hours_am],
          working_hours_pm: [this.valuesToEdit.settings?.working_hours_pm],
          email_2: [this.valuesToEdit.settings?.email_2],
          page: [this.valuesToEdit.Pagina],
          comparecer: [this.valuesToEdit.settings?.comparecer],
          city: [this.valuesToEdit.settings?.city],
        },
        'whiteList': {
          id: [this.valuesToEdit.Id],
          plate: [this.valuesToEdit.Placa],
          secretarie_id: [this.valuesToEdit.secretarie_id],
          observation: [this.valuesToEdit.observacion],
        }
      }
      return objectProt[component];
    }

  }

  actionsSelect($event) {
    this.actionsInRole = $event;
  }

  async roleSubmitForm(action: string) {
    const data = {
      ...this.form.value,
      actions: this.actionsInRole
    }

    let eventsReturn: any

    try {
      if (this.componentRender === 'infractions') {
        eventsReturn = this.emptyEvent();
      } else if (this.componentRender === 'secretaries') {
        eventsReturn = await this.secretariesEvent(action, data);
      } else if (this.componentRender === 'whiteList') {
        eventsReturn = this.emptyEvent();
      }

      data.files = eventsReturn;
      !_.isEmpty(eventsReturn) ? data.files : delete data.files;
      this.formStore.dispatch(formActions.sendInformationForms({
        action,
        data,
      }))
      this.clickCancel();
    } catch (error) {
      this.creation = false;
      this.functionsServices.showNotification('top', 'right', 4, 'Ocurrio un error subiendo tus archivos');
    }

  }

  emptyEvent() {
    const fileArrays = [];
    if (this.componentRender !== 'secretaries') {
      this.creation = true;
      this.form.disable();
    }
    return fileArrays
  }

  async secretariesEvent(action: string, data: any) {
    const fileArrays = [];
    if (action !== "create") {
      this.creation = true;
      this.form.disable();
      const pathFake = {
        path: "",
        type: "",
        file_type: "image/jpeg",
        original_file_name: ""
      }
      data.id = this.valuesToEdit.Id;
      if (!this.logoFile && !this.logoEntitysFile) {
        data.files = this.valuesToEdit.settings.files;
      } else if (!this.logoEntitysFile && this.logoFile) {
        fileArrays.push(this.valuesToEdit.settings.files[1] === undefined ? pathFake : this.valuesToEdit.settings.files[1])
        const logoFile = await firstValueFrom(this.functionsServices.uploadFiles(this.logoFile, data.nit, this.folderS3, this.optionUploadS3));
        fileArrays.push(logoFile);
      } else if (this.logoEntitysFile && !this.logoFile) {
        fileArrays.push(this.valuesToEdit.settings.files[0] === undefined ? pathFake : this.valuesToEdit.settings.files[0])
        const entityFile = await firstValueFrom(this.functionsServices.uploadFiles(this.logoEntitysFile, data.nit, this.folderS3, this.optionUploadS3));
        fileArrays.push(entityFile);
      } else {
        const logoFile = await firstValueFrom(this.functionsServices.uploadFiles(this.logoFile, data.nit, this.folderS3, this.optionUploadS3));
        const entityFile = await firstValueFrom(this.functionsServices.uploadFiles(this.logoEntitysFile, data.nit, this.folderS3, this.optionUploadS3));
        fileArrays.push(logoFile);
        fileArrays.push(entityFile);
      }
      this.creation = false;
    } else {
      this.creation = true;
      this.form.disable();
      if (this.logoFile) {
        const logoFile = await firstValueFrom(this.functionsServices.uploadFiles(this.logoFile, data.nit, this.folderS3, this.optionUploadS3));
        fileArrays.push(logoFile);
      }

      if (this.logoEntitysFile) {
        const entityFile = await firstValueFrom(this.functionsServices.uploadFiles(this.logoEntitysFile, data.nit, this.folderS3, this.optionUploadS3));
        fileArrays.push(entityFile);
      }

      this.creation = false;
    }

    return fileArrays;
  }

  clickCancel() {
    this.form.reset();
    this.validNameRoleRegister = false;
    this.validDescRoleRegister = false;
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

  onFileChange(event: any, type: string) {
    const formatsImagesSuccess = ['png', 'jpg', 'jpeg'];
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      const limitSize = 20971520;

      switch (type) {
        case 'logo':
          if (limitSize < file.size) {
            this.val = false;
            this.mannageErrors('peso');
            this.logoFile = undefined;
          }

          if (file.type.split('/')[0] !== 'image' || !formatsImagesSuccess.includes(file.type.split('/')[1])) {
            this.val = false;
            this.mannageErrors('tipo');
            this.logoFile = undefined;
          } else {
            this.val = true;
            this.logoFile = { type: 'logo', file };
          }
          break;
        case 'entity':
          if (limitSize < file.size) {
            this.val = false;
            this.mannageErrors('peso');
            this.logoEntitysFile = undefined;
          }
          if (file.type.split('/')[0] !== 'image' || !formatsImagesSuccess.includes(file.type.split('/')[1])) {
            this.val = false;
            this.mannageErrors('tipo');
            this.logoEntitysFile = undefined;
          } else {
            this.val = true;
            this.logoEntitysFile = { type: 'entity', file };
          }
          break;
        default:
          break;
      }
    }
  }

  mannageErrors(error) {
    const message = {
      peso: 'Peso del archivo no valido',
      tipo: 'Formato no valido'
    }

    this.functionsServices.showNotification('top', 'right', 4, message[error]);
  }

  responseA(t) {
    if (t === 'logo') {
      this.logoFile = undefined;
    } else {
      this.logoEntitysFile = undefined;
    }
    this.val = true;
  }

  private _filterGroup(value: string): ICitys[] {
    if (value) {
      return this.stateGroups
        .map(group => ({ letter: group.letter, names: _filter(group.names, value) }))
        .filter(group => group.names.length > 0);
    }

    return this.stateGroups;
  }
}
