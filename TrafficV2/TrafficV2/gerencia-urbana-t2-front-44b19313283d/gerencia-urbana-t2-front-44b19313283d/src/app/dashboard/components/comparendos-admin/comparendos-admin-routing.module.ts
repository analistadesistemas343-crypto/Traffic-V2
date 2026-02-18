import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { routesComparendos } from './comparendos-admin.routing';


@NgModule({
  imports: [RouterModule.forChild(routesComparendos)],
  exports: [RouterModule]
})
export class ComparendosAdminRoutingModule { }
