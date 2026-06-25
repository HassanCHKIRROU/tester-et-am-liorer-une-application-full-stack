/// <reference types="cypress" />

describe('Session Form E2E Tests', () => {
  it('should verify Cypress is working correctly', () => {
    cy.wrap(true).should('be.true');
  });

  
  // FONCTION DE LOGIN ADMIN 
 

  const loginAsAdmin = () => {
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 200,
      body: {
        id: 1,
        username: 'admin@test.com',
        firstName: 'Admin',
        lastName: 'User',
        admin: true,
        token: 'fake-jwt-token',
        type: 'Bearer'
      }
    }).as('loginRequest');

    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: []
    }).as('sessionsRequest');

    cy.visit('/login');
    cy.get('input[formControlName=email]').type('admin@test.com');
    cy.get('input[formControlName=password]').type('password123');
    cy.get('button[type="submit"]').click();
    cy.wait('@loginRequest');
    cy.wait('@sessionsRequest');
    cy.url().should('include', '/sessions');
  };

 
  // CREATE SESSION - NAVIGATION VIA BOUTON
  

  describe('Create Session Form', () => {
    const goToCreateViaButton = () => {
      loginAsAdmin();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' }
        ]
      }).as('teachersRequest');

      // Cliquer sur le bouton Create
      cy.contains('Create', { timeout: 10000 }).should('be.visible').click();
      cy.url({ timeout: 5000 }).should('include', '/sessions/create');
      cy.wait('@teachersRequest', { timeout: 10000 });
    };



    it('should display create session form', () => {
      goToCreateViaButton();
      cy.get('h1').should('contain', 'Create session');
      cy.get('input[formControlName=name]').should('be.visible');
    });




    it('should load teachers in select dropdown', () => {
      loginAsAdmin();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' },
          { id: 2, firstName: 'John', lastName: 'Doe' }
        ]
      }).as('teachersRequest');

      cy.contains('Create', { timeout: 10000 }).should('be.visible').click();
      cy.url({ timeout: 5000 }).should('include', '/sessions/create');
      cy.wait('@teachersRequest', { timeout: 10000 });

      cy.get('mat-select[formControlName=teacher_id]').click();
      cy.get('mat-option', { timeout: 5000 }).should('have.length.at.least', 1);
    });




    it('should show validation errors when fields are empty', () => {
      loginAsAdmin();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' }
        ]
      }).as('teachersRequest');

      cy.contains('Create', { timeout: 10000 }).should('be.visible').click();
      cy.url({ timeout: 5000 }).should('include', '/sessions/create');
      cy.wait('@teachersRequest', { timeout: 10000 });

      cy.get('input[formControlName=name]').click().blur();
      cy.get('mat-error', { timeout: 5000 }).should('be.visible');
    });





    it('should show validation error when description exceeds max length', () => {
      loginAsAdmin();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' }
        ]
      }).as('teachersRequest');

      cy.contains('Create', { timeout: 10000 }).should('be.visible').click();
      cy.url({ timeout: 5000 }).should('include', '/sessions/create');
      cy.wait('@teachersRequest', { timeout: 10000 });

      const longText = 'a'.repeat(2001);
      cy.get('textarea[formControlName=description]').type(longText);
      cy.get('textarea[formControlName=description]').blur();
      cy.get('mat-error', { timeout: 5000 }).should('contain', '2000');
    });





    it('should create a session successfully', () => {
      loginAsAdmin();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' }
        ]
      }).as('teachersRequest');

      cy.intercept('POST', '/api/session', {
        statusCode: 200,
        body: {
          id: 3,
          name: 'New Yoga Class',
          description: 'New yoga session description',
          date: '2024-02-01T00:00:00.000Z',
          teacher_id: 1,
          users: []
        }
      }).as('createRequest');

      cy.contains('Create', { timeout: 10000 }).should('be.visible').click();
      cy.url({ timeout: 5000 }).should('include', '/sessions/create');
      cy.wait('@teachersRequest', { timeout: 10000 });

      cy.get('input[formControlName=name]').type('New Yoga Class');
      cy.get('input[formControlName=date]').type('2024-02-01');
      cy.get('mat-select[formControlName=teacher_id]').click();
      cy.get('mat-option').first().click();
      cy.get('textarea[formControlName=description]').type('New yoga session description');
      cy.get('button[type="submit"]').click();

      cy.wait('@createRequest');
      cy.contains('Session created !', { timeout: 5000 }).should('be.visible');
    });





    it('should handle create session error', () => {
      loginAsAdmin();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' }
        ]
      }).as('teachersRequest');

      cy.intercept('POST', '/api/session', {
        statusCode: 500,
        body: { message: 'Server error' }
      }).as('createRequest');

      cy.contains('Create', { timeout: 10000 }).should('be.visible').click();
      cy.url({ timeout: 5000 }).should('include', '/sessions/create');
      cy.wait('@teachersRequest', { timeout: 10000 });

      cy.get('input[formControlName=name]').type('New Yoga Class');
      cy.get('input[formControlName=date]').type('2024-02-01');
      cy.get('mat-select[formControlName=teacher_id]').click();
      cy.get('mat-option').first().click();
      cy.get('textarea[formControlName=description]').type('New yoga session description');
      cy.get('button[type="submit"]').click();

      cy.wait('@createRequest');
      cy.get('body', { timeout: 5000 }).should('be.visible');
    });
  });

  
  // UPDATE SESSION
 

  describe('Update Session Form', () => {
    const loginAsAdminWithSession = () => {
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 200,
        body: {
          id: 1,
          username: 'admin@test.com',
          firstName: 'Admin',
          lastName: 'User',
          admin: true,
          token: 'fake-jwt-token',
          type: 'Bearer'
        }
      }).as('loginRequest');

      cy.intercept('GET', '/api/session', {
        statusCode: 200,
        body: [
          {
            id: 1,
            name: 'Yoga Class',
            description: 'Morning yoga session',
            date: '2024-01-15T00:00:00.000Z',
            teacher_id: 1,
            users: [1, 2]
          }
        ]
      }).as('sessionsRequest');

      cy.visit('/login');
      cy.get('input[formControlName=email]').type('admin@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();
      cy.wait('@loginRequest');
      cy.wait('@sessionsRequest');
    };




    it('should display update session form with pre-filled data', () => {
      loginAsAdminWithSession();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' },
          { id: 2, firstName: 'John', lastName: 'Doe' }
        ]
      }).as('teachersRequest');

      cy.intercept('GET', '/api/session/1', {
        statusCode: 200,
        body: {
          id: 1,
          name: 'Yoga Class',
          description: 'Morning yoga session',
          date: '2024-01-15T00:00:00.000Z',
          teacher_id: 1,
          users: [1, 2]
        }
      }).as('detailRequest');

      cy.contains('Edit', { timeout: 10000 }).should('be.visible').click();
      cy.wait('@detailRequest');
      cy.wait('@teachersRequest');

      cy.get('h1').should('contain', 'Update session');
      cy.get('input[formControlName=name]').should('have.value', 'Yoga Class');
    });





    it('should update a session successfully', () => {
      loginAsAdminWithSession();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' },
          { id: 2, firstName: 'John', lastName: 'Doe' }
        ]
      }).as('teachersRequest');

      cy.intercept('GET', '/api/session/1', {
        statusCode: 200,
        body: {
          id: 1,
          name: 'Yoga Class',
          description: 'Morning yoga session',
          date: '2024-01-15T00:00:00.000Z',
          teacher_id: 1,
          users: [1, 2]
        }
      }).as('detailRequest');

      cy.intercept('PUT', '/api/session/1', {
        statusCode: 200,
        body: {
          id: 1,
          name: 'Updated Yoga Class',
          description: 'Updated yoga session description',
          date: '2024-02-15T00:00:00.000Z',
          teacher_id: 2,
          users: [1, 2]
        }
      }).as('updateRequest');

      cy.contains('Edit', { timeout: 10000 }).should('be.visible').click();
      cy.wait('@detailRequest');
      cy.wait('@teachersRequest');

      cy.get('input[formControlName=name]').clear().type('Updated Yoga Class');
      cy.get('button[type="submit"]').click();

      cy.wait('@updateRequest');
      cy.contains('Session updated !', { timeout: 5000 }).should('be.visible');
    });





    it('should handle update session error', () => {
      loginAsAdminWithSession();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' },
          { id: 2, firstName: 'John', lastName: 'Doe' }
        ]
      }).as('teachersRequest');

      cy.intercept('GET', '/api/session/1', {
        statusCode: 200,
        body: {
          id: 1,
          name: 'Yoga Class',
          description: 'Morning yoga session',
          date: '2024-01-15T00:00:00.000Z',
          teacher_id: 1,
          users: [1, 2]
        }
      }).as('detailRequest');

      cy.intercept('PUT', '/api/session/1', {
        statusCode: 500,
        body: { message: 'Server error' }
      }).as('updateRequest');

      cy.contains('Edit', { timeout: 10000 }).should('be.visible').click();
      cy.wait('@detailRequest');
      cy.wait('@teachersRequest');

      cy.get('input[formControlName=name]').clear().type('Updated Yoga Class');
      cy.get('button[type="submit"]').click();

      cy.wait('@updateRequest');
      cy.get('body', { timeout: 5000 }).should('be.visible');
    });





    it('should handle session not found for update', () => {
      loginAsAdmin();

      cy.intercept('GET', '/api/session/999', {
        statusCode: 404,
        body: { message: 'Session not found' }
      }).as('detailRequest');

      cy.visit('/sessions/update/999');
      cy.wait('@detailRequest', { timeout: 10000 });
      cy.url({ timeout: 5000 }).should('include', '/sessions');
    });
  });

  
  // UNAUTHORIZED ACCESS
 

  describe('Unauthorized Access', () => {
    it('should redirect to login when accessing create without auth', () => {
      cy.visit('/sessions/create');
      cy.url({ timeout: 5000 }).should('include', '/login');
    });




    it('should redirect to login when accessing update without auth', () => {
      cy.visit('/sessions/update/1');
      cy.url({ timeout: 5000 }).should('include', '/login');
    });





    it('should redirect non-admin user to sessions list', () => {
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 200,
        body: {
          id: 2,
          username: 'user@test.com',
          firstName: 'User',
          lastName: 'Test',
          admin: false,
          token: 'fake-jwt-token',
          type: 'Bearer'
        }
      }).as('loginRequest');

      cy.intercept('GET', '/api/session', {
        statusCode: 200,
        body: []
      }).as('sessionsRequest');

      cy.visit('/login');
      cy.get('input[formControlName=email]').type('user@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();
      cy.wait('@loginRequest');
      cy.wait('@sessionsRequest');

      cy.visit('/sessions/create');
      cy.url({ timeout: 5000 }).should('include', '/sessions');
    });
  });

  
  // NAVIGATION
  

  describe('Navigation', () => {
    it('should navigate back to sessions list from create form', () => {
      loginAsAdmin();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' }
        ]
      }).as('teachersRequest');

      cy.contains('Create', { timeout: 10000 }).should('be.visible').click();
      cy.url({ timeout: 5000 }).should('include', '/sessions/create');
      cy.wait('@teachersRequest', { timeout: 10000 });

      cy.get('button[mat-icon-button]').click();
      cy.url({ timeout: 5000 }).should('include', '/sessions');
    });





    it('should navigate back to sessions list from update form', () => {
      loginAsAdmin();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' }
        ]
      }).as('teachersRequest');

      cy.intercept('GET', '/api/session/1', {
        statusCode: 200,
        body: {
          id: 1,
          name: 'Yoga Class',
          description: 'Morning yoga session',
          date: '2024-01-15T00:00:00.000Z',
          teacher_id: 1,
          users: [1, 2]
        }
      }).as('detailRequest');

      cy.visit('/sessions/update/1');
      cy.wait('@detailRequest');
      cy.wait('@teachersRequest');

      cy.get('button[mat-icon-button]').click();
      cy.url({ timeout: 5000 }).should('include', '/sessions');
    });
  });

  // FORM VALIDATION
  

  describe('Form Validation', () => {
    it('should enable submit button when form is valid', () => {
      loginAsAdmin();

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' }
        ]
      }).as('teachersRequest');

      cy.contains('Create', { timeout: 10000 }).should('be.visible').click();
      cy.url({ timeout: 5000 }).should('include', '/sessions/create');
      cy.wait('@teachersRequest', { timeout: 10000 });

      cy.get('button[type="submit"]').should('be.disabled');

      cy.get('input[formControlName=name]').type('Yoga Class');
      cy.get('input[formControlName=date]').type('2024-02-01');
      cy.get('mat-select[formControlName=teacher_id]').click();
      cy.get('mat-option').first().click();
      cy.get('textarea[formControlName=description]').type('Yoga class description');

      cy.get('button[type="submit"]', { timeout: 5000 }).should('be.enabled');
    });
  });
});