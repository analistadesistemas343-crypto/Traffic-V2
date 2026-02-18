import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminUserRoutingModule } from './user-admin.routing.module';
import { MatPaginatorModule } from '@angular/material/paginator';


// TODO: verificar las importaciones de los componentes en este module
@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    AdminUserRoutingModule,
  ]
})
export class UserAdminModule { }
