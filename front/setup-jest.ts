
import { jest } from '@jest/globals';
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

/* global mocks for jsdom */
const mock = () => {
  let storage: { [key: string]: string } = {};
  return {
    getItem: (key: string) => (key in storage ? storage[key] : null),
    setItem: (key: string, value: string) => (storage[key] = value || ''),
    removeItem: (key: string) => delete storage[key],
    clear: () => (storage = {}),
  };
};

Object.defineProperty(window, 'localStorage', { value: mock() });
Object.defineProperty(window, 'sessionStorage', { value: mock() });
Object.defineProperty(window, 'getComputedStyle', {
  value: () => ['-webkit-appearance'],
});

Object.defineProperty(document.body.style, 'transform', {
  value: () => {
    return {
      enumerable: true,
      configurable: true,
    };
  },
});

// Utiliser jest.fn() sans erreur
Object.defineProperty(window, 'history', {
  value: {
    back: jest.fn(),
    forward: jest.fn(),
    go: jest.fn(),
    pushState: jest.fn(),
    replaceState: jest.fn()
  },
  writable: true
});

Object.defineProperty(window, 'confirm', {
  value: jest.fn().mockReturnValue(true),
  writable: true
});

Object.defineProperty(window, 'alert', {
  value: jest.fn(),
  writable: true
});

Object.defineProperty(window, 'scrollTo', {
  value: jest.fn(),
  writable: true
});

// Error.stackTraceLimit = 2;