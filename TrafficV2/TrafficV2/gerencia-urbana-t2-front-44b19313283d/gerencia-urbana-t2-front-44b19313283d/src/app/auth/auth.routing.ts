import { Routes } from '@angular/router';
import { LoginPageComponent } from './pages/login-page/login-page.component';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './pages/reset-password/reset-password.component';
import { ResetPasswordGuard } from './guards/resetPass.guard';


export const authRoutes: Routes = [

    {
        path: '',
        component: AuthLayoutComponent,
        children: [
            { path: 'login', component: LoginPageComponent },
            { path: 'forgot', component: ForgotPasswordComponent },
            { path: 'reset/:u', canActivate: [ResetPasswordGuard], component: ResetPasswordComponent },
            { path: '**', redirectTo: 'login' },
        ]
    }

]