import { Component, OnInit, OnDestroy, ElementRef, ViewChild, ViewChildren, AfterViewInit, inject } from '@angular/core';
import { Validators, FormControl, FormGroupDirective, NgForm, FormGroup, FormBuilder } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { FuntionsHelpers } from '../../../dashboard/helpers/funtions';
import { catchError, retry, timeInterval } from 'rxjs/operators';
import { throwError, of as observableOf, Subscription } from 'rxjs';
import Swal from 'sweetalert2'
import { Store } from '@ngrx/store';
import { AppState } from '../../../app.reducer';
import * as ui from '../../../store/actions/index';

class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

@Component({
  selector: 'app-login-page',
  templateUrl: './login-page.component.html',
  styleUrls: ['./login-page.component.css']
})
export class LoginPageComponent implements OnInit, OnDestroy {

  private fb          = inject( FormBuilder );
  private authService = inject( AuthService );
  private router      = inject( Router );
  private store       = inject( Store<AppState> );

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



  public fBuilt = {
    email: ['', [Validators.maxLength(50), Validators.minLength(1), Validators.email, Validators.required]],
    password: ['', [Validators.minLength(1), Validators.required]],
  }

  constructor() {}
  
  ngOnDestroy(): void {
    this.uiSubcription.unsubscribe();
  }

  ngOnInit(): void {
    this.form = this.fb.group(this.fBuilt);

    this.uiSubcription = this.store.select('ui')
    .subscribe( ui => {
      this.cargando = ui.isLoading;
    });

  }

  loginSubmit($event){
    let counter = 0;
    if ($event) {
      counter = Number(localStorage.getItem('login-retry'))
      counter++
    }
    localStorage.setItem('login-retry', counter.toString())

    const { email, password } = this.form.value;
    this.store.dispatch( ui.isLoading() )
    this.authService.login(email, password)
      .subscribe({
        next: () => {
          localStorage.setItem('login-retry', '0')
          this.store.dispatch( ui.stopLoading() )
          this.router.navigateByUrl('/traffic/dashboard')
        },
        error: () => {
          this.store.dispatch( ui.stopLoading() )
          const validLocalStorage = Number(localStorage.getItem('login-retry'))
          if (validLocalStorage === 3) {
            this.form.reset();
            Swal.fire({
              position: 'top-end',
              icon: 'error',
              title: 'Ohh!, Por favor comunicate con el administrador.',
              showConfirmButton: false,
              timer: 1800,
              width: '20em',
            });
            localStorage.setItem('login-retry', '0')
          } else {
            Swal.fire({
              position: 'top-end',
              icon: 'error',
              title: 'Ohh!, verifica nuevamente.',
              showConfirmButton: false,
              timer: 1800,
              width: '20em',
            })
          }
        }
      })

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
}
