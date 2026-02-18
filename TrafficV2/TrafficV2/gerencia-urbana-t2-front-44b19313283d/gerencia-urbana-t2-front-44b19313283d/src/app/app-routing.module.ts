import { NgModule } from '@angular/core';
import { Routes, RouterModule, PreloadAllModules } from '@angular/router';
import { AppRoutes } from './app.routing';


@NgModule({
  imports: [
    RouterModule.forRoot( AppRoutes, {
      preloadingStrategy: PreloadAllModules,
      useHash: true,
      relativeLinkResolution: 'legacy',
      scrollPositionRestoration: 'enabled'
    })
  ],
  providers: [],
  exports: [RouterModule],
  declarations: [
  ]
})
export class AppRoutingModule { }
