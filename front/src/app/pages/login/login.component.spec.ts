import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/service/auth.service';
import { SessionService } from '../../core/service/session.service';
import { SessionInformation } from '../../core/models/sessionInformation.interface';
import { MaterialModule } from '../../shared/material.module';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: jest.Mocked<AuthService>;
  let sessionService: jest.Mocked<SessionService>;
  let router: jest.Mocked<Router>;

  const mockSessionInfo: SessionInformation = {
    token: 'jwt-token',
    type: 'Bearer',
    id: 1,
    username: 'test@test.com',
    firstName: 'John',
    lastName: 'Doe',
    admin: false
  };



  beforeEach(async () => {
    const authServiceMock = {
      login: jest.fn()
    };
    const sessionServiceMock = {
      logIn: jest.fn(),
      sessionInformation: undefined,
      isLogged: false,
      $isLogged: jest.fn(),
      logOut: jest.fn()
    };
    const routerMock = {
      navigate: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [
        MaterialModule,
        ReactiveFormsModule,
        BrowserAnimationsModule,
        RouterTestingModule
      ],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: SessionService, useValue: sessionServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService) as jest.Mocked<AuthService>;
    sessionService = TestBed.inject(SessionService) as jest.Mocked<SessionService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();
  });




  it('should create', () => {
    expect(component).toBeTruthy();
  });




  it('should have invalid form initially', () => {
    expect(component.form.valid).toBeFalsy();
  });



  it('should validate email field', () => {
    const email = component.form.get('email');
    
    email?.setValue('invalid-email');
    expect(email?.valid).toBeFalsy();
    
    email?.setValue('test@test.com');
    expect(email?.valid).toBeTruthy();
  });



  it('should validate password field', () => {
    const password = component.form.get('password');
    
    password?.setValue('');
    expect(password?.valid).toBeFalsy();
    
    password?.setValue('test123');
    expect(password?.valid).toBeTruthy();
  });



  it('should submit form and login successfully', () => {
    authService.login.mockReturnValue(of(mockSessionInfo));

    component.form.setValue({ email: 'test@test.com', password: 'password123' });
    component.submit();

    expect(authService.login).toHaveBeenCalledWith({ email: 'test@test.com', password: 'password123' });
    expect(sessionService.logIn).toHaveBeenCalledWith(mockSessionInfo);
    expect(router.navigate).toHaveBeenCalledWith(['/sessions']);
  });



  
  it('should handle login error', () => {
    authService.login.mockReturnValue(throwError(() => new Error('Invalid credentials')));

    component.form.setValue({ email: 'test@test.com', password: 'wrong-password' });
    component.submit();

    expect(component.onError).toBe(true);
    expect(sessionService.logIn).not.toHaveBeenCalled();
  });
});