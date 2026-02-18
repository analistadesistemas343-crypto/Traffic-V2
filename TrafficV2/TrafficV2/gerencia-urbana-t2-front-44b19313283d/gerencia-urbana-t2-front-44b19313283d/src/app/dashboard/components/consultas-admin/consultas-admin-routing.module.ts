import { NgModule } from '@angular/core';
import { routesConsultas } from './consultas-admin.routing';
import { RouterModule } from '@angular/router';

@NgModule({
  imports: [RouterModule.forChild(routesConsultas)],
  exports: [RouterModule]
})
export class ConsultasAdminRoutingModule { }
