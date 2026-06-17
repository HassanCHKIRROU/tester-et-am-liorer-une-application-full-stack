import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { MeComponent } from './me.component';
import { SessionService } from '../../core/service/session.service';
import { UserService } from '../../core/service/user.service';
import { User } from '../../core/models/user.interface';
import { MaterialModule } from '../../shared/material.module';
import { MatSnackBar } from '@angular/material/snack-bar';

describe('MeComponent', () => {
  let component: MeComponent;
  let fixture: ComponentFixture<MeComponent>;
  let userService: jest.Mocked<UserService>;
  let sessionService: jest.Mocked<SessionService>;
  let router: jest.Mocked<Router>;
  let snackBar: jest.Mocked<MatSnackBar>;

  const mockUser: User = {
    id: 1,
    email: 'test@test.com',
    lastName: 'Doe',
    firstName: 'John',
    admin: false,
    password: 'hashed',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-15')
  };

  beforeEach(async () => {
    const userServiceMock = {
      getById: jest.fn().mockReturnValue(of(mockUser)),
      delete: jest.fn()
    };
    const sessionServiceMock = {
      sessionInformation: { 
        id: 1,
        username: 'test@test.com',
        firstName: 'John',
        lastName: 'Doe',
        token: 'jwt',
        type: 'Bearer',
        admin: false
      },
      logOut: jest.fn(),
      isLogged: true,
      $isLogged: jest.fn()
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
        RouterTestingModule
      ],
      providers: [
        { provide: UserService, useValue: userServiceMock },
        { provide: SessionService, useValue: sessionServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: MatSnackBar, useValue: snackBarMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MeComponent);
    component = fixture.componentInstance;
    userService = TestBed.inject(UserService) as jest.Mocked<UserService>;
    sessionService = TestBed.inject(SessionService) as jest.Mocked<SessionService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    snackBar = TestBed.inject(MatSnackBar) as jest.Mocked<MatSnackBar>;
    
    fixture.detectChanges();
  });

  
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // 
  it('should load user information on init', () => {
    expect(userService.getById).toHaveBeenCalledWith('1');
    expect(component.user).toEqual(mockUser);
  });

  //  Cas où l'utilisateur n'est pas connecté (sessionInformation undefined)
  it('should redirect to login when userId is not available in ngOnInit', () => {
    // Simuler l'absence de sessionInformation
    (sessionService as any).sessionInformation = undefined;
    
    // Recréer le composant pour que ngOnInit soit exécuté
    fixture = TestBed.createComponent(MeComponent);
    component = fixture.componentInstance;
    component.ngOnInit();
    
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
    expect(userService.getById).not.toHaveBeenCalled();
  });

  // back() appelle window.history.back()
  it('should call window.history.back() when back() is called', () => {
    const historyBackSpy = jest.spyOn(window.history, 'back').mockImplementation(() => {});
    
    component.back();
    
    expect(historyBackSpy).toHaveBeenCalled();
    historyBackSpy.mockRestore();
  });

  //  
  it('should delete user account', () => {
    userService.delete.mockReturnValue(of(void 0));
    const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(true);
    
    component.delete();

    expect(userService.delete).toHaveBeenCalledWith('1');
    expect(sessionService.logOut).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
    expect(confirmSpy).toHaveBeenCalledWith('Are you sure you want to delete your account?');
    
    confirmSpy.mockRestore();
  });

  //  Cas où userId est undefined dans delete()
  it('should not call delete service when userId is undefined', () => {
    // Simuler l'absence de sessionInformation
    (sessionService as any).sessionInformation = undefined;
    const deleteSpy = userService.delete;
    
    component.delete();
    
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  it('should handle delete error', () => {
    userService.delete.mockReturnValue(throwError(() => new Error('Delete failed')));
    const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(true);
    
    component.delete();

    expect(component.user).toEqual(mockUser);
    expect(snackBar.open).toHaveBeenCalled();
    
    confirmSpy.mockRestore();
  });

  
  it('should NOT delete if user cancels', () => {
    const deleteSpy = userService.delete;
    const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);
    
    component.delete();

    expect(deleteSpy).not.toHaveBeenCalled();
    
    confirmSpy.mockRestore();
  });
});