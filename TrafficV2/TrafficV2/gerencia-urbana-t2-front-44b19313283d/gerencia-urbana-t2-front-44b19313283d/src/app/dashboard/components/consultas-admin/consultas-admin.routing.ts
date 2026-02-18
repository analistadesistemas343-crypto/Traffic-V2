
import { RouterModule, Routes } from '@angular/router';
import { RuntComponent } from './runt/runt.component';
import { InternasComponent } from './internas/internas.component';


export const routesConsultas: Routes = [
    {
        path: '',
        children: [{
            path: 'runt',
            component: InternasComponent,
            // component: RuntComponent,
            title: 'OnTraffic - Runt'
        }]
    }
];
