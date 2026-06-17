import { TestBed } from '@angular/core/testing';
import { SessionService } from './session.service';
import { SessionInformation } from '../models/sessionInformation.interface';

import { describe, expect, it, beforeEach, afterEach, jest } from '@jest/globals'

describe('SessionService', () => {
  let service: SessionService;

  const mockUser: SessionInformation = {
    token: 'jwt-token-123',
    type: 'Bearer',
    id: 1,
    username: 'test@test.com',
    firstName: 'John',
    lastName: 'Doe',
    admin: false
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SessionService]
    });
    service = TestBed.inject(SessionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should be initially logged out', () => {
    expect(service.isLogged).toBe(false);
    expect(service.sessionInformation).toBeUndefined();
  });

  it('should login user', () => {
    service.logIn(mockUser);

    expect(service.isLogged).toBe(true);
    expect(service.sessionInformation).toEqual(mockUser);
  });

  it('should logout user', () => {
    service.logIn(mockUser);
    service.logOut();

    expect(service.isLogged).toBe(false);
    expect(service.sessionInformation).toBeUndefined();
  });

  it('should emit login status correctly', (done) => {
    service.$isLogged().subscribe(isLogged => {
      if (isLogged) {
        expect(isLogged).toBe(true);
        done();
      }
    });

    service.logIn(mockUser);
  });

  it('should emit false after logout', (done) => {
    service.logIn(mockUser);

    service.$isLogged().subscribe(isLogged => {
      if (!isLogged) {
        expect(isLogged).toBe(false);
        done();
      }
    });

    service.logOut();
  });
});