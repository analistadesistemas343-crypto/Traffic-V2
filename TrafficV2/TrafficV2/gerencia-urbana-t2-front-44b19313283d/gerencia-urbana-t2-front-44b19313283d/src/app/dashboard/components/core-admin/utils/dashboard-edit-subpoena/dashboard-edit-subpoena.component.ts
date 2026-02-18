import { Component, OnInit, inject, ViewChild, AfterViewInit, OnDestroy, ViewChildren, QueryList, ViewContainerRef, Output, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import * as _ from 'lodash';
import { Subscription, timer, Subject, of as observableOf, throwError } from 'rxjs';

import { map, share, catchError } from 'rxjs/operators';
import { FuntionsHelpers } from '../../../../helpers/funtions';
import { DomSanitizer } from '@angular/platform-browser';


import { Store } from '@ngrx/store';
import * as formActions from '../../../../store/actions/forms.actions';
import * as modalActions from '../../../../store/actions/modal.actions';
import { AppStateWithModal, AppStateWithForms } from '../../../../store/reducers/index';

import SwiperCore, { Navigation, Pagination, Scrollbar, A11y, EffectFade, EffectCube, Virtual, Zoom, Autoplay, Thumbs, Controller, EffectCoverflow } from 'swiper';
import { ModalService } from '../../../../services/modal.service';
import { AppState } from '../../../../../app.reducer';
import { ModalComponent } from '../../../utils/modal/modal.component';
import { verPdf } from '../../../models/subpoena.model';
import { AdminCoreService } from '../../../../services/admin-core.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';
SwiperCore.use([Navigation,
  Pagination,
  Scrollbar,
  A11y,
  Virtual,
  Zoom,
  Autoplay,
  Thumbs,
  Controller,
  EffectCoverflow]);

@Component({
  selector: 'app-dashboard-edit-subpoena',
  templateUrl: './dashboard-edit-subpoena.component.html',
  styleUrls: ['./dashboard-edit-subpoena.component.css'],
  providers: [ModalService]
})
export class DashboardEditSubpoenaComponent implements OnInit, AfterViewInit, OnDestroy {
  // @ViewChild('modal', { read: ViewContainerRef, static: true }) modalHost!: ViewContainerRef;


  public functionsServices: any;
  public component: string = 'privew_pdf';
  public $closeModal = new Subject<boolean>();
  public textModal = 'Estamos Validando la placa del vehiculo';

  public fBuilt: any
  public form: FormGroup;
  public rxTime = new Date();
  public intervalId: any;
  public creation: boolean = false;
  public val = true;

  public idSubpoena: string;
  public plate: string;
  public state: string;
  public files: string[];
  public creationInfractionsDate: string;
  public idInfraction: string;
  public infractionDescription: string;
  public pathPdf: any;
  public fileNamePdf: any;
  public infractionInfo: any;

  // Regex
  public pattherPlateNumber = /^([a-zA-Z]{3}\d{3}|[a-zA-Z]{3}\d{2}[a-zA-Z]|[a-zA-Z]{3}\d{2}|\d{3}[a-zA-Z]{3})$/;


  // Ngrx
  private store = inject(Store<AppState>);
  private store2 = inject(Store);
  private storeModal = inject(Store<AppStateWithModal>);



  // Services general
  private modalStore = inject(Store<AppStateWithModal>);
  private formStore = inject(Store<AppStateWithForms>);
  private readonly fb = inject(FormBuilder);
  private readonly _liveAnnouncer = inject(LiveAnnouncer);
  private readonly adminCoreService = inject(AdminCoreService);
  private readonly router = inject(Router);
  private readonly r = inject(ActivatedRoute);

  // private readonly _sanitizer: DomSanitizer

  modalSubcription: Subscription;
  subscriptionTimer: Subscription;
  serviceAdminCoreSubcription: Subscription;
  queueSubscription: Subscription;


  closeModale = false;
  openModal = false;
  openModalRejeted = false;
  constructor(private _sanitizer: DomSanitizer) { }

  public fullConfig = {
    connect: true,
    behaviour: 'tap-drag',
    start: 100,
    step: 1,
    tooltips: true,
    range: {
      'min': 0,
      'max': 200
    },
    direction: 'ltr'
  };

  public zoom = 3;
  public position = { x: 200, y: 100 };
  public disabledButtonAndForms = false;

  ngOnInit(): void {
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer);
    this.fBuilt = {
      plate: ['']
    }
    this.form = this.fb.group(this.fBuilt)
  }

  ngAfterViewInit(): void {
    this.subscriptionTimer = timer(0, 1000)
      .pipe(
        map(() => new Date()),
        share()
      )
      .subscribe(time => {
        this.rxTime = time;
      });

    this.modalSubcription = this.modalStore.select('modal')
      .subscribe((data) => {
        let evidencias = [];
        if (!_.isEmpty(data.valuesToEdit.files)) {
          evidencias = data.valuesToEdit.files.filter(evidencia => evidencia.path.trim().split('/')[5].split('.')[1] !== 'pdf');
          const pdfPath = data.valuesToEdit.files.filter(evidencia => evidencia.path.trim().split('/')[5].split('.')[1] === 'pdf');
          this.fileNamePdf = pdfPath[0]?.path.split('/')[5];
          this.pathPdf = pdfPath[0]?.path;
        }
        if (data.valuesToEdit) {
          this.idSubpoena = data.valuesToEdit.Id;
          this.plate = data.valuesToEdit.Placa;
          this.state = data.valuesToEdit.Estado;
          this.files = evidencias;
          this.creationInfractionsDate = data.valuesToEdit.hora_fecha_infraccion;
          this.idInfraction = data.valuesToEdit.Infraccion;
          this.infractionDescription = data.valuesToEdit.infractionDescription;
          this.fBuilt = {
            plate: [data.valuesToEdit.Placa, [Validators.pattern(this.pattherPlateNumber)]]
          }
          this.infractionInfo = data.valuesToEdit.infractionsInfo;
        }
        if (data.aditionalParams) {
          this.disabledButtonAndForms = data.aditionalParams?.edit ?? false;
          if (!data.aditionalParams?.edit) {
            this.form.disable()
          }
        }
      });
    this.form = this.fb.group(this.fBuilt);
  }

  ngOnDestroy(): void {
    this.modalSubcription?.unsubscribe();
    clearInterval(this.intervalId);
    if (this.subscriptionTimer) {
      this.subscriptionTimer?.unsubscribe();
    }
    this.serviceAdminCoreSubcription?.unsubscribe()
    this.queueSubscription?.unsubscribe();
    // throw new Error('Method not implemented.');
  }

  async roleSubmitForm(action: string = 'edit-subpoena') {
    this.creation = false;
    const data = {
      id: this.idSubpoena,
      ...this.form.value,
      actions: action
    }

    try {
      if (this.plate === this.form.value.plate) {
        return;
      }

      this.formStore.dispatch(formActions.sendInformationForms({
        action,
        data,
      }));
      this.creation = true;
    } catch (error) {
      this.creation = false;
      this.functionsServices.showNotification('top', 'right', 4, 'Valida nuevamente los campos ingresados');
    }
  }

  async submitEnviarACertificar() {
    this.creation = true;
    const bodyInfractions = {
      newState: 2,
      plate: this.plate,
      infractionsCode: this.idInfraction,
      infractionsInfo: this.infractionInfo
    }

    const bodyToCertify: any = {
      body : bodyInfractions
    }

    bodyToCertify.id = this.idSubpoena

    try {


      return await new Promise<void>((resolve) => {
        this.queueSubscription = this.adminCoreService.certifySubpoenaQueue(bodyToCertify)
        .subscribe(data => {  
        })
        setTimeout(() => {
          this.creation = false;
          this.functionsServices.showNotification('top', 'right', 2, 'Comparendo enviado a certificar con éxito. Por favor, espere mientras validamos la placa.');
          this.formStore.dispatch(formActions.sendInformationForms({
            action: 'byCertify',
            data: 'byCertify',
          }));
          this.$closeModal.next(true);
        }, 2000);
        resolve(null);
      })

      
    } catch (error) {
      this.functionsServices.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
      return;
    }
  }


  showModalPdf(value) {
    if (value) {
      this.openModal = true;
      this.closeModalAction(value);
    }
  }

  onSwiper([swiper]) {
    // console.log(swiper);
  }
  onSlideChange() {
    // console.log('slide change');
  }

  thumbsSwiper: any;
  setThumbsSwiper(swiper) {
    this.thumbsSwiper = swiper;
  }

  getfilters(archivo) {
    // console.log(archivo);
    return this._sanitizer.bypassSecurityTrustStyle('brightness(' + archivo.brightness + '%)');
  }

  closeModalAction(value): void {
    setTimeout(() => {
      const documentModalShow = document.querySelector('#myModal2') as HTMLElement;
      if (documentModalShow.classList?.contains('dn')) {
        documentModalShow.classList.remove('dn')
        documentModalShow.classList.add('db')
      }
    }, 100);
  }

  closeYourDialog($event) {
    const documentModalShow = document.querySelector('#myModal2') as HTMLElement;
    documentModalShow.classList.remove('db')
    documentModalShow.classList.add('dn')
  }


  showModalRejectSubpoena(value) {
    if (value) {
      this.openModalRejeted = true;
      this.closeModalActionRejected(value);
    }
  }

  closeModalActionRejected(value): void {
    setTimeout(() => {
      const documentModalShow = document.querySelector('#myModal3') as HTMLElement;
      if (documentModalShow.classList?.contains('dn')) {
        documentModalShow.classList.remove('dn')
        documentModalShow.classList.remove('modal4-remove')
        documentModalShow.classList.add('db')
        documentModalShow.classList.add('modal4')
      }
    }, 100);
  }

  downloadMyFile() {
    const link = document.createElement('a');
    link.setAttribute('target', '_blank');
    link.setAttribute('href', this.pathPdf);
    link.setAttribute('download', this.fileNamePdf);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }


  eventFromModalReject(value: boolean) {
    console.log('==========>', value);
  }
}
