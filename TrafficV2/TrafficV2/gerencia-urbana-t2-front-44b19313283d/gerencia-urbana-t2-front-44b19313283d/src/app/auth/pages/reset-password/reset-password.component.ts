import { Component, OnInit, inject, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, ValidatorFn, Validators, AbstractControl, ValidationErrors, FormControl, FormGroupDirective, NgForm } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState } from '../../../app.reducer';
import { Subscription } from 'rxjs';
// import { MyErrorStateMatcher } from '../../../dashboard/components/utils/modal/modal.component';
import { ErrorStateMatcher } from '@angular/material/core';
import { ActivatedRoute } from '@angular/router';
import { environment } from '../../../../environments/environment';
import * as cryptoJS from 'crypto-js';
import Swal from 'sweetalert2'

export class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const invalidCtrl = !!(control?.invalid && control?.parent?.dirty);
    const invalidParent = !!(control?.parent?.invalid && control?.parent?.dirty);

    return invalidCtrl || invalidParent;
  }
}


@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent implements OnInit {
  private fb          = inject( FormBuilder );
  private authService = inject( AuthService );
  private router      = inject( Router );
  private store       = inject( Store<AppState> );
  private route       = inject( ActivatedRoute );

  id: any

  public validNameRoleRegister: boolean = false;
  public validDescRoleRegister: boolean = false;
  public form: FormGroup; 
  public addClass: false;
  public liveAnnouncements: any;

  uiSubcription: Subscription;
  cargando: boolean = false;
  matcher = new MyErrorStateMatcher();
  fieldTextType: boolean;
  test: Date = new Date();
  patterPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*_=+-.]).{8,12}$/gm;

  public fBuilt = {
    password: ['', [Validators.minLength(8), Validators.required, Validators.pattern(this.patterPassword)]],
    confirmPassword: ['', [Validators.minLength(8), Validators.required]],
  }


  constructor() { }

  ngOnInit(): void {
    this.form = this.fb.group(this.fBuilt, {
      validators: this.checkPasswords
    });
    this.id = this.route.snapshot.paramMap.get('u').split(':')[1];
  }


  toggleFieldTextType() {
    this.fieldTextType = !this.fieldTextType;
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

  checkPasswords: ValidatorFn = (group: AbstractControl):  ValidationErrors | null => { 
    let pass = group.get('password').value;
    let confirmPass = group.get('confirmPassword').value
    return pass === confirmPass ? null : { notSame: true }
  }

  resetPassword() {
    try {
      this.cargando = true;
      const decrypted = cryptoJS.AES.decrypt(this.id, environment.cripKey);
      if (decrypted) {
        const decrypId = decrypted.toString(cryptoJS.enc.Utf8);
        const data = {
          password: this.form.value.password
        }
        this.authService.resetPasswordUser(decrypId, data)
        .subscribe(response => {
          if (!response) {
            Swal.fire({
              position: 'top-end',
              icon: 'success',
              title: 'Ingresa nuevamente, con tu nueva contraseña',
              showConfirmButton: false,
              timer: 1500,
              // width: '20em'
            });
            this.cargando = false;
            this.router.navigateByUrl('/login');
          } else {
            Swal.fire({
              position: 'top-end',
              icon: 'error',
              title: 'Ocurrio un error al momento de restablecer tu contraseña',
              showConfirmButton: false,
              timer: 1500,
              // width: '20em'
            })
            this.cargando = false;
          }
        })
      }
      
    } catch (error) {
      
    }
  }

}
