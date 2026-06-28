import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { of, throwError } from 'rxjs';
import { RegisterComponent } from './register.component';
import { AuthService } from '../../core/service/auth.service';
import { MaterialModule } from '../../shared/material.module';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authService: jest.Mocked<AuthService>;
  let router: jest.Mocked<Router>;
  let snackBar: jest.Mocked<MatSnackBar>;

  beforeEach(async () => {
    const authServiceMock = {
      register: jest.fn(),
      login: jest.fn()
    };
    const routerMock = {
      navigate: jest.fn()
    };
    const snackBarMock = {
      open: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [
        MaterialModule,
        ReactiveFormsModule,
        BrowserAnimationsModule,
        RouterTestingModule,
        MatSnackBarModule  // 
      ],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: MatSnackBar, useValue: snackBarMock }
      ],
      schemas: [NO_ERRORS_SCHEMA]  // 
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService) as jest.Mocked<AuthService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    snackBar = TestBed.inject(MatSnackBar) as jest.Mocked<MatSnackBar>;
    fixture.detectChanges();
  });




  it('should create', () => {
    expect(component).toBeTruthy();
  });




  it('should have invalid form initially', () => {
    expect(component.form.valid).toBeFalsy();
  });




  it('should validate password match', () => {
    const form = component.form;
    
    form.setValue({
      email: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      password: 'password123',
      confirmPassword: 'different'
    });
    
    expect(form.hasError('passwordMismatch')).toBeTruthy();
  });




  it('should submit form and register successfully', () => {
    authService.register.mockReturnValue(of(void 0));

    component.form.setValue({
      email: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      password: 'password123',
      confirmPassword: 'password123'
    });
    
    component.submit();

    expect(authService.register).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });




  it('should handle registration error', () => {
    authService.register.mockReturnValue(throwError(() => new Error('Email already taken')));

    component.form.setValue({
      email: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      password: 'password123',
      confirmPassword: 'password123'
    });
    
    component.submit();

    expect(component.onError).toBe(true);
  });




  it('should NOT submit if form is invalid', () => {
    component.form.setValue({
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      confirmPassword: ''
    });
    
    component.submit();

    expect(authService.register).not.toHaveBeenCalled();
  });




  it('should return form controls via getters', () => {
    expect(component.firstName).toBe(component.form.get('firstName'));
    expect(component.lastName).toBe(component.form.get('lastName'));
    expect(component.email).toBe(component.form.get('email'));
    expect(component.password).toBe(component.form.get('password'));
    expect(component.confirmPassword).toBe(component.form.get('confirmPassword'));
  });




  it('should return false from hasPasswordMismatch when confirmPassword is not touched', () => {
    const form = component.form;
    
    form.setValue({
      email: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      password: 'password123',
      confirmPassword: 'different'
    });
    
    expect(component.hasPasswordMismatch()).toBe(false);
  });





  it('should return true from hasPasswordMismatch when confirmPassword is touched and mismatch', () => {
    const form = component.form;
    
    form.setValue({
      email: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      password: 'password123',
      confirmPassword: 'different'
    });
    
    component.confirmPassword?.markAsTouched();
    
    expect(component.hasPasswordMismatch()).toBe(true);
  });




  it('should return false from hasPasswordMismatch when passwords match', () => {
    const form = component.form;
    
    form.setValue({
      email: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      password: 'password123',
      confirmPassword: 'password123'
    });
    
    component.confirmPassword?.markAsTouched();
    
    expect(component.hasPasswordMismatch()).toBe(false);
  });




  it('should toggle password visibility', () => {
    expect(component.hidePassword).toBe(true);
    component.hidePassword = !component.hidePassword;
    expect(component.hidePassword).toBe(false);
  });




it('should handle network error during registration', () => {
  authService.register.mockReturnValue(throwError(() => new Error('Network error')));
  
  component.form.setValue({
    email: 'test@test.com',
    firstName: 'John',
    lastName: 'Doe',
    password: 'password123',
    confirmPassword: 'password123'
  });
  
  component.submit();
  expect(component.onError).toBe(true);
  expect(snackBar.open).toHaveBeenCalledWith('Registration failed. Please try again.', 'Close', { duration: 3000 });
});





it('should NOT submit if form is invalid', () => {
  component.form.setValue({
    email: '',
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: ''
  });
  
  component.submit();
  expect(authService.register).not.toHaveBeenCalled();
});




it('should unsubscribe on destroy', () => {
  const destroySpy = jest.spyOn(component['destroy$'], 'next');
  component.ngOnDestroy();
  expect(destroySpy).toHaveBeenCalled();
});




  it('should toggle confirm password visibility', () => {
    expect(component.hideConfirmPassword).toBe(true);
    component.hideConfirmPassword = !component.hideConfirmPassword;
    expect(component.hideConfirmPassword).toBe(false);
  });
});