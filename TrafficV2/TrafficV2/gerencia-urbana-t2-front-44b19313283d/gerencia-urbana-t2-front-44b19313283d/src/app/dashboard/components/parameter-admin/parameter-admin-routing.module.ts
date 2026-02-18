import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ParameterAdminRoutes } from './parameter-admin.routing';

@NgModule({
  imports: [RouterModule.forChild(ParameterAdminRoutes)],
  exports: [RouterModule]
})
export class ParameterAdminRoutingModule { }
