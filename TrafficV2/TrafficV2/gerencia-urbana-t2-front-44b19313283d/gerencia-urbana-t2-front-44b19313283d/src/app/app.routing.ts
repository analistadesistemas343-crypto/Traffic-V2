import { Routes } from '@angular/router';

import { AdminLayoutComponent } from './dashboard/layouts/admin/admin-layout.component';
import { AuthGuard } from './auth/guards/auth.guard';

export const AppRoutes: Routes = [
    {
        path: 'auth',
        // canActivate: [ isNotAuthenticatedGuar ],
        loadChildren: () => import('./auth/auth.module').then( m => m.AuthModule ),
    },
    {
        path: 'traffic',
        canActivate: [ AuthGuard ],
        component: AdminLayoutComponent,
        loadChildren: () => import('./dashboard/dashboard.module').then(m => m.DashboardModule)

        // children: [
        //     {
        //         path: 'dashboard',
        //         loadChildren: () => import('./dashboard/dashboard.module').then(m => m.DashboardModule)
        //     },
        //     // { path: '**', redirectTo: '' },
        // ]
    },
    {
        path: '**',
        redirectTo: 'auth'
    }

];
