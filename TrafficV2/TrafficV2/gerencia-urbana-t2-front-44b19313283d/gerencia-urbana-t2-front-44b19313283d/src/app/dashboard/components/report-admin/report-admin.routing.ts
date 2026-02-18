import { Routes } from '@angular/router';
import { ReportSubpoenaComponent } from './report-subpoena/report-subpoena.component';



export const routes: Routes = [
    {
        path: '',
        children: [{
            path: 'report-subpoena',
            component: ReportSubpoenaComponent,
            title: 'OnTraffic - Reporte Comparendos'
        }]
    },
];
