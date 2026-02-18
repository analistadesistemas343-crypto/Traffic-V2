import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TreeviewModule } from 'ngx-treeview';

import { MdModule } from '../md/md.module';
import { MaterialModule } from '../app.module';

import { DashboardComponent } from './components/dashboard/dashboard.component';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { RolesComponent } from './components/user-admin/roles/roles.component';
import { ModalComponent } from './components/utils/modal/modal.component';
import { NotificationComponent } from './components/utils/notification/notification.component';
import { BoldPipe } from '../utils/bold.pipe';
import { FormsComponent } from './components/utils/forms/form-user-admin/forms.component';
import { TreeChecklistComponent } from './components/utils/tree-checklist/tree-checklist.component';
import { UsersComponent } from './components/user-admin/users/users.component';
import { SecretariesComponent } from './components/parameter-admin/secretaries/secretaries.component';
import { FormsParameterAdminComponent } from './components/utils/forms/form-parameter-admin/forms-parameter-admin.component';

import { DxButtonModule, DxCheckBoxModule, DxListModule, DxTemplateModule, DxTreeViewModule, DxSelectBoxModule, DxLookupModule } from 'devextreme-angular';
import { BrowserModule } from '@angular/platform-browser';

// import { BrowserModule, BrowserTransferStateModule } from '@angular/platform-browser';
import { StoreModule, ActionReducerMap } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { InfractionsEffects } from './store/effects/infractions.effects';
import { InfractionsComponent } from './components/parameter-admin/infractions/infractions.component';
import { ReplaceCharactersPipe } from './pipes/replace-characters.pipe';
import { modalReducer } from './store/reducers/modal.reducer';
import { infractionsReducer } from './store/reducers/infractions.reducer';
// import { reducers } from './store/reducers/index';
import { formReducer } from './store/reducers/forms.reducers';
import { secretariesReducer } from './store/reducers/secretaries.reducer';
import { SecretariesEffects } from './store/effects/secretaries.effects';
import { rolesReducer } from './store/reducers/roles.reducers';
import { RolesEffects } from './store/effects/roles.effects';
import { UserEffects } from './store/effects/user.effects';
import { usersReducer } from './store/reducers/user.reducer';
import { WhiteListComponent } from './components/parameter-admin/white-list/white-list.component';
import { whiteListReducer } from './store/reducers/whitelist.reducers';
import { WhiteListsEffects } from './store/effects/whitelist.effects';
import { CamerasComponent } from './components/cameras-admin/cameras/cameras.component';
import { cameraReducer } from './store/reducers/camera.reducers';
import { CameraEffects } from './store/effects/camera.effects';
import { FormRadarsAdminComponent } from './components/utils/forms/form-radars-admin/form-radars-admin.component';
import { RangesComponent } from './components/comparendos-admin/ranges/ranges.component';
import { ComparendosAdminModule } from './components/comparendos-admin/comparendos-admin.module';
import { rangeReducer } from './store/reducers/ranges.reducers';
import { RangeEffects } from './store/effects/ranges.effects';
import { FormComparendosAdminComponent } from './components/utils/forms/form-comparendos-admin/form-comparendos-admin.component';
import { CoreAdminModule } from './components/core-admin/core-admin.module';
import { SubpoenaEffects } from './store/effects/subpoena.effects';
import { subpoenaReducer } from './store/reducers/subpoena.reducer';
import { FormSubpoenaEditComponent } from './components/utils/forms/form-subpoena-edit/form-subpoena-edit.component';
// import {register} from 'swiper/element/bundle';
import { subpoenaByCertifyReducer } from './store/reducers/subpoenaByCertify.reducers';
import { SubpoenaByCertifyEffects } from './store/effects/subpoenaByCertify.effect';
import { subpoenaCertificateReducer } from './store/reducers/certificate.reducers';
import { SubpoenaCertificateEffects } from './store/effects/certificate.effects';
import { subpoenaRejectedReducer } from './store/reducers/subpoenaReject.reducers';
import { SubpoenaRejectedEffects } from './store/effects/subpoenaReject.effects';
import { ReportAdminModule } from './components/report-admin/report-admin.module';
import { reportSubpoena } from './store/reducers/reports.reducers';
import { ReportsSubpoenaEffects } from './store/effects/reports.effects';
import { MovilizaEffects } from './store/effects/moviliza.effects';
import { movilizaReducer } from './store/reducers/moviliza.reducer';
import { internalReducer } from './store/reducers/internal.reducer';
import { InternalEffects } from './store/effects/internal.effects';

// register();
@NgModule({
    imports: [
        CommonModule,
        DashboardRoutingModule,
        FormsModule,
        MdModule,
        MaterialModule,
        ReactiveFormsModule,
        TreeviewModule.forRoot(),
        StoreModule.forFeature( 'range', rangeReducer ),
        StoreModule.forFeature( 'subpoena', subpoenaReducer ),
        StoreModule.forFeature( 'moviliza', movilizaReducer ),
        StoreModule.forFeature( 'subpoenabycertify', subpoenaByCertifyReducer ),
        StoreModule.forFeature( 'subpoenacertificate', subpoenaCertificateReducer ),
        StoreModule.forFeature( 'subpoenarejected', subpoenaRejectedReducer ),
        StoreModule.forFeature( 'camera', cameraReducer ),
        StoreModule.forFeature( 'infraction', infractionsReducer ),
        StoreModule.forFeature( 'whiteList', whiteListReducer ),
        StoreModule.forFeature( 'rol', rolesReducer ),
        StoreModule.forFeature( 'user', usersReducer ),
        StoreModule.forFeature( 'secretarie', secretariesReducer ),
        StoreModule.forFeature( 'modal', modalReducer ),
        StoreModule.forFeature( 'form', formReducer ),
        StoreModule.forFeature( 'reportSubpoena', reportSubpoena ),
        StoreModule.forFeature( 'internal', internalReducer ),
        EffectsModule.forFeature([
                                    InfractionsEffects,
                                    SecretariesEffects, 
                                    RolesEffects, 
                                    UserEffects, 
                                    WhiteListsEffects, 
                                    CameraEffects, 
                                    RangeEffects, 
                                    SubpoenaEffects, 
                                    SubpoenaByCertifyEffects, 
                                    SubpoenaCertificateEffects, 
                                    SubpoenaRejectedEffects,
                                    ReportsSubpoenaEffects,
                                    MovilizaEffects,
                                    InternalEffects
                                ]),
        // DxButtonModule,
        DxTreeViewModule,
        DxListModule,
        DxTemplateModule,
        DxCheckBoxModule,
        DxSelectBoxModule,
        DxLookupModule,
        BrowserModule,
        ComparendosAdminModule,
        CoreAdminModule,
        ReportAdminModule
    ],
    declarations: [
        DashboardComponent,
        RolesComponent,
        UsersComponent,
        ModalComponent,
        NotificationComponent,
        SecretariesComponent,
        InfractionsComponent,
        WhiteListComponent,
        CamerasComponent,
        // RangesComponent,
        BoldPipe, 
        FormsComponent,
        FormsParameterAdminComponent,
        TreeChecklistComponent,
        ReplaceCharactersPipe,
        FormRadarsAdminComponent,
        FormComparendosAdminComponent,
        FormSubpoenaEditComponent
    ]
})

export class DashboardModule { }
