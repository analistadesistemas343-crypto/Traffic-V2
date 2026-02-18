import { Routes } from '@angular/router';
import { SecretariesComponent } from './secretaries/secretaries.component';
import { InfractionsComponent } from './infractions/infractions.component';
import { WhiteListComponent } from './white-list/white-list.component';




export const ParameterAdminRoutes: Routes = [

    {
        path: '',
        children: [{
            path: 'secretarias',
            component: SecretariesComponent,
            title: 'OnTraffic - Secretarias'
        }]
    },
    {
        path: '',
        children: [{
            path: 'infracciones',
            component: InfractionsComponent,
            title: 'OnTraffic - Infracciones'
        }]
    },
    {
        path: '',
        children: [{
            path: 'listablanca',
            component: WhiteListComponent,
            title: 'OnTraffic - Lista-Blanca'
        }]
    }
]