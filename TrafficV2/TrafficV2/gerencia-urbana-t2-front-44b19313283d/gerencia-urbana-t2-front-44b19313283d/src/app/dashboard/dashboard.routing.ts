import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { CoreAdminModule } from './components/core-admin/core-admin.module';


export const DashboardRoutes: Routes = [
  {
    path: 'dashboard',
    component: DashboardComponent
    // children: [
    //   {
    //     path: '.',
    //     component: DashboardComponent
    //   },

    // ]
  },
  {
    path: 'usuarios',
    loadChildren: () => import('./components/user-admin/user-admin.module').then(m => m.UserAdminModule)
  },
  {
    path: 'parametros',
    loadChildren: () => import('./components/parameter-admin/parameter-admin.module').then(m => m.ParameterAdminModule)
  },
  {
    path: 'radares',
    loadChildren: () => import('./components/cameras-admin/camera-admin.module').then(m => m.CameraAdminModule)
  },
  {
    path: 'comparendos',
    loadChildren: () => import('./components/comparendos-admin/comparendos-admin.module').then(m => m.ComparendosAdminModule)
  },
  {
    path: 'creacion',
    loadChildren: () => import('./components/core-admin/core-admin.module').then(m => m.CoreAdminModule)
  },
  {
    path: 'reportes',
    loadChildren: () => import('./components/report-admin/report-admin.module').then(m => m.ReportAdminModule)
  },
  {
    path: 'consultas',
    loadChildren: () => import('./components/consultas-admin/consultas-admin.module').then(m => m.ConsultasAdminModule)
  }
];
