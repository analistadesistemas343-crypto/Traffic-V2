import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, inject } from '@angular/core';
import { ErrorStateMatcher } from '@angular/material/core';
import { FormControl, FormGroupDirective, NgForm, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { AppStateWithModal, AppStateWithForms } from '../../../../store/reducers/index';
import { Task } from '../../../../services/admin-parameter.service';
import DataSource from 'devextreme/data/data_source';
import { ICitys } from '../../../../interfaces/secretaries.interface';
import { Subscription, Observable } from 'rxjs';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { FuntionsHelpers } from '../../../../helpers/funtions';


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
  selector: 'app-form-radars-admin',
  templateUrl: './form-radars-admin.component.html',
  styleUrls: ['./form-radars-admin.component.css']
})
export class FormRadarsAdminComponent implements OnInit, OnDestroy {
  componentRender: string;
  fBuilt;
  @Input() valuesToEdit: any = {};
  createOrEditOptions: any;
  @Input() getItem: string[];
  @Input() getDepartament: any;
  @Input() secretariesToFrom: [];

  public functionsServices: any;
  public validNameRoleRegister: boolean = false;
  public validDescRoleRegister: boolean = false;
  public form: FormGroup;

  public val = true;
  public isDisabled = true;

  private  modalStore = inject(Store<AppStateWithModal>);
  private formStore = inject(Store<AppStateWithForms>);
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);
  private readonly fb = inject(FormBuilder)


  // Cities input
  employees: Task[];
  selectedEmployee: any;
  applyValueMode: string;
  applyValueModes: string[];
  dataSource: DataSource;
  stateGroups: ICitys[];

  // Regex
  private urlRegex = /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w\.-]+)+[\w\-\._~:/?#[\]@!\$&'\(\)\*\+,;=.]+$/;
  private onlyNumberAndCharactersRegex = /^[0-9-.]*$/;

  modalSubcription: Subscription;
  stateGroupOptions: Observable<ICitys[]>;
  actionsToRoles: [];
  headerModal: string;
  buttonFooterModal: string;
  actionModal: string;
  matcher = new MyErrorStateMatcher();
  actionsInRole: any[];
  creation: boolean = false;

  // formsValues
  velMax = [
    { id: '30', name: '30' },
    { id: '35', name: '35' },
    { id: '40', name: '40' },
    { id: '45', name: '45' },
    { id: '50', name: '50' },
    { id: '55', name: '55' },
    { id: '60', name: '60' },
    { id: '65', name: '65' },
    { id: '70', name: '70' },
    { id: '75', name: '75' },
    { id: '80', name: '80' },
    { id: '85', name: '85' },
    { id: '90', name: '90' },
    { id: '95', name: '95' },
    { id: '100', name: '100' },
    { id: '105', name: '105' },
    { id: '110', name: '110' },
    { id: '115', name: '115' },
    { id: '120', name: '120' },
    { id: '125', name: '125' },
    { id: '130', name: '130' },
    { id: '135', name: '135' },
    { id: '140', name: '140' },
    { id: '145', name: '145' },
    { id: '150', name: '150' },
    { id: '155', name: '155' },
    { id: '160', name: '160' },
    { id: '165', name: '165' },
    { id: '170', name: '170' },
    { id: '175', name: '175' },
    { id: '180', name: '180' },
    { id: '185', name: '185' },
    { id: '190', name: '190' },
    { id: '195', name: '195' },
  ];
  viaType = [
    { id: 'av', name: 'AV' },
    { id: 'cl', name: 'CL' },
    { id: 'cr', name: 'CR' },
    { id: 'au', name: 'AU' },
    { id: 'dg', name: 'DG' },
    { id: 'tr', name: 'TR' },
  ];
  typeStated = [
    { id: 'Inactivo', name: 'Inactivo' },
    { id: 'Activo', name: 'Activo' },
    { id: 'Apagada', name: 'Apagada' },
    { id: 'Dañada', name: 'Dañada' },
    { id: 'Sin conexion', name: 'Sin conexion' }
  ];

  constructor() { }


  ngOnInit(): void {
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer);

    this.modalSubcription = this.modalStore.select('modal')
    .subscribe(({ properties, component, fbuilt, valuesToEdit, aditionalParams }) => {
      this.createOrEditOptions = properties;
      this.componentRender = component;
      this.fBuilt = fbuilt;
      this.valuesToEdit = valuesToEdit;
      this.secretariesToFrom = aditionalParams?.secretariesToFrom;
    });

    this.actionsAndStylesForm();
  }

  ngOnDestroy(): void {
    this.modalSubcription.unsubscribe();
  }

  actionsAndStylesForm(): void {
    if (this.valuesToEdit && this.createOrEditOptions.action !== 'create') {
      this.isDisabled = false;
      this.fBuilt = this.fBuiltContruction(this.componentRender);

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
        'cameras': {
          id: [this.valuesToEdit.Id],
          code: [this.valuesToEdit.Codigo ],
          name: [this.valuesToEdit.Nombre],
          url: [this.valuesToEdit.Url, [Validators.pattern(this.urlRegex)]],
          type_status: [this.valuesToEdit.Tipo_Estado],
          velMax: [this.valuesToEdit.Vel_max],
          secretarie_id: [this.valuesToEdit.secretarie_id],
          latitud: [this.valuesToEdit.settings?.latitud, [Validators.pattern(this.onlyNumberAndCharactersRegex)]],
          longitud: [this.valuesToEdit.settings?.longitud, [Validators.pattern(this.onlyNumberAndCharactersRegex)]],
          address: [this.valuesToEdit.settings?.address],
          localidad: [this.valuesToEdit.settings?.localidad],
          pri_via: [this.valuesToEdit.settings?.pri_via],
          pri_tipo_via: [this.valuesToEdit.settings?.pri_tipo_via],
          sec_via: [this.valuesToEdit.settings?.sec_via],
          sec_tipo_via: [this.valuesToEdit.settings?.sec_tipo_via],
          status: [this.valuesToEdit.Estado],
        }
      }
      return objectProt[component];
    }

  }

  async roleSubmitForm(action: string) {
    const data = {
      ...this.form.value,
      actions: this.actionsInRole
    }

    let eventsReturn: any

    try {
      if (this.componentRender === 'cameras') {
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

  async cameraEvent(action: string, data: any) {
    const fileArrays = [];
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
}
