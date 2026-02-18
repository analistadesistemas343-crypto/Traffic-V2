import { Component, Input, OnInit, inject, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, FormGroupDirective, NgForm, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { AdminCoreService } from '../../../../services/admin-core.service';
import { Subject, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { AppStateWithForms } from '../../../../store/reducers/index';
import * as formActions from '../../../../store/actions/forms.actions';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { FuntionsHelpers } from '../../../../helpers/funtions';


class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

@Component({
  selector: 'code-admin-rejected-modal',
  templateUrl: './rejected-modal.component.html',
  styleUrls: ['./rejected-modal.component.css']
})
export class RejectedModalComponent implements OnInit, OnDestroy {

  @Input()
  idComparendo: string;
  @Output()
  sendRejected = new EventEmitter<boolean>();

  public functionsServices: any;
  public $closeModal = new Subject<boolean>();
  public form: FormGroup;
  public creation: boolean = false;
  public validNameRoleRegister: boolean = false;
  public validDescRoleRegister: boolean = false;
  public matcher = new MyErrorStateMatcher();

  public rejectCauses = [
    { id: '1', name: 'La placa no es legible' },
    { id: '2', name: 'No corresponde multa' },
    { id: '3', name: 'Comparendo rechazado por estar en la lista blanca (Excepciones).' },
    { id: '4', name: 'Comparendo rechazado por no tener infractor (RUNT).' },
    { id: '5', name: 'Comparendo rechazado debido a no cumple el porcentaje minimo de precision.' },
    { id: '6', name: 'Comparendo rechazado debido a que no se detecto la placa.' },
    { id: '7', name: 'POLICIA' },
    { id: '8', name: 'AMBULANCIA' },
    { id: '9', name: 'Comparendo rechazado debido a que no supera el intervalo de dias para generar otro del mismo tipo.' },
    { id: '10', name: 'PLACA VELEZOLANA' },
    { id: '11', name: 'NO HAY CONSULTA RUNT' },
    { id: '12', name: 'Rechazado por pruebas Admin' },
    { id: '13', name: 'PROPIETARIO INDETERMINADO' },
    { id: '14', name: 'No hay evidencia suficiente (vídeo)' },
    { id: '15', name: 'política de más de 1 infracción' },
    { id: '16', name: 'Error en digitación' },
    { id: '17', name: 'IMÁGENES MUY OSCURAS' },
    { id: '18', name: 'OFICIAL' },
    { id: '19', name: 'CAMBIO DE DIRECCIÓN EN EL RADAR' },
    { id: '20', name: 'NO GENERA PDF (PROBLEMAS RUNT)' },
    { id: '21', name: 'No genera PDF (error información Runt)' },
    { id: '22', name: 'COMPARENDOS MEDIDA CAUTELAR' },
    { id: '23', name: 'Error al hacer la petición a Movilixa' },
  ]

  private readonly adminCoreService = inject(AdminCoreService);
  private formStore = inject(Store<AppStateWithForms>);
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);

  formSubcription: Subscription;
  adminServiceSubscription: Subscription;

  constructor(
      private readonly fb: FormBuilder,
    ) { }

  


  ngOnInit(): void {
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer);
    this.form = this.fb.group({
      selection: ['',[Validators.required]]
    })
  }

  ngOnDestroy(): void {
    this.adminServiceSubscription?.unsubscribe();
  }

  roleSubmitForm() {
    this.creation = true;
    const body = {
      cause_rejected: Number(this.form.value.selection),
      state: 4
    }
    
    try {
      this.adminServiceSubscription = this.adminCoreService.updateSubpoena(+this.idComparendo, body)
      .subscribe(data => {
        if (data) {
          this.sendedEventRejectSubpoena(false);
          this.creation = false;
          this.functionsServices.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
          return;
        } {
          this.sendedEventRejectSubpoena(true);
          this.functionsServices.showNotification('top', 'right', 2, 'Comparendo rechazado con exito.');
          this.creation = false;
          this.formStore.dispatch(formActions.sendInformationForms({
            action: 'rejected',
            data: 'rejected',
          }));
        }

      })
    } catch (error) {
      this.functionsServices.showNotification('top', 'right', 4, 'Ohh!, ha ocurrido un error inesperado');
      return
    }
  }

  roleNameValidationRegister(e) {
    if (e !== null) {
      if (e.length > 2) {
        this.validNameRoleRegister = true;
      } else {
        this.validNameRoleRegister = false;
      }
    }
  }

  closeModal() {
    const documentModalShow = document.querySelector('#myModal3') as HTMLElement;
    if (documentModalShow.classList.contains('modal4') || documentModalShow.classList.contains('modal5')) {
      documentModalShow.classList?.remove('modal4');
      documentModalShow.classList?.remove('modal5');
      documentModalShow.classList?.remove('db');
      documentModalShow.classList?.add('modal4-remove');
      documentModalShow.classList?.add('modal5-remove');
      documentModalShow.classList?.add('dn');
    }
  }

  sendedEventRejectSubpoena(value: boolean) {
    this.sendRejected.emit(value);
  }
}
