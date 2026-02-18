import { Routes } from '@angular/router';
import { RolesComponent } from './roles/roles.component';
import { UsersComponent } from './users/users.component';


export const UserAdminRoutes: Routes = [

    {
        path: '',
        children: [{
            path: 'roles',
            component: RolesComponent,
            title: 'OnTraffic - Roles'
        }]
    },
    {
        path: '',
        children: [{
            path: 'users',
            component: UsersComponent,
            title: 'OnTraffic - Usuarios'
        }]
    }
]