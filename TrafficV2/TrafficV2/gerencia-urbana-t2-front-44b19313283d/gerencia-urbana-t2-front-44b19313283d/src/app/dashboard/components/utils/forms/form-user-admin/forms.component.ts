import { Component, EventEmitter, Input, OnInit, Output, inject, OnDestroy, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, FormGroupDirective, NgForm, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { UploadService } from '../../../../services/upload.service';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { FuntionsHelpers } from '../../../../helpers/funtions';
import { DomSanitizer } from '@angular/platform-browser';
import { Observable, Observer, firstValueFrom, Subscription, throwError, pairwise } from 'rxjs';
import _ from "lodash";
import moment from 'moment-timezone';


import { Store } from '@ngrx/store';
import { AppStateWithModal, AppStateWithForms } from '../../../../store/reducers/index';
import * as formActions from '../../../../store/actions/forms.actions';
import { UserService } from '../../../../services/admin-user-users.service';

class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

@Component({
  selector: 'utils-modal-forms',
  templateUrl: './forms.component.html',
  styleUrls: ['./forms.component.css']
})
export class FormsComponent implements OnInit, OnDestroy {
  @Input() componentRender: string;
  @Input() fBuilt;
  @Input() valuesToEdit: any = {};
  @Input() createOrEditOptions: any;

  // User_from inputs
  @Input() rolesToForm: [];
  @Input() secretariesToFrom: [];

  valueImageSign: any = '';

  @Output()
  rolesResult = new EventEmitter<any>();

  public functionsServices: any;

  public validNameRoleRegister: boolean = false;
  public validDescRoleRegister: boolean = false;
  public form: FormGroup;

  public firmaFile: any;
  public actFile: any;
  public certificateFile: any;
  public arrayFile;
  public imagePath = './assets/img/image_placeholder.jpg';
  public val = true;
  public isDisabled = true;
  public optionUploadS3: string = 'private';
  private specialCharapterRegex = `^(?:(?![.'"*])[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ ])+$`
  private emailPattern = "^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$";


  private folderS3 = 'usuarios';
  private modalStore = inject(Store<AppStateWithModal>);
  private formStore = inject(Store<AppStateWithForms>);
  private minDate: Date = new Date();
  private maxDate: Date = new Date('2050-12-01T05:01:19.8471223Z');
  // Imagenes 
  imagePathSign: any = this.imagePath;
  imagePathAct: any = this.imagePath;
  imagePathCert: any = this.imagePath;
  txtAct = '';
  txtCert = '';

  // UserFormVar
  public identification_type_front = [
    { id: 'cc', name: 'CC' },
    { id: 'ce', name: 'CE' },
    { id: 'nit', name: 'NIT' },
  ]

  public whoCertified = [
    // { id: 1, name: 'No certifico' },
    { id: 2, name: 'Certifico a mi nombre' },
    { id: 3, name: 'Certifico a nombre de otro Agente' },
  ]

  modalSubcription: Subscription;

  myFilter = (d: Date | null): boolean => {
    if (this.minDate && this.maxDate) {
      return d >= this.minDate && d <= this.maxDate;
    } else if (this.minDate && this.maxDate == null) {
      return d >= this.minDate;
    } else if (this.maxDate && this.minDate == null) {
      return d <= this.maxDate;
    }
  }

  public checkedToggleIsAgent: boolean = false;
  public selectWhoCertified: number;
  public userWhoCertified: any[];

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
    private readonly userService: UserService
  ) {
  }

  @HostListener('document:click', ['$event'])
  clickout(event: any) {
    // TODO: Validar funcionamiento de este click del datepiker
    if (event.target.classList[0] === 'cdk-overlay-backdrop') {
      const element = document.querySelector('.mat-datepicker-0-backdrop') as HTMLElement;
      const element2 = document.querySelector('.cdk-overlay-backdrop') as HTMLElement;
      const eventClose = document.querySelector('mat-datepicker-content') as HTMLElement;
      eventClose?.remove();
      element?.remove();
      element2?.remove();
    }
  }


  ngOnInit(): void {
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer, this.uploadService);

    this.modalSubcription = this.modalStore.select('modal')
      .subscribe(({ properties, component, fbuilt, valuesToEdit, aditionalParams }) => {
        this.createOrEditOptions = properties;
        this.componentRender = component;
        this.fBuilt = fbuilt;
        this.valuesToEdit = valuesToEdit;
        this.secretariesToFrom = aditionalParams?.secretariesToFrom
        this.rolesToForm = aditionalParams?.rolesToForm
      })

    this.actionsAndStylesForm();
  }

  ngOnDestroy(): void {
    this.modalSubcription.unsubscribe();
  }


  /** Caracteres permitidos en nombre y apellido: letras (incl. ñ y acentos), espacio */
  private readonly allowedNameCharsRegex = /[\sa-zA-ZáéíóúüñÁÉÍÓÚÜÑ]/g;

  onKeydownNameOrLastName(event: KeyboardEvent): void {
    const key = event.key;
    if (key.length > 1) {
      return;
    }
    if (!/^[\sa-zA-ZáéíóúüñÁÉÍÓÚÜÑ]$/.test(key)) {
      event.preventDefault();
    }
  }

  onPaste($event: ClipboardEvent, fieldName: 'name' | 'last_name') {
    $event.preventDefault();
    const pasted = ($event.clipboardData || (globalThis as any).clipboardData)?.getData('text') || '';
    const sanitized = (pasted.match(this.allowedNameCharsRegex) || []).join('');
    this.form.patchValue({ [fieldName]: sanitized });
  }

  actionsAndStylesForm(): void {
    if (this.valuesToEdit && this.createOrEditOptions.action !== "create") {
      this.isDisabled = false;
      // console.log('===>',this.valuesToEdit);
      this.fBuilt = this.fBuiltContruction(this.componentRender);
      // if (this.valuesToEdit?.files && this.componentRender !== 'rol') {
      if (this.componentRender !== 'rol') {
        this.checkedToggleIsAgent = this.valuesToEdit.Es_agente;

        if (this.checkedToggleIsAgent) {
          // console.log('aquiii en el toogle in actionStryle');
          if (this.valuesToEdit.who_cerificate === 3) {
            this.getUserToSelect();
            this.fBuilt.certified_as = [this.valuesToEdit.certified_as.id]
            this.fBuilt.who_cerificate = [{ value: this.valuesToEdit.who_cerificate, disabled: this.isDisabled }]
          } else {
            this.fBuilt.who_cerificate = [{ value: this.valuesToEdit.who_cerificate, disabled: !this.isDisabled }]
          }
          // console.log('aqui seguir ');
          this.selectWhoCertified = this.valuesToEdit.who_cerificate;
          this.fBuilt.identification_number = [{ value: this.valuesToEdit.Identificacion, disabled: !this.isDisabled }]
          this.fBuilt.is_agent = [{ value: this.valuesToEdit.Es_agente, disabled: !this.isDisabled }]
          this.fBuilt.agent_plate = [this.valuesToEdit.agent_plate]
          this.fBuilt.user_who_certificate_date = [this.valuesToEdit.user_who_certificate_date]
        } else {
          // console.log('aqui en el ese');
          this.fBuilt.identification_number = [this.valuesToEdit.Identificacion]
          this.fBuilt.is_agent = [this.valuesToEdit.Es_agente],
            this.fBuilt.agent_plate = [this.valuesToEdit.agent_plate]
          this.fBuilt.who_cerificate = [this.valuesToEdit.who_cerificate]
          this.fBuilt.certified_as = [this.valuesToEdit.certified_as]
        }

        for (const file of this.valuesToEdit.files) {
          this.uploadService.getFilesFromS3({
            "mimetype": file.filetype,
            "filename": file.folderS3,
            "option": this.optionUploadS3
          })
            .subscribe((d: any) => {
              if (d.type === 'sign') {
                this.val = true;
                let objectURL = 'data:image/jpeg;base64,' + d.base64;
                this.imagePathSign = this.sanitizer.bypassSecurityTrustUrl(objectURL);
              } else if (d.type === 'act') {
                this.val = true;
                let objectURL = 'data:image/jpeg;base64,' + d.base64;
                this.txtAct = file.original_file_name;
                this.imagePathAct = './assets/img/savepdf.svg';
              } else if (d.type === 'certificate') {
                this.val = true;
                this.form.valid
                let objectURL = 'data:image/jpeg;base64,' + d.base64;
                this.txtCert = file.original_file_name;
                this.imagePathCert = './assets/img/savepdf.svg';
              } else {
                this.imagePathSign;
                this.imagePathAct;
                this.imagePathCert;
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
      this.actionsToRoles = this.valuesToEdit?.actions

      const objectProt = {
        'rol': {
          id: [this.valuesToEdit.id],
          rolName: [this.valuesToEdit.Nombre, [Validators.maxLength(50), Validators.required]],
          status: [this.valuesToEdit.status]
        },
        'user': {
          id: [this.valuesToEdit.Id],
          name: [this.valuesToEdit.nombre_apellido?.name, [Validators.maxLength(50), Validators.minLength(1), Validators.pattern(this.specialCharapterRegex), Validators.required]],
          last_name: [this.valuesToEdit.nombre_apellido?.last_name, [Validators.maxLength(50), Validators.minLength(1), Validators.pattern(this.specialCharapterRegex), Validators.required]],
          city: [this.valuesToEdit.Secretarie_id],
          identification_type: [this.valuesToEdit.Identificacion_type],
          email: [this.valuesToEdit.Email, [Validators.maxLength(100), Validators.minLength(1), Validators.pattern(this.emailPattern), Validators.email, Validators.required]],
          role_id: [this.valuesToEdit.Rol_id],
          status: [this.valuesToEdit.Activo],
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

    const idNumberUser = data.identification_number;
    const fileArrays = [];

    try {
      if (this.componentRender === 'rol') {
        eventsReturn = this.emptyEvent();
      } else if (this.componentRender === 'user') {
        this.creation = true;
        eventsReturn = await this.userEvent(action, data, idNumberUser);
        data.is_agent = this.checkedToggleIsAgent;
        if (!eventsReturn) {
          return;
        }
      }

      data.files = eventsReturn;

      !_.isEmpty(eventsReturn) ? data.files : delete data.files;
      this.formStore.dispatch(formActions.sendInformationForms({
        action,
        data,
      }))
      // this.form.reset();
      this.clickCancel();
    } catch (error) {
      this.creation = false;
      this.functionsServices.showNotification('top', 'right', 4, error);
    }
  }

  emptyEvent() {
    const fileArrays = [];
    if (this.componentRender !== 'user') {
      this.creation = true;
      this.form.disable();
    }
    return fileArrays
  }

  async userEvent(action: string, data: any, idNumberUser: any) {
    // console.log("🚀 ~ userEvent ~ data:", data)
    const fileArrays = [];
    const executeEventsByToggleIsAgent = {
      true: {
        action: async () => {
          const eventByActionAndFilesEvents = [
            { check: () => action === "create" && (this.firmaFile && this.actFile && this.certificateFile), filter: () => '1' },
            { check: () => action === "create" && this.selectWhoCertified === 3, filter: () => '2' },
            { check: () => action === "edit", filter: () => '3' },
            { check: () => action === "create" && (!this.firmaFile || !this.actFile || !this.certificateFile), filter: () => '4' },
            // { check: () => action === "edit" && (this.firmaFile && this.actFile && this.certificateFile) && data.is_agent, filter: () => '4' },
          ];

          const filterOptions = eventByActionAndFilesEvents.find((condition) => condition.check())?.filter() || 'default';

          const executeEventByFilterOptionSelection = {
            '1': {
              effect: async () => {
                // console.log('aqui1-1');
                await this.validateDataBeforeExecute(data);
                // console.log('aqui1-3');
                this.creation = true;
                this.form.disable();
                delete data.certified_as;
                data.user_who_certificate_date = moment(data.user_who_certificate_date).tz('America/Bogota').format('YYYY-MM-DD')
                const firmaFile = await firstValueFrom(this.functionsServices.uploadFiles(this.firmaFile, idNumberUser, this.folderS3, this.optionUploadS3));
                const actFile = await firstValueFrom(this.functionsServices.uploadFiles(this.actFile, idNumberUser, this.folderS3, this.optionUploadS3));
                const certFile = await firstValueFrom(this.functionsServices.uploadFiles(this.certificateFile, idNumberUser, this.folderS3, this.optionUploadS3));
                fileArrays.push(firmaFile, actFile, certFile);
                this.creation = false;
              }
            },
            '2': {
              effect: async () => {
                // console.log('aqui2');
                await this.validateDataBeforeExecute(data);
                this.creation = true;
                data.is_agent = false;
                delete data.agent_plate
                delete data.user_who_certificate_date
                this.creation = false;
              }
            },
            '3': {
              effect: async () => {
                data.identification_number = this.valuesToEdit.Identificacion;
                data.agent_plate = Number(data.agent_plate);
                this.isDisabled = false;
                this.creation = true;
                this.form.disable();

                const validationFilesAndCheckedButton = [
                  { check: () => _.isEmpty(this.valuesToEdit.files) && this.checkedToggleIsAgent, filter: () => '1' },
                ]

                const filterOptions2 = validationFilesAndCheckedButton.find((condition) => condition.check())?.filter() || 'default';

                const eventsByOptions2 = {
                  '1': {
                    executeActions: async () => {
                      this.isDisabled = false;
                      // this.creation = true;
                      this.form.enable();
                      // console.log('===>',data);
                      const validWhoCertificates = [
                        { check: () => this.valuesToEdit.who_cerificate === 2, eventFilter: () => '1' },
                        { check: () => data.who_cerificate === 2 && (this.firmaFile && this.actFile && this.certificateFile), eventFilter: () => '1' },
                        { check: () => data.who_cerificate === 3, eventFilter: () => '2' }
                      ]
                      const filterOptionsFromWhoCertify = validWhoCertificates.find((condition) => condition.check())?.eventFilter() || 'default';

                      const takeFromFilterWhoCertificates = {
                        '1': {
                          eventToWhoCertificate: async () => {
                            const firmaFile = await firstValueFrom(this.functionsServices.uploadFiles(this.firmaFile, data.identification_number, this.folderS3, this.optionUploadS3));
                            const actFile = await firstValueFrom(this.functionsServices.uploadFiles(this.actFile, data.identification_number, this.folderS3, this.optionUploadS3));
                            const certFile = await firstValueFrom(this.functionsServices.uploadFiles(this.certificateFile, data.identification_number, this.folderS3, this.optionUploadS3));
                            fileArrays.push(firmaFile, actFile, certFile);
                            data.newFiles = fileArrays;
                          }
                        },
                        '2': {
                          eventToWhoCertificate: async () => {

                          }
                        },
                        'default': {
                          eventToWhoCertificate: async () => {

                            this.val = false;
                            throw new Error("Tienes que cargar los 3 archivos para continuar");         
                          }
                        }
                      }
                      await takeFromFilterWhoCertificates[filterOptionsFromWhoCertify]?.eventToWhoCertificate();
                      // this.creation = false;
                    }
                  },
                  // '2': {
                  //   executeActions: async () => {
                  //     console.log('aquiiii');
                  //     this.val = false;
                  //     throw new Error("Tienes que cargar los 3 archivos para continuar");
                  //   }
                  // },
                  'default': {
                    executeActions: async () => {
                      // this.creation = true;
                      // console.log('aquii en el ese tambien ');
                      if (this.firmaFile) {
                        const firmaFile = await firstValueFrom(this.functionsServices.uploadFiles(this.firmaFile, data.identification_number, this.folderS3, this.optionUploadS3))
                        fileArrays.push(firmaFile)
                      }

                      if (this.actFile) {
                        const actFile = await firstValueFrom(this.functionsServices.uploadFiles(this.actFile, data.identification_number, this.folderS3, this.optionUploadS3));
                        fileArrays.push(actFile);
                      }

                      if (this.certificateFile) {
                        const certFile = await firstValueFrom(this.functionsServices.uploadFiles(this.certificateFile, data.identification_number, this.folderS3, this.optionUploadS3));
                        fileArrays.push(certFile);
                      }
                      this.creation = false;
                      data.edited = this.valuesToEdit.files;
                      console.log('==>',this.creation)

                    }
                  }
                }

                await eventsByOptions2[filterOptions2]?.executeActions();
                this.creation = false;
              }
            },
            '4': {
              effect: () => {
                this.val = false;
                throw new Error("Tienes que cargar los 3 archivos para continuar");

              }
            },
            'default': {
              effect: () => {
                this.creation = false;
                this.val = false;
                // this.functionsServices.showNotification('top', 'right', 4, 'Ocurrio un error, Verifica nuevamente');
                return;
              }
            }
          }
          await executeEventByFilterOptionSelection[filterOptions]?.effect();
        }
      },
      false: {
        action: async () => {
          data.is_agent = false;
          // const { actions, ...rest  } = data
          const validations = [
            { check: () => action === 'create', event: () => '1' },
            { check: () => action === 'edit', event: () => '2' }
          ]

          const filterValidations = validations.find((condition) => condition.check())?.event() || 'default';

          const createObject = {
            '1': {
              eventCreation: async() => {
                await this.validateDataBeforeExecute(data);
              }
            },
            '2': {
              eventCreation: async() => {
              }
            },
            'default': {
              eventCreation: () => {

              }
            }
          }
          createObject[filterValidations].eventCreation();
          // console.log(data);

          delete data.agent_plate;
          delete data.user_who_certificate_date;
          delete data.certified_as;
          delete data.who_cerificate;
        }
      }
    }

    await executeEventsByToggleIsAgent[this.checkedToggleIsAgent as any].action();
    return fileArrays;
  }

  async validateDataBeforeExecute(data) {
    const validateIdNumber = await firstValueFrom(this.userService.findParamaters(data.identification_number, 'identification_number'));
    const validateEmail = await firstValueFrom(this.userService.findParamaters(data.email, 'email'));
    let validateAgentPlate: any
    if (data.hasOwnProperty('agent_plate') && data?.agent_plate.length > 0) {
      validateAgentPlate = await firstValueFrom(this.userService.findParamaters(data.agent_plate, 'agent_plate'));
    }

    const headerReponse = validateIdNumber ? data.identification_number : validateEmail ? data.email : data?.agent_plate;
    if (validateIdNumber || validateEmail || validateAgentPlate) {
      throw new Error(`El usuario que estas apunto de crear ya tiene este atributo asignado: ${headerReponse}, por favor valida la informacion.`)
    }
  }

  clickCancel() {
    this.form.reset();
    this.validNameRoleRegister = false;
    this.validDescRoleRegister = false;
  }

  roleNameValidationRegister(e) {
    if (e !== null) {
      if (e.length > 2) {
        this.val = true;
        this.validNameRoleRegister = true;
      } else {
        this.validNameRoleRegister = false;
      }
    }
  }

  validateSelectAgent(e) {
    // console.log(this.selectWhoCertified);
    if (this.selectWhoCertified === 3 && e) {
      this.val = true;
    }
  }

  whoCertifiedSelectEvent($event: Event) {
    this.selectWhoCertified = $event as any

    if (this.selectWhoCertified === 3) {
      // this.val = true;
      this.getUserToSelect()
    } else if ( this.checkedToggleIsAgent && this.selectWhoCertified === 2 ) {
      // console.log('aquiiii');
      this.val = false;
    }
  }

  getUserToSelect() {
    this.userService.getAllUsers()
      .subscribe(users => {
        users = users.data.filter((user: any) => user.Es_agente && user.who_cerificate !== 3) as any
        this.userWhoCertified = users as any;
      })
  }

  doAction($event) {
    if ($event.target.checked) {
      this.val = false;

    } else {
      this.form.patchValue({ who_cerificate: null })
      this.form.patchValue({ certified_as: null })
      this.form.patchValue({ agent_plate: null })
      this.form.patchValue({ user_who_certificate_date: null })
      this.val = true;
    }
    this.checkedToggleIsAgent = $event.target.checked;
  }

  onFileChange(event: any, type: string) {
    const formatsImagesSuccess = ['png', 'jpg', 'jpeg'];
    const formatsFilesSuccess = ['pdf'];
    const limitSize = 20971520;
    if (event.target.files.length > 0) {
      const file = event.target.files[0];

      switch (type) {
        case 'sign':
          if (limitSize < file.size) {
            this.val = false;
            this.mannageErrors('peso');
            this.firmaFile = undefined;
            return;
          }

          if (file.type.split('/')[0] !== 'image' || !formatsImagesSuccess.includes(file.type.split('/')[1])) {
            this.val = false;
            this.mannageErrors('tipo');
            this.firmaFile = undefined;
          } else {
            this.val = true;
            this.firmaFile = { type: 'sign', file };
          }
          break;
        case 'act':
          if (limitSize < file.size) {
            this.val = false;
            this.mannageErrors('peso');
            this.actFile = undefined;
            return;
          }

          if (!formatsFilesSuccess.includes(file.type.split('/')[1])) {
            this.val = false;
            this.mannageErrors('tipo');
            this.actFile = undefined;
          } else {
            this.val = true;
            this.actFile = { type: 'act', file };
          }
          break;
        case 'certificate':
          if (limitSize < file.size) {
            this.val = false;
            this.mannageErrors('peso');
            this.certificateFile = undefined;
            return;
          }

          if (!formatsFilesSuccess.includes(file.type.split('/')[1])
            || limitSize < file.size) {
            this.val = false;
            this.mannageErrors('tipo');
            this.certificateFile = undefined;
          } else {
            this.val = true;
            this.certificateFile = { type: 'certificate', file };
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
    if (t === 'sing') {
      this.firmaFile = undefined;
    } else if (t === 'act') {
      this.actFile = undefined;
    } else {
      this.certificateFile = undefined;
    }
    this.val = false;
  }
}
