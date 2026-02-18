
import { RouterModule, Routes } from '@angular/router';
import { CreateSubpoenaComponent } from './create-subpoena/create-subpoena.component';
import { ToCertifySubpoenaComponent } from './to-certify-subpoena/to-certify-subpoena.component';
import { CertifiedSubpoenaComponent } from './certified-subpoena/certified-subpoena.component';
import { RejectedSubpoenaComponent } from './rejected-subpoena/rejected-subpoena.component';
import { MovilizaSubpoenaComponent } from './moviliza-subpoena/moviliza-subpoena.component';
import { CreateFormSubpoenaComponent } from './create-form-subpoena/create-form-subpoena.component';


export const routesCoreSubpoena: Routes = [
    {
        path: '',
        children: [{
            path: 'create',
            component: CreateFormSubpoenaComponent,
            title: 'OnTraffic - Creacion comparendo'
        }]
    },
    {
        path: '',
        children: [{
            path: 'created',
            component: CreateSubpoenaComponent,
            title: 'OnTraffic - Comparendos Creados',
        }]
    },
    {
        path: '',
        children: [{
            path: 'tocertify',
            component: ToCertifySubpoenaComponent,
            title: 'OnTraffic - Por certificar'
        }]
    },
    {
        path: '',
        children: [{
            path: 'certificate',
            component: CertifiedSubpoenaComponent,
            title: 'OnTraffic - Certificados'
        }]
    },
    {
        path: '',
        children: [{
            path: 'rejected',
            component: RejectedSubpoenaComponent,
            title: 'OnTraffic - Rechazados'
        }]
    },
    {
        path: '',
        children: [{
            path: 'moviliza',
            component: MovilizaSubpoenaComponent,
            title: 'OnTraffic - Moviliza'
        }]
    }
];
