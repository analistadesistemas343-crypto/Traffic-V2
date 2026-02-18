import { Component, OnInit, inject, ViewChild, ViewContainerRef, OnDestroy, AfterViewInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl, FormGroupDirective, NgForm } from '@angular/forms';
import { FuntionsHelpers } from '../../../helpers/funtions';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { firstValueFrom, Subject, Subscription, of as observableOf, throwError, switchMap, catchError, take } from 'rxjs';
import { ErrorStateMatcher } from '@angular/material/core';
import { AdminConsultasService } from '../../../services/admin-consultas.service';
import { Store, select } from '@ngrx/store';
import { AppState } from '../../../../app.reducer';
import * as subpoenaInternActions from '../../../store/actions/subpoena.actions';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { startWith, map } from 'rxjs/operators';
import { crearInternal } from '../../../store/actions/internal.actions';
import { selectInteral } from '../../../store/selector/internal.selector';
import { AdminRadarsCameraService } from '../../../services/admin-radars-camera.service';
import { Iinternal } from '../../../interfaces/IInternal.interfaces';


declare const $: any;

class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

export interface PersonContract {
  objPersonaDto: {
    idtipodocumento: string;
    nroDocumentoPersona: number;
    idMunicipio: number;
    primerNombre: string;
    segudoNombre: string;
    primerApellido: string;
    segudoApellido: string;
    telefono: string;
    celular: string;
    email: string;
    edad: string;
    dirección: string;
    tipoPropiedad: string;
  };
  contratoServicioClienteDTO: {
    identificadorCliente: string;
    servicio: string;
    fechaConsumo: string;
    activo: boolean;
    cantidadConsumoActual: number;
    fechaInicioContrato: string;
    fechaFinContrato: string;
  };
}

@Component({
  selector: 'app-runt',
  templateUrl: './runt.component.html',
  styleUrls: ['./runt.component.css']
})
export class RuntComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatPaginator) paginator: MatPaginator;

  public fbuilt: any
  public form: FormGroup;
  public liveAnnouncements: any;
  public functionsServices: any;
  public creation: boolean = true;
  public validNameRoleRegister: boolean = false;
  public isLoadingResults: boolean = false;
  public isLoadingResults2: boolean = false;
  public isRateLimitReached: boolean = false;
  public isRateLimitReached2: boolean = false;
  public val = false;
  public validPlate = false;
  public validNumberId = false;
  // Regex
  public pattherPlateNumber = /^([a-zA-Z0-9]{3}\d{3}|[a-zA-Z]{3}\d{2}[a-zA-Z]|[a-zA-Z]{3}\d{2}|\d{3}[a-zA-Z]{3})$/;
  selected = 'O';
  public jsonData: any;

  // Roles
  crearAction: boolean = true;
  editarAction: boolean = true;
  verActions: boolean = true;

  // Redux
  private store = inject(Store<AppState>);
  private store2 = inject(Store);
  private $subpoenaIntern = this.store2.pipe(select(selectInteral));
  
  // Subcriptions
  subpoenaSubcription: Subscription;

 // table
 public dataSource = new MatTableDataSource<any>();
 public totalData: number;
 public displayedColumns: string[] = [];
 public subpoenaReportData: Iinternal[];
 public pageSizes: Array<number> = [10, 20, 50];

  public changeTable = false;

  private readonly fb = inject(FormBuilder);
  private readonly adminConsultasService = inject(AdminConsultasService);
  private readonly _liveAnnouncer = inject(LiveAnnouncer);
  private readonly adminRadarsCameraService = inject(AdminRadarsCameraService);

  public formDocumentType = [
    { id: 'O', name: 'Seleccionar' },
    { id: 'C', name: 'Cedula de Ciudadanía' },
    { id: 'CE', name: 'Cedula de Extrangeria' },
    { id: 'TI', name: 'Tarjeta de Identidad' },
    { id: 'N', name: 'NIT' },
    { id: 'P', name: 'Pasaporte' },
  ]

  adminRadarsCameraServiceSubcription: Subscription;


  constructor() { }


  ngOnInit(): void {
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer);
    this.form = this.fb.group({
      plate: ['', [Validators.pattern(this.pattherPlateNumber)]],
      documentNumber: [{value: '', disabled: true},[Validators.required]],
      documentType: ['', []],
    });
  }

  ngAfterViewInit(): void {
    // const d = {
    //   plate: 'KTU255'
    // }
    // this.loadDataSourceData(d);
  }

  ngOnDestroy(): void {
    this.subpoenaSubcription?.unsubscribe();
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

  selectOption(e) {
    if (e && e.value !== 'O') {
      this.form.get('documentNumber').enable();
    } else {
      this.form.get('documentNumber').disable();
      this.val = false;
    }
  }

  submitForm() {
    const table = document.querySelector('table') as HTMLElement;
    if (table) {
      table.remove()
    }

    const { documentNumber, plate ,...rest } = this.form.value;

    if (!plate && !documentNumber) {
      return
    }

    let form: any = {
      plate: plate?.toUpperCase(),
      ...rest
    };

    if( documentNumber ) {
      form.documentNumber = String(documentNumber)
    }

    this.loadDataSourceData({
      plate: form.plate
    })

      // let ctx = document.getElementById('chartContainer');
      let tableC = document.getElementById('tableContainer');
      // if (ctx.classList?.contains('dn') && tableC.classList?.contains('dn')) {
        if (tableC.classList?.contains('dn')) {
        // ctx.classList.remove('dn');
        // ctx.classList.add('db');
        tableC.classList.remove('dn');
        tableC.classList.add('db')
      }
      this.isLoadingResults2 = true;
      this.creation = false
      setTimeout(() => {
        // this.adminConsultasService.consultasRunt(form)
        // // .pipe(
        // //   catchError((error): any => {
        // //     return throwError(() => new Error(error));
        // //   })
        // // )
        // .subscribe((response) => {
        //   console.log(response);
        //   this.jsonData = response;
        //   $.json2table(response, 'Consulta').appendTo('#tablePrueba');
  
        //   $("table, table th, table td")
        //   .css({"border-color": "gray", "border": "1px solid"});

        //   let tableC = document.getElementById('tableContainer');
        //   if (tableC.classList?.contains('dn')) {
        //     // ctx.classList.remove('dn');
        //     // ctx.classList.add('db');
        //     tableC.classList.remove('dn');
        //     tableC.classList.add('db')
        //   }

        //   this.creation = true
        //   this.isLoadingResults2 = false;
        //   console.log("hola");
        // })
      }, 300);

  }

  cleanFilter() {
    this.form.reset();
    this.val = false;
    const table = document.querySelector('ngx-json-viewer') as HTMLElement;
    if (table) {
      this.jsonData = {};
    }
  }

  test: any

  loadDataSourceData(data?: any) {
    this.changeTable = true;
    this.isLoadingResults = false;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));

    try {
      this.subpoenaSubcription = this.paginator.page
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          this.getByPlate(data,this.paginator.pageSize, this.paginator.pageIndex + 1)
          return this.$subpoenaIntern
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
      .subscribe(subpoenaData => {
        this.subpoenaReportData = subpoenaData.data;
        // this.dataSource.data = this.subpoenaReportData
        this.dataSource = new MatTableDataSource(this.subpoenaReportData);
        // this.test = JSON.parse(this.dataSource);
        this.dataSource.sort = this.sort;

      });
    } catch (error) {
      
    }
    // TODO: Realizar este unsubscribe en todos los demas dservices

      this.isLoadingResults = true;
  }

  getByPlate(body:any, limit?: any, offset?: any) {
    this.store2.dispatch(crearInternal({
      body,
      limit,
      offset
    }));
  }
}
