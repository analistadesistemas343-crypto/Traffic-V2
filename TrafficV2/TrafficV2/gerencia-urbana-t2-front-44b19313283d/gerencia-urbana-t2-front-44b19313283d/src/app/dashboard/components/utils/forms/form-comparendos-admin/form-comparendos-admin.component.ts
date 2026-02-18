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
  selector: 'app-form-comparendos-admin',
  templateUrl: './form-comparendos-admin.component.html',
  styleUrls: ['./form-comparendos-admin.component.css']
})
export class FormComparendosAdminComponent implements OnInit, OnDestroy {
  componentRender: string;
  fBuilt;
  @Input() valuesToEdit: any = {};
  createOrEditOptions: any;
  @Input() getItem: string[];
  @Input() getDepartament: any;
  @Input() secretariesToFrom: [];
  @Input() actions;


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
  private onlyNumberAndCharactersRegex = /^[0-9]*$/;

  modalSubcription: Subscription;
  stateGroupOptions: Observable<ICitys[]>;
  actionsToRoles: [];
  headerModal: string;
  buttonFooterModal: string;
  actionModal: string;
  matcher = new MyErrorStateMatcher();
  actionsInRole: any[];
  creation: boolean = false;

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
    if (this.componentRender === 'ranges') {
      this.creation = true;
      this.form.disable();
    }
    return fileArrays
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
