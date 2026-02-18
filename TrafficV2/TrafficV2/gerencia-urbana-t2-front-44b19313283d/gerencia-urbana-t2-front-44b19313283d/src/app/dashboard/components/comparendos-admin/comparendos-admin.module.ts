import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ComparendosAdminRoutingModule } from './comparendos-admin-routing.module';
import { RangesComponent } from './ranges/ranges.component';
import { MaterialModule } from '../../../app.module';
import { DashboardRangesComponent } from './utils/dashboard-ranges/dashboard-ranges.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ChangeStatusSubpoenasComponent } from './change-status-subpoenas/change-status-subpoenas.component';


@NgModule({
  declarations: [
    RangesComponent,
    DashboardRangesComponent,
    ChangeStatusSubpoenasComponent
  ],
  imports: [
    CommonModule,
    ComparendosAdminRoutingModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule
  ]
})
export class ComparendosAdminModule { }
