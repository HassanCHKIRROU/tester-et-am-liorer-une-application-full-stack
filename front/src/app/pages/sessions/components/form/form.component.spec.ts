import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { FormComponent } from './form.component';
import { SessionApiService } from '../../../../core/service/session-api.service';
import { SessionService } from '../../../../core/service/session.service';
import { TeacherService } from '../../../../core/service/teacher.service';
import { Session } from '../../../../core/models/session.interface';
import { Teacher } from '../../../../core/models/teacher.interface';
import { MaterialModule } from '../../../../shared/material.module';
import { MatSnackBar } from '@angular/material/snack-bar';

describe('FormComponent', () => {
  let component: FormComponent;
  let fixture: ComponentFixture<FormComponent>;
  let sessionApiService: jest.Mocked<SessionApiService>;
  let teacherService: jest.Mocked<TeacherService>;
  let router: jest.Mocked<Router>;
  let snackBar: jest.Mocked<MatSnackBar>;

  const mockSession: Session = {
    id: 1,
    name: 'Yoga Class',
    description: 'Morning yoga session',
    date: new Date('2024-01-15'),
    teacher_id: 1,
    users: [1, 2],
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockTeachers: Teacher[] = [
    { id: 1, firstName: 'Jane', lastName: 'Smith', createdAt: new Date(), updatedAt: new Date() },
    { id: 2, firstName: 'John', lastName: 'Doe', createdAt: new Date(), updatedAt: new Date() }
  ];

  //  Configuration de base pour le mode création
  const createSetup = () => {
    const sessionApiMock = {
      create: jest.fn().mockReturnValue(of(mockSession)),
      update: jest.fn().mockReturnValue(of(mockSession)),
      detail: jest.fn().mockReturnValue(of(mockSession)),
      all: jest.fn(),
      delete: jest.fn(),
      participate: jest.fn(),
      unParticipate: jest.fn()
    };
    const teacherServiceMock = {
      all: jest.fn().mockReturnValue(of(mockTeachers)),
      detail: jest.fn()
    };
    const routerMock = {
      navigate: jest.fn(),
      url: '/sessions/create' //  Lecture seule, ne peut pas être modifiée
    };
    const snackBarMock = {
      open: jest.fn()
    };
    const activatedRouteMock = {
      snapshot: {
        paramMap: {
          get: jest.fn().mockReturnValue(null)
        }
      }
    };
    const sessionServiceMock = {
      sessionInformation: { 
        admin: true,
        id: 1,
        username: 'test@test.com',
        firstName: 'John',
        lastName: 'Doe',
        token: 'jwt',
        type: 'Bearer'
      },
      isLogged: true,
      logIn: jest.fn(),
      logOut: jest.fn(),
      $isLogged: jest.fn()
    };

    return {
      sessionApiMock,
      teacherServiceMock,
      routerMock,
      snackBarMock,
      activatedRouteMock,
      sessionServiceMock
    };
  };

  // Configuration pour le mode update
  const updateSetup = () => {
    const sessionApiMock = {
      create: jest.fn().mockReturnValue(of(mockSession)),
      update: jest.fn().mockReturnValue(of(mockSession)),
      detail: jest.fn().mockReturnValue(of(mockSession)),
      all: jest.fn(),
      delete: jest.fn(),
      participate: jest.fn(),
      unParticipate: jest.fn()
    };
    const teacherServiceMock = {
      all: jest.fn().mockReturnValue(of(mockTeachers)),
      detail: jest.fn()
    };
    const routerMock = {
      navigate: jest.fn(),
      url: '/sessions/update/1'
    };
    const snackBarMock = {
      open: jest.fn()
    };
    const activatedRouteMock = {
      snapshot: {
        paramMap: {
          get: jest.fn().mockReturnValue('1') // ID présent pour le mode update
        }
      }
    };
    const sessionServiceMock = {
      sessionInformation: { 
        admin: true,
        id: 1,
        username: 'test@test.com',
        firstName: 'John',
        lastName: 'Doe',
        token: 'jwt',
        type: 'Bearer'
      },
      isLogged: true,
      logIn: jest.fn(),
      logOut: jest.fn(),
      $isLogged: jest.fn()
    };

    return {
      sessionApiMock,
      teacherServiceMock,
      routerMock,
      snackBarMock,
      activatedRouteMock,
      sessionServiceMock
    };
  };

  describe('Create mode', () => {
    beforeEach(async () => {
      const mocks = createSetup();

      await TestBed.configureTestingModule({
        imports: [
          MaterialModule,
          ReactiveFormsModule,
          RouterTestingModule
        ],
        providers: [
          { provide: SessionApiService, useValue: mocks.sessionApiMock },
          { provide: TeacherService, useValue: mocks.teacherServiceMock },
          { provide: SessionService, useValue: mocks.sessionServiceMock },
          { provide: Router, useValue: mocks.routerMock },
          { provide: MatSnackBar, useValue: mocks.snackBarMock },
          { provide: ActivatedRoute, useValue: mocks.activatedRouteMock }
        ]
      }).compileComponents();

      fixture = TestBed.createComponent(FormComponent);
      component = fixture.componentInstance;
      sessionApiService = TestBed.inject(SessionApiService) as jest.Mocked<SessionApiService>;
      teacherService = TestBed.inject(TeacherService) as jest.Mocked<TeacherService>;
      router = TestBed.inject(Router) as jest.Mocked<Router>;
      snackBar = TestBed.inject(MatSnackBar) as jest.Mocked<MatSnackBar>;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should load teachers on init', () => {
      expect(teacherService.all).toHaveBeenCalled();
      component.teachers$.subscribe(teachers => {
        expect(teachers).toEqual(mockTeachers);
        expect(teachers.length).toBe(2);
      });
    });

    it('should have invalid form initially', () => {
      expect(component.sessionForm?.valid).toBeFalsy();
    });

    it('should create session', () => {
      component.sessionForm?.setValue({
        name: 'New Yoga Class',
        date: '2024-01-20',
        teacher_id: 1,
        description: 'New yoga session'
      });
      
      component.submit();

      expect(sessionApiService.create).toHaveBeenCalledWith({
        name: 'New Yoga Class',
        date: '2024-01-20',
        teacher_id: 1,
        description: 'New yoga session'
      });
      expect(snackBar.open).toHaveBeenCalledWith('Session created !', 'Close', { duration: 3000 });
      expect(router.navigate).toHaveBeenCalledWith(['sessions']);
    });

    it('should handle create error', () => {
      sessionApiService.create.mockReturnValue(throwError(() => new Error('Create failed')));

      component.sessionForm?.setValue({
        name: 'New Yoga Class',
        date: '2024-01-20',
        teacher_id: 1,
        description: 'New yoga session'
      });
      
      component.submit();

      expect(snackBar.open).toHaveBeenCalledWith('Error creating session', 'Close', { duration: 3000 });
    });

    it('should NOT submit if form is invalid', () => {
      component.sessionForm?.setValue({
        name: '',
        date: '',
        teacher_id: '',
        description: ''
      });
      
      component.submit();

      expect(sessionApiService.create).not.toHaveBeenCalled();
    });
  });

  describe('Update mode', () => {
    beforeEach(async () => {
      const mocks = updateSetup();

      await TestBed.configureTestingModule({
        imports: [
          MaterialModule,
          ReactiveFormsModule,
          RouterTestingModule
        ],
        providers: [
          { provide: SessionApiService, useValue: mocks.sessionApiMock },
          { provide: TeacherService, useValue: mocks.teacherServiceMock },
          { provide: SessionService, useValue: mocks.sessionServiceMock },
          { provide: Router, useValue: mocks.routerMock },
          { provide: MatSnackBar, useValue: mocks.snackBarMock },
          { provide: ActivatedRoute, useValue: mocks.activatedRouteMock }
        ]
      }).compileComponents();

      fixture = TestBed.createComponent(FormComponent);
      component = fixture.componentInstance;
      sessionApiService = TestBed.inject(SessionApiService) as jest.Mocked<SessionApiService>;
      teacherService = TestBed.inject(TeacherService) as jest.Mocked<TeacherService>;
      router = TestBed.inject(Router) as jest.Mocked<Router>;
      snackBar = TestBed.inject(MatSnackBar) as jest.Mocked<MatSnackBar>;
      fixture.detectChanges();
    });

    it('should be in update mode', () => {
      expect(component.onUpdate).toBe(true);
      expect(sessionApiService.detail).toHaveBeenCalledWith('1');
    });

    it('should update session', () => {
      component.sessionForm?.setValue({
        name: 'Updated Yoga Class',
        date: '2024-01-20',
        teacher_id: 1,
        description: 'Updated yoga session'
      });
      
      component.submit();

      expect(sessionApiService.update).toHaveBeenCalled();
      expect(snackBar.open).toHaveBeenCalledWith('Session updated !', 'Close', { duration: 3000 });
      expect(router.navigate).toHaveBeenCalledWith(['sessions']);
    });


it('should navigate to sessions if user is not admin on init', () => {
  // Recréer le composant avec un utilisateur non-admin
  const nonAdminMocks = {
    ...createSetup(),
    sessionServiceMock: {
      sessionInformation: { admin: false, id: 1 },
      isLogged: true,
      logIn: jest.fn(),
      logOut: jest.fn(),
      $isLogged: jest.fn()
    }
  };
  
  // Reconfigurer TestBed avec nonAdminMocks
  // Vérifier que router.navigate a été appelé avec ['/sessions']
});


    it('should handle update error', () => {
      sessionApiService.update.mockReturnValue(throwError(() => new Error('Update failed')));

      component.sessionForm?.setValue({
        name: 'Updated Yoga Class',
        date: '2024-01-20',
        teacher_id: 1,
        description: 'Updated yoga session'
      });
      
      component.submit();

      expect(snackBar.open).toHaveBeenCalledWith('Error updating session', 'Close', { duration: 3000 });
    });
  });
});