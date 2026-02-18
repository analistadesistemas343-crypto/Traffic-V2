import { Component, OnInit, inject, ViewChild, ViewContainerRef, OnDestroy, AfterViewInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl, FormGroupDirective, NgForm } from '@angular/forms';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { AdminRadarsCameraService } from '../../../services/admin-radars-camera.service';
import { AdminParameterInfractionsService } from '../../../services/admin-parameter-infractions.service';
import { ErrorStateMatcher } from '@angular/material/core';
import { FuntionsHelpers } from '../../../helpers/funtions';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { firstValueFrom, Subject, Subscription, of as observableOf, throwError, switchMap, catchError, take } from 'rxjs';
import * as _ from 'lodash';
import moment from 'moment-timezone';
import { MatDatepicker } from '@angular/material/datepicker';
import { SelectionModel } from '@angular/cdk/collections';
import { saveAs } from "file-saver";
import * as XLSX from 'xlsx';
import JSZip from "jszip";
import * as JSZipUtils from "../../../../../assets/jszip-utils.js";

import { AppState } from '../../../../app.reducer';
import { Store, select } from '@ngrx/store';
import * as reportSubpoenaActions from '../../../store/actions/reports.actions';

import { crearReportsSubpoenas } from '../../../store/actions/reports.actions';
import { selectReportSubpoena } from '../../../store/selector/reports.selectos';
import { startWith, map, debounceTime, mergeMap, takeLast } from 'rxjs/operators';
import { ISubpoenaReport } from '../../../interfaces/ISubpoenaReport.interface';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { UploadService } from '../../../services/upload.service';
import Chart from 'chart.js/auto';
import { AdminReportsService } from '../../../services/admin-reports.service';


class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}


@Component({
  selector: 'app-report-subpoena',
  templateUrl: './report-subpoena.component.html',
  styleUrls: ['./report-subpoena.component.css']
})
export class ReportSubpoenaComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('modal', { read: ViewContainerRef, static: true }) modalHost!: ViewContainerRef;
  @ViewChild('rangePicker') rangePicker: MatDatepicker<Date>;

  // form variables
  public selection = new SelectionModel<ISubpoenaReport>(true, []);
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
  public chart: any;
  public showTablesReport: boolean = false;
  public dowloadZip = false;

  // table variables
  public dataSource = new MatTableDataSource<any>();
  public displayedColumns: string[] = [];
  public component: string = 'subpoena_edit';
  public pageSizes: Array<number> = [10, 20, 50];
  public resultsLength: number = 0;
  public totalData: number;
  public subpoenaReportData: ISubpoenaReport[];
  public $closeModal = new Subject<boolean>();
  public secretariesToWhiteListForm: any;
  public charge: any = false;
  public range = new FormGroup({
    start: new FormControl<Date | null>(null),
    end: new FormControl<Date | null>(null),
  });
  publicBody: {};

  // Regex
  public pattherPlateNumber = /^([a-zA-Z]{3}\d{3}|[a-zA-Z]{3}\d{2}[a-zA-Z]|[a-zA-Z]{3}\d{2}|\d{3}[a-zA-Z]{3})$/;


  // Roles
  crearAction: boolean = true;
  editarAction: boolean = true;
  verActions: boolean = true;


  private readonly fb = inject(FormBuilder)
  private readonly adminRadarsCameraService = inject(AdminRadarsCameraService);
  private readonly adminParameterInfractionsService = inject(AdminParameterInfractionsService);
  private readonly adminReportsService = inject(AdminReportsService);
  private readonly _liveAnnouncer = inject(LiveAnnouncer);
  private readonly uploadService = inject(UploadService);


  private store = inject(Store<AppState>);
  private store2 = inject(Store);
  private $subpoenaReport = this.store2.pipe(select(selectReportSubpoena));

  private isSelectedAll: any;
  public loaderSelect1 = true;
  public loaderSelect2 = true;
  public loaderFile1 = false;
  public loaderFile2 = false;

  // Subcriptions
  subpoenaSubcription: Subscription;
  formSubcription: Subscription;
  serviceAdminCoreSubcription: Subscription;
  adminParameterInfractionsServiceSubcription: Subscription;
  adminRadarsCameraServiceSubcription: Subscription;

  public ranges_forms = [
    { id: 1, name: 'Creado' },
    { id: 2, name: 'Por Certificar' },
    { id: 3, name: 'Certificado' },
    { id: 4, name: 'Rechazado' },
    { id: 5, name: 'Enviado a moviliza' },
  ]
  constructor() { }


  ngOnInit(): void {
    localStorage.removeItem('report');
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer);

    this.adminRadarsCameraServiceSubcription = this.adminRadarsCameraService.getCamerasUserForm().subscribe((camera: any) => {
      this.cameraToForm = camera;
      this.loaderSelect1 = false;
    });

    this.adminParameterInfractionsServiceSubcription = this.adminParameterInfractionsService.getInfractionsUserForm().subscribe((infractions) => {
      this.infractionsToForm = infractions;
      this.loaderSelect2 = false;
    });

    this.form = this.fb.group({
      plate: ['', [Validators.min(1), Validators.pattern(this.pattherPlateNumber),]],
      camera_id: ['', []],
      infraction_id: ['', []],
      initialDate: ['', []],
      endDate: ['', []],
      range_id: ['', []],
      state: ['', []],
    });
  }

  ngAfterViewInit(): void {
    localStorage.removeItem('report');
  }

  ngOnDestroy(): void {
    this.adminRadarsCameraServiceSubcription?.unsubscribe();
    this.adminParameterInfractionsServiceSubcription?.unsubscribe();
    this.serviceAdminCoreSubcription?.unsubscribe();
  }

  loadDataSourceData(data?: any) {
    data = JSON.parse(localStorage.getItem('report'))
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
        map((subpoena) => {
          const { reportSubpoena, body, limit, offset } = subpoena;
          this.publicBody = body;
          this.isLoadingResults = false;
          this.isRateLimitReached = subpoena === null;
          if (subpoena == null) return [];
          this.totalData = reportSubpoena.count;
          this.displayedColumns = reportSubpoena.headers;
          this.creation = false;
          return { data: reportSubpoena.data, report: reportSubpoena.report };
        }),
      )
      .subscribe((subpoenaData: any) => {
        this.subpoenaReportData = subpoenaData.data;
        this.dataSource = new MatTableDataSource(this.subpoenaReportData);
        this.dataSource.sort = this.sort;
      });
  }

  submitForm() {
    this.isLoadingResults = true;
    localStorage.removeItem('report');
    this.serviceAdminCoreSubcription?.unsubscribe();
    const { endDate, initialDate, ...rest } = this.form.value;
    const data = {
      initialDate: initialDate ? moment(initialDate).tz('America/Bogota').format('YYYY-MM-DD') : "",
      endDate: endDate ? moment(endDate).tz('America/Bogota').format('YYYY-MM-DD') : "",
      ...rest
    }
    localStorage.setItem('report', JSON.stringify(data));
    this.loadDataSourceData(data)
    this.creation = true;
    setTimeout(() => {

      this.adminReportsService.reportSubpoenasChart(data)
        .subscribe(response => {

          let ctx = document.getElementById('chartContainer');
          let tableC = document.getElementById('tableContainer');
          if (ctx.classList?.contains('dn') && tableC.classList?.contains('dn')) {
            ctx.classList.remove('dn');
            ctx.classList.add('db');
            tableC.classList.remove('dn');
            tableC.classList.add('db')
          }

          if (this.chart) {
            this.chart.destroy();
          }
          this.chartFilterData(response[0], response[1], response[2], response[3])
        });
    }, 300);
    this.isLoadingResults = true;
  }

  chartFilterData(header: string[], bodyData: any, backgrounColor, borderColor) {
    const data = {
      labels: header,
      datasets: [{
        label: 'Reporte De comparendos',
        data: bodyData,
        backgroundColor: backgrounColor,
        borderColor: borderColor,
        borderWidth: 1
      }]
    };
    const config: any = {
      type: 'bar',
      data: data,
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true
          }
        }
      },
    }
    this.chart = new Chart("MyChart", config);
  }

  openDatepicker() {
    this.rangePicker.open();
  }

  closeDatepicker() {
    this.rangePicker.close();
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

  cleanFilter() {
    localStorage.removeItem('report');
    this.form.reset();
  }

  eventClose() {
    const event = document.querySelector('.mat-datepicker-0-backdrop ') as HTMLElement;
    const eventClose = document.querySelector('mat-datepicker-content') as HTMLElement;
    const eventClose2 = document.querySelector('.cdk-overlay-backdrop') as HTMLElement;
 
    if (eventClose2) {
      eventClose2.style.display = 'none';
    }

    if (event || eventClose) {
      eventClose?.remove();
      event?.remove();
    }
  }

  getAllSubpoenasReports(data: any, limit?: any, offset?: any) {
    this.store2.dispatch(crearReportsSubpoenas({ body: data, limit, offset }));
  }


  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    if (numSelected === numRows) {
      this.isSelectedAll = true;
    }
    return numSelected === numRows;
  }

  toggleAllRows() {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }

    this.selection.select(...this.dataSource.data);
  }

  checkboxLabel(row?: any): string {
    if (!row) {
      return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.Id + 1}`;
  }

  validSelection() {
    if (this.selection.selected.length > 0) {
      if (this.isAllSelected()) {
        this.loaderFile1 = true;
        const data = JSON.parse(localStorage.getItem('report'))
        this.adminReportsService.getReportCsv(data, 0 ,0).subscribe(response => {
          // response.data = response.data.map(({settingsubpoena, ...rest}) => {
          //   return {...rest}
          // })
          //     // Step 1: Create a worksheet
          // const worksheet = XLSX.utils.json_to_sheet(response.data);

          // // Step 2: Create a workbook and add the worksheet
          // const workbook = XLSX.utils.book_new();
          // XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

          // // Step 3: Generate a binary Excel file
          // const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

          // // Step 4: Save the file using FileSaver
          // const file = new Blob([excelBuffer], { type: 'application/octet-stream' });
          // const link = document.createElement('a');
          // link.href = window.URL.createObjectURL(file);
          // link.download = 'excel-file.xlsx';
          // link.click();
          const url = window.URL.createObjectURL(response);
          const a = document.createElement('a');
          a.href = url;
          a.download = `reporte_${new Date().toISOString().split('T')[0]}.csv`;
          a.click();
          window.URL.revokeObjectURL(url);
          this.selection.clear()
          this.loaderFile1 = false;
        })
      } else {
        this.loaderFile1 = true;
        this.uploadService.getBufferExcel(this.selection.selected)
        .subscribe((reponse: any) => {
          const blob = new Blob([reponse], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const link = document.createElement('a');
          link.href = window.URL.createObjectURL(blob);
          link.download =`reporte_${new Date().toISOString().split('T')[0]}.xlsx`;
          link.click();
          this.loaderFile1 = false;
        })
      }
    }
  }

  dowloadEvidences(flat: number) {
    if (this.selection.selected.length > 0) {
      const files = this.selection.selected.map((file: any) => file.settingsubpoena.files);
      let count = 0;
      const zip = new JSZip();

      const filter = {
        1: files.map(fileFi => fileFi.filter(d => !Object.prototype.hasOwnProperty.call(d, 'extension'))),
        2: files.map(fileFi => fileFi.filter(d => !Object.prototype.hasOwnProperty.call(d, 'file_type'))),
      }

      _.flattenDeep(filter[flat]).forEach((element: any) => {
        const filename = element.path.split('/')[element.path.split('/').length - 1]

        JSZipUtils.getBinaryContent(element.path, (err, data) => {
          this.loaderFile2 = true;

          if (err) {
            this.functionsServices.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
          }

          zip.file(filename, data, { binary: true })

          count++;

          if (count === _.flattenDeep(filter[flat]).length) {
            zip.generateAsync({ type: 'blob' }).then((content) => {
              const objectUrl: string = URL.createObjectURL(content);
              const link: any = document.createElement('a');

              link.download = 'plates.zip'
              link.href = objectUrl
              link.click()
              this.loaderFile2 = false;
            })
          }
        })
      });
    }

  }
}
