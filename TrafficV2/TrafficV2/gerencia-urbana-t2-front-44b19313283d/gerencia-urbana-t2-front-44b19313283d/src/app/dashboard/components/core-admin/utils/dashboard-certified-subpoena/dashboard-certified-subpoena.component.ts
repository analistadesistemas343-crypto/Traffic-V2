import { Component, OnInit, inject, ViewChild, AfterViewInit, OnDestroy, ViewChildren, QueryList, ViewContainerRef } from '@angular/core';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import * as _ from 'lodash';
import { Subscription, timer, Subject, of as observableOf  } from 'rxjs';

import { map, share, catchError } from 'rxjs/operators';
import { FuntionsHelpers } from '../../../../helpers/funtions';
import { DomSanitizer } from '@angular/platform-browser';

import { Store } from '@ngrx/store';
import * as modalActions from '../../../../store/actions/modal.actions';
import * as formActions from '../../../../store/actions/forms.actions';
import { AppStateWithModal, AppStateWithForms } from '../../../../store/reducers/index';

import SwiperCore, { Navigation, Pagination, Scrollbar, A11y, EffectFade, EffectCube, Virtual, Zoom, Autoplay, Thumbs, Controller, EffectCoverflow } from 'swiper';
import { ModalService } from '../../../../services/modal.service';
import { AppState } from '../../../../../app.reducer';

import { AdminCoreService } from '../../../../services/admin-core.service';
import { Router } from '@angular/router';


SwiperCore.use([  Navigation,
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
  selector: 'app-dashboard-certified-subpoena',
  templateUrl: './dashboard-certified-subpoena.component.html',
  styleUrls: ['./dashboard-certified-subpoena.component.css'],
  providers: [ModalService]
})
export class DashboardCertifiedSubpoenaComponent implements OnInit, AfterViewInit, OnDestroy {

  public $closeModal = new Subject<boolean>();

  public rxTime = new Date();
  public intervalId: any;
  public functionsServices: any;

  public idSubpoena: string;
  public plate: string;
  public state: string;
  public files: string[] | any;
  public creationInfractionsDate: string;
  public idInfraction: string;
  public infractionDescription: string;
  public pathPdf: any;
  public fileNamePdf: any;
  public infractionInfo: any;
  public ocupied: boolean;
  public baseSubpoena: number;
  public secretarieId: number;
  public creation: boolean = false;
  public textModal = 'Cambiado de estado tu comparendo';
  public rangeNumber: any;
  public rangeIdDb: any;

  
    // Services general
  private  modalStore = inject(Store<AppStateWithModal>);
  private formStore = inject(Store<AppStateWithForms>);
  // private readonly fb = inject(FormBuilder);
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);
  private readonly adminCoreService = inject(AdminCoreService);
  private readonly router = inject(Router);


  modalSubcription: Subscription;
  subscriptionTimer: Subscription;
  serviceAdminCoreSubcription: Subscription;
  closeModale = false;
  openModal = false;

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

  ngOnInit(): void {
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer);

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
      const evidencias = data.valuesToEdit.files.filter(evidencia => evidencia.path.trim().split('/')[5].split('.')[1] !== 'pdf');
      const pdfPath = data.valuesToEdit.files.filter(evidencia => evidencia.path.trim().split('/')[5].split('.')[1] === 'pdf');
      // this.fileNamePdf = pdfPath[0].path.split('/')[5];
      // console.log("🚀 ~ file: dashboard-certified-subpoena.component.ts:124 ~ DashboardCertifiedSubpoenaComponent ~ .subscribe ~ this.fileNamePdf:", this.fileNamePdf)
      this.pathPdf = pdfPath[0].path;
      if (data.valuesToEdit) {
        this.rangeIdDb = data.valuesToEdit.rango_id;
        this.rangeNumber = data.valuesToEdit.Rango;
        this.secretarieId = data.valuesToEdit.secretaria_id;
        this.baseSubpoena = data.valuesToEdit.base_subpoena;
        this.idSubpoena = data.valuesToEdit.Id;
        this.plate = data.valuesToEdit.Placa;
        this.state = data.valuesToEdit.Estado;
        this.files = data.valuesToEdit.files;
        this.creationInfractionsDate = data.valuesToEdit.hora_fecha_infraccion;
        this.idInfraction = data.valuesToEdit.Infraccion;
        this.infractionDescription = data.valuesToEdit.infractionDescription;
        this.infractionInfo = data.valuesToEdit.infractionsInfo;
      }
    });
  }

  ngOnDestroy(): void {
    this.modalSubcription.unsubscribe();
    clearInterval(this.intervalId);
    if (this.subscriptionTimer) {
      this.subscriptionTimer.unsubscribe();
    }
  }

  submitEnviarADescertificar() {
    this.creation = true;
    const data =     {
      "numberPlate": this.plate,
      "files": JSON.stringify(this.files),
      "rangeNumber": this.rangeNumber,
      "rangeIdDb": this.rangeIdDb,
      "infractionsCode": this.idInfraction,
      "infractionDescription": this.infractionDescription
    }
        return new Promise<any>((resolve, reject) => {
      this.adminCoreService.updateDesertifiedSubpoena(this.idSubpoena, data)
      .pipe(
        catchError((error): any => {
          this.functionsServices.showNotification('top', 'right', 4, `Ohh!, ha ocurrido un error inesperado - Verifica la información registrada`);
          this.creation = false;
          observableOf(error);
        })
      )
      .subscribe((response: any) => {
        if (response === null) {
          this.functionsServices.showNotification('top', 'right', 2, 'Comparendo Descertificado con exito.');
          this.creation = false;
          this.formStore.dispatch(formActions.sendInformationForms({
            action: 'decertify',
            data: 'decertify',
          }));
          this.$closeModal.next(true);
        } else {
          this.functionsServices.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
          this.$closeModal.next(true);
          this.creation = false;
        }
        resolve( response );
      });
    })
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
    return this._sanitizer.bypassSecurityTrustStyle('brightness(' + archivo.brightness + '%)');
  }

  closeYourDialog($event) {
    const documentModalShow = document.querySelector('#myModal2') as HTMLElement;
    documentModalShow.classList.remove('db')
    documentModalShow.classList.add('dn')
  }

  closeModalAction(value):void {
    setTimeout(() => {
      const documentModalShow = document.querySelector('#myModal2') as HTMLElement;
      if (documentModalShow.classList?.contains('dn')) {
        documentModalShow.classList?.remove('dn')
        documentModalShow.classList?.add('db')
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
}
