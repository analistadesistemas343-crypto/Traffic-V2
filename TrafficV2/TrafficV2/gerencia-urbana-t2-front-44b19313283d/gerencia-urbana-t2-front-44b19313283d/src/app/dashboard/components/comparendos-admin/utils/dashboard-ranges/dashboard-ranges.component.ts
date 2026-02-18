import { Component, OnInit, inject, ViewChild, AfterViewInit, OnDestroy, ViewChildren, QueryList } from '@angular/core';


import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Subject, Subscription, of as observableOf, take } from 'rxjs';
import { startWith, switchMap, catchError, map, takeLast } from 'rxjs/operators';
import * as _ from 'lodash';


import { Store } from '@ngrx/store';
import { AppStateWithModal, AppStateWithForms } from '../../../../store/reducers/index';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Rango } from '../../../../interfaces/IRanges';
import { FormBuilder, FormGroup, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';


import * as formActions from '../../../../store/actions/forms.actions';
import { FuntionsHelpers } from '../../../../helpers/funtions';



@Component({
  selector: 'app-dashboard-ranges',
  templateUrl: './dashboard-ranges.component.html',
  styleUrls: ['./dashboard-ranges.component.css']
})
export class DashboardRangesComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatSort) sort: MatSort = new MatSort();
  @ViewChild(MatSort) sort2: MatSort = new MatSort();
  @ViewChild('paginator') paginator: MatPaginator;
  @ViewChild('paginator2') paginator2: MatPaginator;

  // @ViewChildren(MatPaginator) paginator = new QueryList<MatPaginator>();
  // @ViewChildren(MatSort) sort = new QueryList<MatSort>();

  public form: FormGroup;
  public form2: FormGroup;
  fBuilt: any
  fBuilt2: any
  creation: boolean = false;
  public val = true;
  public functionsServices: any;
  public checkedToggleIsAgent: boolean = false;


  // config data source dashBoards ranges
  public dataSourceRanges = new MatTableDataSource<Rango>();
  public displayedColumnsRanges: string[] = [];
  public rangesData: Rango[];
  public isRateLimitReachedRanges: boolean = false;
  public pageSizesRanges: Array<number> = [10, 20, 50];
  public resultsRangesLength: number = 0;
  public totalDataRanges: number;


  // config data source dashBoards Excluded ranges
  public dataSourceRangesExcludes = new MatTableDataSource<any>();
  public displayedColumnsRangesExcludes: string[] = [];
  public rangesExcludesData: Rango[];
  public isRateLimitReachedExcludes: boolean = false;
  public pageSizesExcludes: Array<number> = [5, 10, 15];
  public resultsExcludesLength: number = 0;
  public totalDataExcludes: number;


  // Regex
  private onlyNumberRegex = /^[0-9]*$/;

  // tables data 1
  idRange: string;
  initialRange: string;
  endRange: string;
  city: string;
  usedRagesTotal: string;
  notusedRagesTotal: string;
  excludedRanges: string;
  totalRanges: string;
  

  // Services general
  private  modalStore = inject(Store<AppStateWithModal>);
  private formStore = inject(Store<AppStateWithForms>);
  private readonly fb = inject(FormBuilder);
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);

  modalSubcription: Subscription;

  constructor() { }


  ngOnInit(): void {
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer);
    this.fBuilt = {
      initial_range: [''],
      end_range: ['']
    }
    this.fBuilt2 = {
      blocked: [false]
    }
    this.form = this.fb.group(this.fBuilt)
    this.form2 = this.fb.group(this.fBuilt2)
  }

  ngAfterViewInit(): void {
    this.modalSubcription = this.modalStore.select('modal')
    .subscribe((data) => {
      if (data.valuesToEdit) {
        this.idRange = data.valuesToEdit.Id;
        this.initialRange = data.valuesToEdit.Rango_Inicial;
        this.endRange = data.valuesToEdit.Rango_Final;
        this.city = data.valuesToEdit.city;
        this.usedRagesTotal = data.valuesToEdit.used;
        this.notusedRagesTotal = data.valuesToEdit.notUsed;
        this.excludedRanges = data.valuesToEdit.excludedRange;
        this.totalRanges = data.valuesToEdit.numberTotal;
        this.displayedColumnsRanges = data.valuesToEdit.headerDashboard
        this.dataSourceRanges =  new MatTableDataSource(_.orderBy(data.valuesToEdit.rangos, ['id'], ['asc']));
        this.totalDataRanges = data.valuesToEdit.numberTotal;
        this.fBuilt = {
          initial_range: [data.valuesToEdit.Rango_Inicial, [, Validators.pattern(this.onlyNumberRegex)]],
          end_range: [data.valuesToEdit.Rango_Final, [Validators.pattern(this.onlyNumberRegex)]]
        }
        this.fBuilt2 = {
          blocked: [data.valuesToEdit.status]
        };


        this.displayedColumnsRangesExcludes = data.valuesToEdit.headerDashboard2;
        this.dataSourceRangesExcludes = new MatTableDataSource(data.valuesToEdit.excludeRanges);
        this.totalDataExcludes = data.valuesToEdit.excludedRange


      }
    });

    this.loadDataSourceData();

  }

  ngOnDestroy(): void {
    this.modalSubcription.unsubscribe();
  }


  loadDataSourceData() {
    this.dataSourceRanges.paginator = this.paginator;
    this.dataSourceRanges.sort = this.sort;
    this.dataSourceRangesExcludes.paginator = this.paginator2;
    this.dataSourceRangesExcludes.sort = this.sort2;


    this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));
    this.sort2.sortChange.subscribe(() => (this.paginator2.pageIndex = 0));



    this.form = this.fb.group(this.fBuilt);
    this.form2 = this.fb.group(this.fBuilt2)
  }

  async roleSubmitForm(action: string = 'edit-range') {

    const data = {
      id: this.idRange,
      ...this.form.value,
      actions: action
    }

    if ( BigInt(data.initial_range) < BigInt(this.initialRange) ) {
      this.functionsServices.showNotification('top', 'right', 4, 'El rango inicial no puede ser menor al que ya se tiene');
      throw Error("");

    }
    if ( BigInt(data.end_range) > BigInt(this.endRange) ) {
      this.functionsServices.showNotification('top', 'right', 4, 'El rango final no puede ser mayor al que ya se tiene');
      throw Error("");
    }


    try {
      if (data.initial_range.length <= 0 || data.end_range.length <= 0) {
        throw Error("");
      }

      this.formStore.dispatch(formActions.sendInformationForms({
        action,
        data,
      }));
  
    } catch (error) {
      this.creation = false;
      this.functionsServices.showNotification('top', 'right', 4, 'Valida nuevamente los campos ingresados');
    }
  }

  clickCancel() {
    this.form.reset();
  }

  doAction($event) {
    const action = 'edit';
    this.checkedToggleIsAgent = $event.target.checked;
    this.fBuilt2 = {
      blocked: [this.checkedToggleIsAgent]
    }
    this.form2 = this.fb.group(this.fBuilt2)

    const data = {
      id: this.idRange,
      ...this.form2.value
    }

    this.formStore.dispatch(formActions.sendInformationForms({
      action,
      data,
    }));
  }
}
