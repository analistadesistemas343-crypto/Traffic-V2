import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CamerasAdminRoutes } from './camera-admin.routing';

@NgModule({
  imports: [RouterModule.forChild(CamerasAdminRoutes)],
  exports: [RouterModule]
})
export class CamerasAdminRoutingModule { }
