
import { RouterModule, Routes } from '@angular/router';
import { RangesComponent } from './ranges/ranges.component';
import { ChangeStatusSubpoenasComponent } from './change-status-subpoenas/change-status-subpoenas.component';


export const routesComparendos: Routes = [
    {
        path: '',
        children: [
            {
            path: 'ranges',
            component: RangesComponent,
            title: 'OnTraffic - Rangos'
        }, 
        {
            path: "change-status",
            component: ChangeStatusSubpoenasComponent,
            title: 'OnTraffic - Cambiar estado comparendos'
        }
        ]
    }
];
