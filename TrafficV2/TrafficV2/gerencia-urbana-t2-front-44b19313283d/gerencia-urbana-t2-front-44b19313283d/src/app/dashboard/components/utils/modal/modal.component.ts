import { Component, Input, OnInit, Output, EventEmitter, ViewChild, ElementRef, AfterViewInit, inject, ViewContainerRef, OnDestroy } from '@angular/core';
import { FormControl, FormGroupDirective, NgForm } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { IRole } from '../../../interfaces/role.interface';
import { Observable, Subscription, take } from 'rxjs';
import { Task } from '../../../services/admin-parameter.service';
import { Store } from '@ngrx/store';
import { AppStateWithModal } from '../../../store/reducers/index';
import { FormsParameterAdminComponent } from '../forms/form-parameter-admin/forms-parameter-admin.component';
import { FormsComponent } from '../forms/form-user-admin/forms.component';
import { FormRadarsAdminComponent } from '../forms/form-radars-admin/form-radars-admin.component';
import { FormComparendosAdminComponent } from '../forms/form-comparendos-admin/form-comparendos-admin.component';
import { DashboardRangesComponent } from '../../comparendos-admin/utils/dashboard-ranges/dashboard-ranges.component';
import { DashboardEditSubpoenaComponent } from '../../core-admin/utils/dashboard-edit-subpoena/dashboard-edit-subpoena.component';
import { DashboardToCertifySubpoenaComponent } from '../../core-admin/utils/dashboard-to-certify-subpoena/dashboard-to-certify-subpoena.component';
import { ModalService } from '../../../services/modal.service';
import { DashboardCertifiedSubpoenaComponent } from '../../core-admin/utils/dashboard-certified-subpoena/dashboard-certified-subpoena.component';

export class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

@Component({
  selector: 'user-utils-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.css'],

})

export class ModalComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('forms', { read: ViewContainerRef, static: true }) formsHost!: ViewContainerRef;

  public dataBackdrop = '';
  dataKeyboard = false;

  private modalStore = inject(Store<AppStateWithModal>)
  private readonly modalService = inject(ModalService);

  @ViewChild('myModal') modalStyle: ElementRef;

  @Input()
  public componentRender: string;
  @Input()
  public fbuilt;
  @Input()
  createOrEditOptions: any;
  @Input()
  valuesToEdit: any = {};
  @Input()
  closeModal$: Observable<boolean>;
  @Input()
  getItem: string[];
  @Input() 
  getDepartament: any;

  // user form
  @Input()
  rolesToForm: [];
  @Input() 
  secretariesToFrom: [];

  modalSubcription: Subscription;


  @Output()
  rolesResultCreation = new EventEmitter<IRole>();

  constructor(
  ) { 
    this.closeModal$ = new Observable<false>
  }


  closeModale = false;

  ngOnInit(): void {
    this.modalSubcription = this.modalStore.select('modal')
    .subscribe(({properties, component, fbuilt }) => {
      this.componentRender = component;
      const componetModal: any = {
        'user': FormsComponent,
        'rol': FormsComponent,
        'infractions': FormsParameterAdminComponent,
        'secretaries': FormsParameterAdminComponent,
        'whiteList': FormsParameterAdminComponent,
        'cameras': FormRadarsAdminComponent,
        'ranges': FormComparendosAdminComponent,
        'ranges_edit': DashboardRangesComponent,
        'subpoena_edit': DashboardEditSubpoenaComponent,
        'subpoenaByCertify_edit': DashboardToCertifySubpoenaComponent,
        'subpoenaCerified_edit': DashboardCertifiedSubpoenaComponent,
      }

      if (component === 'subpoenaByCertify_edit') {
        this.dataBackdrop = 'static';
        this.dataKeyboard = false;
      }

      const forms: any = this.formsHost.createComponent(componetModal[component]);
      forms.instance.componentRender = component;
      forms.instance.actions = properties.action;
  })
    this.closeModalAction()
  }

  ngAfterViewInit() {

  }

  ngOnDestroy(): void {
    this.modalSubcription.unsubscribe();
  }


  closeModalAction():void {
    setTimeout(() => {
      const documentModal = document.querySelector('.modal-backdrop') as HTMLElement;
      const documentModalShow = document.querySelector('#myModal') as HTMLElement;
      this.closeModal$.subscribe(value => {
        this.closeModale = value;

        if (this.closeModale) {
          documentModal?.classList?.remove('show')
          documentModal?.classList?.remove('modal-backdrop')
          documentModalShow?.classList?.remove('show')
        }
      });
    }, 500);
  }

  eventoClick($event) {
    this.modalService.tranferData(false);
  }

  resultCreacionRole($event){
    return this.rolesResultCreation.emit($event);
  }

}
