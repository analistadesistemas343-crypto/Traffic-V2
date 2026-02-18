import { Component, OnInit, inject, ViewChild, ViewContainerRef, OnDestroy, AfterViewInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl, FormGroupDirective, NgForm } from '@angular/forms';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { ErrorStateMatcher } from '@angular/material/core';
import { FuntionsHelpers } from '../../../helpers/funtions';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { firstValueFrom, Subject, Subscription, of as observableOf, throwError, switchMap, catchError, take } from 'rxjs';
import * as _ from 'lodash';
import moment from 'moment-timezone';
import { MatDatepicker } from '@angular/material/datepicker';
import { SelectionModel } from '@angular/cdk/collections';

import { AppState } from '../../../../app.reducer';
import { Store, select } from '@ngrx/store';

import { startWith, map} from 'rxjs/operators';
import { ISubpoenaReport } from '../../../interfaces/ISubpoenaReport.interface';
import { UploadService } from '../../../services/upload.service';
import { AdminReportsService } from '../../../services/admin-reports.service';
import { selectInteral } from '../../../store/selector/internal.selector';
import { Iinternal } from '../../../interfaces/IInternal.interfaces';
import { crearInternal } from '../../../store/actions/internal.actions';
import { AdminConsultasService } from '../../../services/admin-consultas.service';

declare const $: any;


class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}


@Component({
  selector: 'app-internas',
  templateUrl: './internas.component.html',
  styleUrls: ['./internas.component.css']
})
export class InternasComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: true }) modalHost!: ViewContainerRef;
  @ViewChild('rangePicker') rangePicker: MatDatepicker<Date>;

  // form variables
  public selection = new SelectionModel<ISubpoenaReport>(true, []);
  public isLoadingResults: boolean = true;
  public isLoadingResults2: boolean = false;
  public isRateLimitReached: boolean = false;
  public isRateLimitReached2: boolean = false;
  public validNameRoleRegister: boolean = false;
  public matcher = new MyErrorStateMatcher();
  public fbuilt: any
  public form: FormGroup;
  public creation: boolean = true;
  public cameraToForm: any;
  public infractionsToForm: any;
  public val: boolean = false;
  public files: File[] = [];
  public liveAnnouncements: any;
  public functionsServices: any;
  public chart: any;
  public showTablesReport: boolean = false;
  public dowloadZip = false;
  public consultaRunt = false;
  public disableCleanFilter = false;

  // table variables
  public dataSource = new MatTableDataSource<any>();
  public displayedColumns: string[] = [];
  public component: string = 'subpoena_edit';
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public subpoenaReportData: Iinternal[];
  public $closeModal = new Subject<boolean>();
  public secretariesToWhiteListForm: any;
  public charge: any = false;
  public range = new FormGroup({
    start: new FormControl<Date | null>(null),
    end: new FormControl<Date | null>(null),
  });
  publicBody: {};
  selected = 'O';
  public jsonData: any;


  // Regex
  public pattherPlateNumber = /^([a-zA-Z]{3}\d{3}|[a-zA-Z]{3}\d{2}[a-zA-Z]|[a-zA-Z]{3}\d{2}|\d{3}[a-zA-Z]{3})$/;


  // Roles
  crearAction: boolean = true;
  editarAction: boolean = true;
  verActions: boolean = true;


  private readonly fb = inject(FormBuilder)
  private readonly adminReportsService = inject(AdminReportsService);
  private readonly _liveAnnouncer = inject(LiveAnnouncer);
  private readonly uploadService = inject(UploadService);
  private readonly adminConsultasService = inject(AdminConsultasService);


  private store = inject(Store<AppState>);
  private store2 = inject(Store);
  // private $subpoenaReport = this.store2.pipe(select(selectReportSubpoena));
  private $subpoenaReport = this.store2.pipe(select(selectInteral));


  // Subcriptions
  subpoenaSubcription: Subscription;
  formSubcription: Subscription;
  serviceAdminCoreSubcription: Subscription;
  adminParameterInfractionsServiceSubcription: Subscription;
  adminRadarsCameraServiceSubcription: Subscription;

  public formDocumentType = [
    { id: 'O', name: 'Seleccionar' },
    { id: 'C', name: 'Cedula de Ciudadanía' },
    { id: 'CE', name: 'Cedula de Extrangeria' },
    { id: 'TI', name: 'Tarjeta de Identidad' },
    { id: 'N', name: 'NIT' },
    { id: 'P', name: 'Pasaporte' },
  ]

  constructor() { }


  ngOnInit(): void {
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer);
    this.form = this.fb.group({
      plate: ['', [Validators.min(1), Validators.pattern(this.pattherPlateNumber),]],
      documentNumber: [{value: '', disabled: true},[]],
      documentType: ['', []],
      consultaRunt: ['']
    });
  }

  ngAfterViewInit(): void {
  }

  ngOnDestroy(): void {
    this.adminRadarsCameraServiceSubcription?.unsubscribe();
    this.adminParameterInfractionsServiceSubcription?.unsubscribe();
    this.serviceAdminCoreSubcription?.unsubscribe();
  }

  loadDataSourceData(data?: any) {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));

    this.serviceAdminCoreSubcription = this.paginator.page
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          this.getAllSubpoenasReports(data, this.paginator.pageSize, this.paginator.pageIndex + 1)
          return this.$subpoenaReport
            .pipe(catchError(() => observableOf(null)))

        }),
        map((reponse) => {
          this.isLoadingResults = false;
          this.isRateLimitReached = reponse === null;
          if (reponse == null) return [];
          this.totalData = reponse.internal.count;
          this.displayedColumns = reponse.internal.headers;
          return reponse.internal;
        }),
      )
      .subscribe((subpoenaData: any) => {
        this.subpoenaReportData = subpoenaData.data;
        if (this.subpoenaReportData.length <= 0) {
          if (!this.form.value.consultaRunt) {
            this.disableCleanFilter = true;
            return;
          }
        }
        this.dataSource = new MatTableDataSource(this.subpoenaReportData);
        this.dataSource.sort = this.sort;
        this.disableCleanFilter = false;
      });
  }

  submitForm() {
    let formToRequest: any = {};
    const table = document.querySelector('#container') as HTMLElement;
    if (table) {
      table.remove();
    }


    this.isLoadingResults = true;
    this.serviceAdminCoreSubcription?.unsubscribe();

    const { documentNumber, plate ,consultaRunt, ...rest } = this.form.value;
    const tranformDocumentNumberToString = String(documentNumber || '');

    if (!plate && !documentNumber) {
      return
    }
    
    let form: any = {
      plate: plate?.toUpperCase(),
      documentNumber: tranformDocumentNumberToString,
      ...rest
    };


    if (!plate && documentNumber) {
      formToRequest = {
        documentNumber :tranformDocumentNumberToString
      }
    } else if ( plate && !documentNumber) {
      formToRequest = {
        plate: plate.toUpperCase()
      }
    } else {
      formToRequest = {
        plate: plate.toUpperCase(),
        documentNumber: tranformDocumentNumberToString
      }
    }

    this.loadDataSourceData(formToRequest);

    let tableC = document.getElementById('tableContainer');
    if (tableC.classList?.contains('dn')) {
      tableC.classList.remove('dn');
      tableC.classList.add('db')
    }

    this.consultaRunt = this.form.value.consultaRunt;

    if (this.form.value.consultaRunt) {
      this.isLoadingResults2 = true;
      this.val = false;
      this.adminConsultasService.consultasRunt(form)
      .pipe(
        catchError((error): any => {
          this.creation = true
          this.disableCleanFilter = false;
          this.val = true;
          this.isLoadingResults2 = false;
          return throwError(() => new Error(error));
        })
      )
      .subscribe((response) => {
        const htmlJSon = `<div id="container"><div id="tablePrueba" class="tablaprueba"></div></div>`;
        const tabl2 = document.querySelector('.example-table-container2') as HTMLElement;
        
        
        if (tabl2) {
          tabl2.innerHTML = htmlJSon;
        }

        this.jsonData = response;

        $.json2table(response, 'Consulta').appendTo('#tablePrueba');

        $("table, table th, table td")
        .css({"border-color": "gray", "border": "1px solid"});

        let tableC2 = document.getElementById('tableContainer2');
        if (tableC2.classList?.contains('dn')) {
          tableC2.classList.remove('dn');
          tableC2.classList.add('db')

          tableC.style.border = 'none';
          tableC.style.borderColor = 'none';
        }

        this.creation = true
        this.disableCleanFilter = false;
        this.val = true;
        this.isLoadingResults2 = false;

      })
    }

    this.creation = true;
    this.isLoadingResults = true;
  }


  selectOption(e) {
    if (e && e.value !== 'O') {
      this.form.get('documentNumber').enable();
    } else {
      this.form.get('documentNumber').disable();
      this.val = false;
    }
  }

  getAllSubpoenasReports(data: any, limit?: any, offset?: any) {
    this.store2.dispatch(crearInternal({ body: data, limit, offset }));
  }

  roleNameValidationRegister(e) {
    if (this.form.valid) {
      this.val = true;
      this.form.invalid;
    } else {
      this.val = true;
    }
    if (e !== null) {
      if (e.length > 2) {
        this.validNameRoleRegister = true;
      } else {
        this.validNameRoleRegister = false;
      }
    }
  }


  cleanFilter() {
    let tableC = document.getElementById('tableContainer');
    let tableC2 = document.getElementById('tableContainer2');
    if (this.form.value.consultaRunt) {
      if (tableC?.classList?.contains('db') && tableC2?.classList?.contains('db')) {
        tableC.classList.remove('db');
        tableC.classList.add('dn');
        tableC2.classList.remove('db');
        tableC2.classList.add('dn')
      }
    } else {
      if (tableC?.classList?.contains('db')) {
        tableC.classList.remove('db');
        tableC.classList.add('dn');
      }
    }
    this.form.reset();
    this.disableCleanFilter = true;
    this.val = false;

  }
}
