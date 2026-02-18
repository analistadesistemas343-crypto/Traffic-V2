import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { catchError, throwError } from 'rxjs';
import { FuntionsHelpers } from 'src/app/dashboard/helpers/funtions';
import { AdminCoreService } from 'src/app/dashboard/services/admin-core.service';

@Component({
  selector: 'app-change-status-subpoenas',
  templateUrl: './change-status-subpoenas.component.html',
  styleUrls: ['./change-status-subpoenas.component.css']
})
export class ChangeStatusSubpoenasComponent implements OnInit {

  public form: FormGroup;
  public creation: boolean = false;
  public fBuilt: any
  public liveAnnouncements: any;

  private readonly fb = inject(FormBuilder);
  private readonly coreService = inject(AdminCoreService);
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);

  constructor() { }

  ngOnInit(): void {
    this.liveAnnouncements = new FuntionsHelpers(this._liveAnnouncer);

    this.fBuilt = {
      id_subpoena: ['']
    }
    this.form = this.fb.group(this.fBuilt)
  }

  changeStatus() {
    this.creation = true;
    if (this.form.valid) {
      this.coreService.updateOcupped(this.form.value.id_subpoena, {occupied: false})
      .pipe(
        catchError((error): any => {
          this.creation = false;
          return throwError(() => new Error('¡Oh!, ha ocurrido un error inesperado - Verifica la información registrada.'));
        })
      )
      .subscribe(res => {
        this.creation = false;
        this.liveAnnouncements.showNotification('top', 'right', 2, 'Comparendo actualizado con éxito.');
        this.form.reset();
      })
    }
  }
}