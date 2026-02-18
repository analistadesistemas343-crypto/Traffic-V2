import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginPageComponent } from './pages/login-page/login-page.component';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { AuthRoutingModule } from './auth-routing.module';
import { ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../app.module';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { StoreModule } from '@ngrx/store';
import { appReducers, metaReducers } from '../app.reducer';
import { authReducer } from '../store/reducers/auth.reducer';
import { uiReducer } from '../store/reducers/ui.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ResetPasswordComponent } from './pages/reset-password/reset-password.component';
// import { HydrationEffects } from '../store/effects/hydration.effect';



@NgModule({
  declarations: [
    LoginPageComponent,
    AuthLayoutComponent,
    ForgotPasswordComponent,
    ResetPasswordComponent
  ],
  imports: [
    CommonModule,
    AuthRoutingModule,
    ReactiveFormsModule,
    MaterialModule,
    StoreModule.forFeature( 'auth', authReducer, {metaReducers} ),
    // EffectsModule.forFeature([HydrationEffects])
    // StoreModule.forFeature( 'ui', uiReducer, {metaReducers} ),

  ]
})
export class AuthModule { }
