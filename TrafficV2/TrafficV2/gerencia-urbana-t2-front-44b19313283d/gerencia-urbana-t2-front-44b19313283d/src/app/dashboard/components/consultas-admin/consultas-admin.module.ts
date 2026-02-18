import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ConsultasAdminRoutingModule } from './consultas-admin-routing.module';
import { RuntComponent } from './runt/runt.component';
import { MaterialModule } from '../../../app.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { NgxJsonViewerModule } from 'ngx-json-viewer';
import { InternasComponent } from './internas/internas.component';

@NgModule({
  declarations: [
    RuntComponent,
    InternasComponent
  ],
  imports: [
    CommonModule,
    ConsultasAdminRoutingModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    NgxJsonViewerModule
  ]
})
export class ConsultasAdminModule { }
