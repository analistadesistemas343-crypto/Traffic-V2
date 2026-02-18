import { Component, OnInit, AfterViewInit, inject } from '@angular/core';
import { FormGroup, FormControl, FormGroupDirective, NgForm, Validators, FormBuilder } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2'

class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent implements OnInit {

  private authService = inject( AuthService );
  private router = inject( Router );

  public validNameRoleRegister: boolean = false;
  public validDescRoleRegister: boolean = false;
  public form: FormGroup;

  test: Date = new Date();
  matcher = new MyErrorStateMatcher();
  cargando: boolean = false;

  public fBuilt = {
    email: ['', [Validators.maxLength(50), Validators.minLength(1), Validators.email, Validators.required]]
  }


  constructor(private readonly fb: FormBuilder) { }

  ngOnInit(): void {
    this.form = this.fb.group(this.fBuilt);
  }


  forgotPass(){
    this.cargando = true;
    this.authService.findEmail(this.form.value)
    .subscribe((email: any) => {
      Swal.fire({
        position: 'top-end',
        icon: 'success',
        title: email.message,
        showConfirmButton: false,
        timer: 1500,
        // width: '20em'
      })
      this.cargando = false;
      this.router.navigateByUrl('/login');
    })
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
