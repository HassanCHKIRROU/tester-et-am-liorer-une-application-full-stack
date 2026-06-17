
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { ListComponent } from './list.component';
import { SessionApiService } from '../../../../core/service/session-api.service';
import { SessionService } from '../../../../core/service/session.service';
import { Session } from '../../../../core/models/session.interface';
import { MaterialModule } from '../../../../shared/material.module';


describe('ListComponent', () => {
  let component: ListComponent;
  let fixture: ComponentFixture<ListComponent>;
  let sessionApiService: SessionApiService;

  const mockSessions: Session[] = [
    {
      id: 1,
      name: 'Yoga Class',
      description: 'Morning yoga',
      date: new Date('2024-01-15'),
      teacher_id: 1,
      users: [1, 2],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 2,
      name: 'Meditation Session',
      description: 'Evening meditation',
      date: new Date('2024-01-16'),
      teacher_id: 2,
      users: [3, 4, 5],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MaterialModule,
        RouterTestingModule
      ],
      providers: [
        { provide: SessionApiService, useValue: { all: jest.fn().mockReturnValue(of(mockSessions)) } },
        { provide: SessionService, useValue: { sessionInformation: { admin: true, id: 1 } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ListComponent);
    component = fixture.componentInstance;
    sessionApiService = TestBed.inject(SessionApiService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch sessions on init', () => {
    expect(sessionApiService.all).toHaveBeenCalled();
    component.sessions$.subscribe(sessions => {
      expect(sessions).toEqual(mockSessions);
      expect(sessions.length).toBe(2);
    });
  });

  it('should return user session information', () => {
    expect(component.user).toBeDefined();
    expect(component.user?.admin).toBe(true);
    expect(component.user?.id).toBe(1);
  });
});