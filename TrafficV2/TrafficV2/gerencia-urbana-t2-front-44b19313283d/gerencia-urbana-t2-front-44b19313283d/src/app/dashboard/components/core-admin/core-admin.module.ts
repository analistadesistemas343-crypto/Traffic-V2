import { CUSTOM_ELEMENTS_SCHEMA ,NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CoreAdminRoutingModule } from './core-admin-routing.module';
import { CreateSubpoenaComponent } from './create-subpoena/create-subpoena.component';
import { ToCertifySubpoenaComponent } from './to-certify-subpoena/to-certify-subpoena.component';
import { MaterialModule } from '../../../app.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { DropzoneCdkModule } from '@ngx-dropzone/cdk';
import { DropzoneMaterialModule } from '@ngx-dropzone/material';
import { NgxDropzoneModule } from 'ngx-dropzone';
import { DashboardEditSubpoenaComponent } from './utils/dashboard-edit-subpoena/dashboard-edit-subpoena.component';
import { SwiperModule } from "swiper/angular";
import { NouisliderModule } from 'ng2-nouislider';
import { NgMagnizoomModule } from 'ng-magnizoom';
import { SafePipe } from '../../../pipes/safe.pipe';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { LoaderPageComponent } from './utils/loader-page/loader-page.component';
import { DashboardToCertifySubpoenaComponent } from './utils/dashboard-to-certify-subpoena/dashboard-to-certify-subpoena.component';
import { CertifiedSubpoenaComponent } from './certified-subpoena/certified-subpoena.component';
import { RejectedSubpoenaComponent } from './rejected-subpoena/rejected-subpoena.component';
import { DashboardCertifiedSubpoenaComponent } from './utils/dashboard-certified-subpoena/dashboard-certified-subpoena.component';
import { RejectedModalComponent } from './utils/rejected-modal/rejected-modal.component';
import { MovilizaSubpoenaComponent } from './moviliza-subpoena/moviliza-subpoena.component';
import { CreateFormSubpoenaComponent } from './create-form-subpoena/create-form-subpoena.component';

@NgModule({
  declarations: [
    CreateSubpoenaComponent,
    ToCertifySubpoenaComponent,
    DashboardEditSubpoenaComponent,
    LoaderPageComponent,
    DashboardToCertifySubpoenaComponent,
    CertifiedSubpoenaComponent,
    RejectedSubpoenaComponent,
    DashboardCertifiedSubpoenaComponent,
    RejectedModalComponent,
    MovilizaSubpoenaComponent,
    CreateFormSubpoenaComponent
  ],
  imports: [
    CommonModule,
    CoreAdminRoutingModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    NgxMaterialTimepickerModule,
    DropzoneCdkModule,
    DropzoneMaterialModule,
    NgxDropzoneModule,
    SwiperModule,
    NouisliderModule,
    NgMagnizoomModule,
    PdfViewerModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    SafePipe
  ]
})
export class CoreAdminModule { }
