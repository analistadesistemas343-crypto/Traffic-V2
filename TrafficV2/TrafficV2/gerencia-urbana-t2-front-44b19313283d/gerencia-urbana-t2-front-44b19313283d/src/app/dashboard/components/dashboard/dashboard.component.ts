import { Component, OnInit, AfterViewInit, inject, ChangeDetectorRef, OnDestroy } from '@angular/core';
// import { TableData } from '../md/md-table/md-table.component';
// import { LegendItem, ChartType } from '../md/md-chart/md-chart.component';

import * as Chartist from 'chartist';
import { TableData } from '../../../md/md-table/md-table.component';
import { DashboardService } from '../../services/dashboard.service';
import { Idle, DEFAULT_INTERRUPTSOURCES } from '@ng-idle/core';
import { Keepalive } from '@ng-idle/keepalive';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { AppState } from '../../../app.reducer';
import * as _ from 'lodash';


declare const $: any;

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {

  idleState = "NOT_STARTED";
  countdown?: number = null;
  lastPing?: Date = null;

  // Ngrx 
  private readonly store = inject(Store<AppState>);


  roleSubcription: Subscription;

  // Roles
  crearAction: boolean = false;
  editarAction: boolean = false;
  showDashboard: boolean = false;

  private readonly dashBoardService = inject(DashboardService);

  // constructor(private navbarTitleService: NavbarTitleService, private notificationService: NotificationService) { }
  public tableData: TableData;
  public tableData2: TableData;
  public cargando: boolean = false;
  startAnimationForLineChart(chart: any) {
    let seq: any, delays: any, durations: any;
    seq = 0;
    delays = 80;
    durations = 500;
    chart.on('draw', function (data: any) {

      if (data.type === 'line' || data.type === 'area') {
        data.element.animate({
          d: {
            begin: 600,
            dur: 700,
            from: data.path.clone().scale(1, 0).translate(0, data.chartRect.height()).stringify(),
            to: data.path.clone().stringify(),
            easing: Chartist.Svg.Easing.easeOutQuint
          }
        });
      } else if (data.type === 'point') {
        seq++;
        data.element.animate({
          opacity: {
            begin: seq * delays,
            dur: durations,
            from: 0,
            to: 1,
            easing: 'ease'
          }
        });
        
        const value = typeof data.value === 'object' ? data.value.y : data.value;
        if (value !== null && value !== undefined && !Number.isNaN(Number(value))) {
          const labelY = Math.max(data.y - 18, 25);
          
          const text = new Chartist.Svg('text', {
            x: data.x,
            y: labelY,
            'text-anchor': 'middle',
            'font-size': '11px',
            'font-weight': 'bold',
            'fill': '#333',
            'class': 'ct-value-label',
            'pointer-events': 'none',
            'dominant-baseline': 'middle'
          });
          text.text(String(Math.round(Number(value))));
          
          data.group.append(text);
          
          const animationDelay = seq * delays;
          text.animate({
            opacity: {
              begin: String(animationDelay) + 'ms',
              dur: String(durations) + 'ms',
              from: 0,
              to: 1,
              easing: 'ease',
              fill: 'freeze'
            }
          }, false, chart.eventEmitter);
          
          setTimeout(() => {
            const svgElement = chart.container.querySelector('svg');
            if (svgElement) {
              const textElements = svgElement.querySelectorAll('text.ct-value-label');
              textElements.forEach((el: SVGTextElement) => {
                if (el.getAttribute('opacity') === '0' || !el.getAttribute('opacity')) {
                  el.setAttribute('opacity', '1');
                }
              });
            }
          }, animationDelay + durations + 200);
        }
      }
    });

    seq = 0;
  }
  startAnimationForBarChart(chart: any) {
    let seq2: any, delays2: any, durations2: any;
    seq2 = 0;
    delays2 = 80;
    durations2 = 500;
    chart.on('draw', function (data: any) {
      if (data.type === 'bar') {
        seq2++;
        data.element.animate({
          opacity: {
            begin: seq2 * delays2,
            dur: durations2,
            from: 0,
            to: 1,
            easing: 'ease'
          }
        });
      }
    });

    seq2 = 0;
  }
  // constructor(private navbarTitleService: NavbarTitleService) { }

  goalComparendos: string;
  totalDataComparendos: string;
  totalDataComparendosRelizados: string;
  totalDataComparendosPorcentaje: string;

  totalDataCertificados: string;
  totalDataCertificadosRelizados: string;
  totalDataCertificadosPorcentaje: string;

  totalDataRechazados: string;
  totalDataRechazadosRelizados: string;
  totalDataRechazadosPorcentaje: string;


  subpoena1: any;
  subpoena2: any;
  subpoena3: any;

  public ngOnInit() {
    this.cargando = true;
    this.roleSubcription = this.store.select('auth')
      .subscribe((user: any) => {
        if (!_.isUndefined(user)) {
          user = user.user.menu;
          const userFilter: any = _.flattenDeep(user.filter(usr => usr.collapse === "dashboard").map(u => u.actions));
          this.showDashboard = userFilter[0].prefix !== "editar" ? true : false;

          if (this.showDashboard) {

            this.getAllStates();

            this.getAllSubpoenasGraphiMini();
            
            this.getAllTopSubpoenaAndInfractor();

          }
        }
      });
  }

  private getAllStates() {
    this.dashBoardService.getAllStates()
      .pipe()
      .subscribe((data: any) => {
          this.goalComparendos = data.goal;
          this.totalDataComparendos = data?.subpoenaByStates[0]?.total_data || 0;
          this.totalDataComparendosRelizados = data?.subpoenaByStates[0]?.cantidad || 0;
          this.totalDataComparendosPorcentaje = data?.subpoenaByStates[0]?.percentsubpoena || 0;

          this.totalDataCertificados = data?.subpoenaByStates[1]?.total_data || 0;
          this.totalDataCertificadosRelizados = data?.subpoenaByStates[1]?.cantidad || 0;
          this.totalDataCertificadosPorcentaje = data?.subpoenaByStates[1]?.percentsubpoena || 0;

          this.totalDataRechazados = data?.subpoenaByStates[2]?.total_data || 0;
          this.totalDataRechazadosRelizados = data?.subpoenaByStates[2]?.cantidad || 0;
          this.totalDataRechazadosPorcentaje = data?.subpoenaByStates[2]?.percentsubpoena || 0;
          this.cargando = false;
      })
  }

  private getAllSubpoenasGraphiMini() {
    this.dashBoardService.getAllSubpoenasGraphiMini()
      .pipe()
      .subscribe((data: any) => {
        /* ----------==========     Completed Tasks Chart initialization    ==========---------- */

        const dataDailyCertificateSubpoena = data.grafh3;

        const optionsDailyCertificateSubpoena = {
          lineSmooth: Chartist.Interpolation.cardinal({
            tension: 0
          }),
          low: 0,
          high: 10000, // creative tim: we recommend you to set the high sa the biggest value + something for a better look
          chartPadding: { top: 40, right: 0, bottom: 0, left: 0 }
        };

        const dailyCertificateSubpoena = new Chartist.Line('#dailyCertificateSubpoena', dataDailyCertificateSubpoena, optionsDailyCertificateSubpoena);

        this.startAnimationForLineChart(dailyCertificateSubpoena);


        /* ----------==========     Daily Sales Chart initialization    ==========---------- */

        const dataDailyCreateSubpoena = data.grafh1


        const optionsDailyCreateSubpoena = {
          lineSmooth: Chartist.Interpolation.cardinal({
            tension: 0
          }),
          low: 0,
          high: 10000, // creative tim: we recommend you to set the high sa the biggest value + something for a better look
          chartPadding: { top: 40, right: 0, bottom: 0, left: 0 },
        };

        const dailyCreateSubpoena = new Chartist.Line('#dailyCreateSubpoena', dataDailyCreateSubpoena, optionsDailyCreateSubpoena);

        this.startAnimationForLineChart(dailyCreateSubpoena);


        /* ----------==========     Emails Subscription Chart initialization    ==========---------- */

        const dataDailyRejectedSubpoena = data.grafh4

        const optionsDailyRejectedSubpoena = {
          lineSmooth: Chartist.Interpolation.cardinal({
            tension: 0
          }),
          low: 0,
          high: 10000, // creative tim: we recommend you to set the high sa the biggest value + something for a better look
          chartPadding: { top: 40, right: 0, bottom: 0, left: 0 },
        };

        const dailyRejectedSubpoena = new Chartist.Line('#dailyRejectedSubpoena', dataDailyRejectedSubpoena, optionsDailyRejectedSubpoena);

        this.startAnimationForLineChart(dailyRejectedSubpoena);
      })
  }

  private getAllTopSubpoenaAndInfractor() {
    this.dashBoardService.getAllTopSubpoenaAndInfractor()
    .pipe()
    .subscribe((data: any) => {
      this.tableData = data.dataTranformTopInfractors;
      this.tableData2 = data.dataTranformTopInfracions;
    })
  }

  ngAfterViewInit() {
    const breakCards = true;
    if (breakCards === true) {
      // We break the cards headers if there is too much stress on them :-)
      $('[data-header-animation="true"]').each(function () {
        const $fix_button = $(this);
        const $card = $(this).parent('.card');
        $card.find('.fix-broken-card').click(function () {
          const $header = $(this).parent().parent().siblings('.card-header, .card-image');
          $header.removeClass('hinge').addClass('fadeInDown');

          $card.attr('data-count', 0);

          setTimeout(function () {
            $header.removeClass('fadeInDown animate');
          }, 480);
        });

        $card.mouseenter(function () {
          const $this = $(this);
          const hover_count = parseInt($this.attr('data-count'), 10) + 1 || 0;
          $this.attr('data-count', hover_count);
          if (hover_count >= 20) {
            $(this).children('.card-header, .card-image').addClass('hinge animated');
          }
        });
      });
    }
  }

  ngOnDestroy(): void {
    this.roleSubcription?.unsubscribe();
  }

  eventoClick($event) {
    // this.modalState = true;
  }
}
