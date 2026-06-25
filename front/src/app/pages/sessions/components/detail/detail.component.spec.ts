import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { DetailComponent } from './detail.component';
import { SessionApiService } from '../../../../core/service/session-api.service';
import { SessionService } from '../../../../core/service/session.service';
import { TeacherService } from '../../../../core/service/teacher.service';
import { Session } from '../../../../core/models/session.interface';
import { Teacher } from '../../../../core/models/teacher.interface';
import { MaterialModule } from '../../../../shared/material.module';
import { MatSnackBar } from '@angular/material/snack-bar';

describe('DetailComponent', () => {
  let component: DetailComponent;
  let fixture: ComponentFixture<DetailComponent>;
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
    users: [1, 2, 3],
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockTeacher: Teacher = {
    id: 1,
    firstName: 'Jane',
    lastName: 'Smith',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  //  Configuration de base
  const createComponent = (id: string | null = '1', isAdmin: boolean = true) => {
    const sessionApiMock = {
      detail: jest.fn().mockReturnValue(of(mockSession)),
      delete: jest.fn().mockReturnValue(of(void 0)),
      participate: jest.fn().mockReturnValue(of(void 0)),
      unParticipate: jest.fn().mockReturnValue(of(void 0)),
      all: jest.fn(),
      create: jest.fn(),
      update: jest.fn()
    };
    const teacherServiceMock = {
      detail: jest.fn().mockReturnValue(of(mockTeacher)),
      all: jest.fn()
    };
    const routerMock = {
      navigate: jest.fn()
    };
    const snackBarMock = {
      open: jest.fn()
    };
    const activatedRouteMock = {
      snapshot: {
        paramMap: {
          get: jest.fn().mockReturnValue(id)
        }
      }
    };
    const sessionServiceMock = {
      sessionInformation: { 
        admin: isAdmin, 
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

  describe('with valid id', () => {
    beforeEach(async () => {
      const mocks = createComponent('1', true);

      await TestBed.configureTestingModule({
        imports: [
          MaterialModule,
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

      fixture = TestBed.createComponent(DetailComponent);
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

    it('should load session details on init', () => {
      expect(sessionApiService.detail).toHaveBeenCalledWith('1');
      expect(teacherService.detail).toHaveBeenCalledWith('1');
      expect(component.session).toEqual(mockSession);
      expect(component.teacher).toEqual(mockTeacher);
    });

    it('should delete session', () => {
      const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(true);
      
      component.delete();

      expect(sessionApiService.delete).toHaveBeenCalledWith('1');
      expect(router.navigate).toHaveBeenCalledWith(['sessions']);
      
      confirmSpy.mockRestore();
    });

    it('should participate in session', () => {
      component.participate();

      expect(sessionApiService.participate).toHaveBeenCalledWith('1', '1');
      expect(sessionApiService.detail).toHaveBeenCalled();
    });

    it('should unparticipate from session', () => {
      component.unParticipate();

      expect(sessionApiService.unParticipate).toHaveBeenCalledWith('1', '1');
      expect(sessionApiService.detail).toHaveBeenCalled();
    });

    it('should handle delete error', () => {
      sessionApiService.delete.mockReturnValue(throwError(() => new Error('Delete failed')));
      const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(true);
      
      component.delete();

      expect(snackBar.open).toHaveBeenCalled();
      
      confirmSpy.mockRestore();
    });

    it('should NOT delete if user cancels', () => {
      const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);
      
      component.delete();

      expect(sessionApiService.delete).not.toHaveBeenCalled();
      
      confirmSpy.mockRestore();
    });

    // Erreur lors du chargement des détails
    it('should handle error when fetching session details', () => {
      sessionApiService.detail.mockReturnValue(throwError(() => new Error('Fetch failed')));
      
      // Recréer le composant pour déclencher fetchSession
      fixture = TestBed.createComponent(DetailComponent);
      component = fixture.componentInstance;
      sessionApiService = TestBed.inject(SessionApiService) as jest.Mocked<SessionApiService>;
      fixture.detectChanges();

      expect(snackBar.open).toHaveBeenCalledWith('Error loading session details', 'Close', { duration: 3000 });
    });
  });

  // Cas où l'ID est absent
  describe('without id', () => {
    beforeEach(async () => {
      const mocks = createComponent(null, true);

      await TestBed.configureTestingModule({
        imports: [
          MaterialModule,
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

      fixture = TestBed.createComponent(DetailComponent);
      component = fixture.componentInstance;
      router = TestBed.inject(Router) as jest.Mocked<Router>;
      fixture.detectChanges();
    });

    //  Redirection si l'ID est absent
    it('should redirect to sessions when id is not present', () => {
      expect(router.navigate).toHaveBeenCalledWith(['/sessions']);
    });
  });

  //  Utilisateur non admin
  describe('as non-admin user', () => {
    beforeEach(async () => {
      const mocks = createComponent('1', false);

      await TestBed.configureTestingModule({
        imports: [
          MaterialModule,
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

      fixture = TestBed.createComponent(DetailComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    //  Vérifier que isAdmin est false
    it('should set isAdmin to false for non-admin user', () => {
      expect(component.isAdmin).toBe(false);
    });
  });


it('should handle error when fetching session fails', () => {
  sessionApiService.detail.mockReturnValue(throwError(() => new Error('Fetch failed')));
  component['fetchSession']();
  expect(snackBar.open).toHaveBeenCalledWith('Error loading session details', 'Close', { duration: 3000 });
});

it('should handle participate error', () => {
  sessionApiService.participate.mockReturnValue(throwError(() => new Error('Participate failed')));
  component.participate();
  expect(snackBar.open).toHaveBeenCalledWith('Error participating in session', 'Close', { duration: 3000 });
});

it('should handle unparticipate error', () => {
  sessionApiService.unParticipate.mockReturnValue(throwError(() => new Error('Unparticipate failed')));
  component.unParticipate();
  expect(snackBar.open).toHaveBeenCalledWith('Error leaving session', 'Close', { duration: 3000 });
});

it('should unsubscribe on destroy', () => {
  const destroySpy = jest.spyOn(component['destroy$'], 'next');
  component.ngOnDestroy();
  expect(destroySpy).toHaveBeenCalled();
});


  //  back() appelle window.history.back()
  it('should call window.history.back() when back() is called', () => {
    // Créer un composant avec un ID valide
    const mocks = createComponent('1', true);
    
    TestBed.configureTestingModule({
      imports: [MaterialModule, RouterTestingModule],
      providers: [
        { provide: SessionApiService, useValue: mocks.sessionApiMock },
        { provide: TeacherService, useValue: mocks.teacherServiceMock },
        { provide: SessionService, useValue: mocks.sessionServiceMock },
        { provide: Router, useValue: mocks.routerMock },
        { provide: MatSnackBar, useValue: mocks.snackBarMock },
        { provide: ActivatedRoute, useValue: mocks.activatedRouteMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const historyBackSpy = jest.spyOn(window.history, 'back').mockImplementation(() => {});
    
    component.back();
    
    expect(historyBackSpy).toHaveBeenCalled();
    historyBackSpy.mockRestore();
  });
});