import { Routes } from '@angular/router';
import { CamerasComponent } from './cameras/cameras.component';

export const CamerasAdminRoutes: Routes = [
    {
        path: '',
        children: [{
            path: 'cameras',
            component: CamerasComponent,
            title: 'OnTraffic - Camaras'
        }]
    }
]