import { NgModule } from "@angular/core";
import { RouterModule } from '@angular/router';
import { UserAdminRoutes } from './user-admin.routing';



@NgModule({
    imports: [ RouterModule.forChild(UserAdminRoutes) ],
    exports: [ RouterModule ]
})
export class AdminUserRoutingModule {}