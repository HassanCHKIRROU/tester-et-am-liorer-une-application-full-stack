import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { UnauthGuard } from './unauth.guard';
import { SessionService } from '../core/service/session.service';

import { describe, expect, it, beforeEach, afterEach, jest } from '@jest/globals';

describe('UnauthGuard', () => {
  let guard: UnauthGuard;
  let sessionService: SessionService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UnauthGuard,
        SessionService,
        { provide: Router, useValue: { navigate: jest.fn() } }
      ]
    });

    guard = TestBed.inject(UnauthGuard);
    sessionService = TestBed.inject(SessionService);
    router = TestBed.inject(Router);
  });



  it('should be created', () => {
    expect(guard).toBeTruthy();
  });



  it('should allow access if user is not logged in', () => {
    sessionService.isLogged = false;
    expect(guard.canActivate()).toBe(true);
  });


  
  it('should redirect to sessions if user is logged in', () => {
    sessionService.isLogged = true;
    const navigateSpy = jest.spyOn(router, 'navigate');
    expect(guard.canActivate()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['sessions']);
  });
});