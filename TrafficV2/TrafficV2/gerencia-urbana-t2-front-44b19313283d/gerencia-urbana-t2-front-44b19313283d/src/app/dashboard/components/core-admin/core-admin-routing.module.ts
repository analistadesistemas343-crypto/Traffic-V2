import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { routesCoreSubpoena } from './core-admin.routing';

@NgModule({
  imports: [RouterModule.forChild(routesCoreSubpoena)],
  exports: [RouterModule]
})
export class CoreAdminRoutingModule { }
