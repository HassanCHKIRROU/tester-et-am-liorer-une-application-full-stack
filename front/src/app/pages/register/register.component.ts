import { Component, OnDestroy, inject } from '@angular/core';
import { FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../core/service/auth.service';
import { RegisterRequest } from '../../core/models/registerRequest.interface';
import { MaterialModule } from "../../shared/material.module";
import { CommonModule } from "@angular/common";
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-register',
  imports: [CommonModule, MaterialModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private matSnackBar = inject(MatSnackBar);
  
  public onError = false;
  public hidePassword = true;
  public hideConfirmPassword = true;

  //  Validateur personnalisé : vérifie que les mots de passe correspondent
  public passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    
    if (password !== confirmPassword) {
      return { passwordMismatch: true };
    }
    return null;
  }

  public form = this.fb.group({
    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],
    firstName: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(20)
      ]
    ],
    lastName: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(20)
      ]
    ],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(40)
      ]
    ],
    confirmPassword: [
      '',
      [
        Validators.required
      ]
    ]
  }, { validators: this.passwordMatchValidator });

  //  Getters pour faciliter l'accès dans le template
  public get firstName() {
    return this.form.get('firstName');
  }

  public get lastName() {
    return this.form.get('lastName');
  }

  public get email() {
    return this.form.get('email');
  }

  public get password() {
    return this.form.get('password');
  }

  public get confirmPassword() {
    return this.form.get('confirmPassword');
  }

  
  //  Méthode pour vérifier l'erreur de correspondance des mots de passe
  public hasPasswordMismatch(): boolean {
    return this.form.hasError('passwordMismatch') && this.confirmPassword?.touched === true;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public submit(): void {
    if (this.form.invalid) {
      return;
    }

    const registerRequest: RegisterRequest = {
      email: this.form.get('email')?.value || '',
      firstName: this.form.get('firstName')?.value || '',
      lastName: this.form.get('lastName')?.value || '',
      password: this.form.get('password')?.value || ''
    };

    this.authService.register(registerRequest)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (): void => {
          this.matSnackBar.open('Registration successful! Please login.', 'Close', { duration: 3000 });
          this.router.navigate(['/login']);
        },
        error: (error: Error): void => {
          this.onError = true;
          console.error('Registration error:', error);
          this.matSnackBar.open('Registration failed. Please try again.', 'Close', { duration: 3000 });
        }
      });
  }
}