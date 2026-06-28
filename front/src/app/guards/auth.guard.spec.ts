import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthGuard } from './auth.guard';
import { SessionService } from '../core/service/session.service';

import { describe, expect, it, beforeEach, afterEach, jest } from '@jest/globals';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let sessionService: SessionService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AuthGuard,
        SessionService,
        { provide: Router, useValue: { navigate: jest.fn() } }
      ]
    });

    guard = TestBed.inject(AuthGuard);
    sessionService = TestBed.inject(SessionService);
    router = TestBed.inject(Router);
  });



  it('should be created', () => {
    expect(guard).toBeTruthy();
  });



  it('should allow access if user is logged in', () => {
    sessionService.isLogged = true;
    expect(guard.canActivate()).toBe(true);
  });


  
  it('should redirect to login if user is not logged in', () => {
    sessionService.isLogged = false;
    const navigateSpy = jest.spyOn(router, 'navigate');
    expect(guard.canActivate()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['login']);
  });
});