import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportAdminRoutingModule } from './report-admin-routing.module';
import { ReportSubpoenaComponent } from './report-subpoena/report-subpoena.component';
import { MaterialModule } from '../../../app.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';


@NgModule({
  declarations: [
    ReportSubpoenaComponent
  ],
  imports: [
    CommonModule,
    ReportAdminRoutingModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
  ]
})
export class ReportAdminModule { }
