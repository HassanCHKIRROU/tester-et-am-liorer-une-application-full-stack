describe('Login E2E Tests', () => {
  beforeEach(() => {
    cy.visit('/login');
  });

  describe('Successful login', () => {
    it('should login successfully with valid credentials', () => {
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 200,
        body: {
          id: 1,
          username: 'test@test.com',
          firstName: 'John',
          lastName: 'Doe',
          admin: true,
          token: 'fake-jwt-token',
          type: 'Bearer'
        }
      }).as('loginRequest');

      cy.intercept('GET', '/api/session', {
        statusCode: 200,
        body: []
      }).as('sessionsRequest');

      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginRequest');
      cy.wait('@sessionsRequest');

      cy.url().should('include', '/sessions');
    });





    it('should redirect to sessions when admin user logs in', () => {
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

      cy.get('input[formControlName=email]').type('admin@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginRequest');
      cy.wait('@sessionsRequest');

      cy.url().should('include', '/sessions');
      cy.contains('Create').should('be.visible');
    });




    // Login non-admin 
    it('should not show Create button for non-admin user', () => {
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

      cy.get('input[formControlName=email]').type('user@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginRequest');
      cy.wait('@sessionsRequest');

      cy.url().should('include', '/sessions');
      cy.contains('Create').should('not.exist');
    });




// Vérifier que le token est stocké
    it('should store token in localStorage after login', () => {
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 200,
        body: {
          id: 1,
          username: 'test@test.com',
          firstName: 'John',
          lastName: 'Doe',
          admin: true,
          token: 'fake-jwt-token',
          type: 'Bearer'
        }
      }).as('loginRequest');

      cy.intercept('GET', '/api/session', {
        statusCode: 200,
        body: []
      }).as('sessionsRequest');

      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginRequest');
      cy.wait('@sessionsRequest');

      cy.window().its('localStorage').invoke('getItem', 'token').should('eq', 'fake-jwt-token');
    });
  });





  describe('Login errors', () => {
    it('should show error with invalid credentials', () => {
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 401,
        body: {
          message: 'Invalid credentials'
        }
      }).as('loginRequest');

      cy.get('input[formControlName=email]').type('wrong@test.com');
      cy.get('input[formControlName=password]').type('wrongpassword');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginRequest');

      cy.get('.error').should('be.visible');
      cy.get('.error').should('contain', 'An error occurred');
    });





    // Email inexistant
    it('should show error when email does not exist', () => {
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 401,
        body: {
          message: 'Invalid credentials'
        }
      }).as('loginRequest');

      cy.get('input[formControlName=email]').type('nonexistent@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginRequest');

      cy.get('.error').should('be.visible');
      cy.get('.error').should('contain', 'An error occurred');
    });




    it('should show validation error when email is empty', () => {
      cy.get('input[formControlName=email]').should('be.visible');
      cy.get('button[type="submit"]').should('be.disabled');

      cy.get('input[formControlName=password]').type('password123');
      
      cy.get('button[type="submit"]').should('be.disabled');
    });





    it('should show validation error when password is empty', () => {
      cy.get('input[formControlName=email]').type('test@test.com');
      
      cy.get('button[type="submit"]').should('be.disabled');
    });





    it('should show validation error when email format is invalid', () => {
      cy.get('input[formControlName=email]').type('invalid-email');
      cy.get('input[formControlName=password]').type('password123');
      
      cy.get('button[type="submit"]').should('be.disabled');
    });



    //  Bouton submit désactivé quand formulaire invalide
    it('should keep submit button disabled when form is invalid', () => {
      cy.get('button[type="submit"]').should('be.disabled');
      
      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('button[type="submit"]').should('be.disabled');
      
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').should('be.enabled');
    });



    //  Erreur réseau
    it('should show error when network fails', () => {
      cy.intercept('POST', '/api/auth/login', {
        forceNetworkError: true
      }).as('loginRequest');

      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginRequest');

      cy.get('.error').should('be.visible');
    });
  });



  describe('Navigation', () => {
    it('should navigate to register page', () => {
      cy.contains('Register').click();
      cy.url().should('include', '/register');
    });



    // Navigation directe vers login
    it('should navigate to login page when clicking Login link', () => {
      cy.visit('/register');
      cy.contains('Login').click();
      cy.url().should('include', '/login');
    });




    //  Navigation directe vers /login
    it('should load login page directly', () => {
      cy.visit('/login');
      cy.url().should('include', '/login');
      cy.get('input[formControlName=email]').should('be.visible');
      cy.get('input[formControlName=password]').should('be.visible');
    });
  });



  describe('Redirect protection', () => {
    //  Redirection depuis page protégée
    it('should redirect to login when accessing protected page without auth', () => {
      cy.visit('/sessions');
      cy.url().should('include', '/login');
    });




    //  Redirection depuis /me
    it('should redirect to login when accessing /me without auth', () => {
      cy.visit('/me');
      cy.url().should('include', '/login');
    });



    
    //  Redirection depuis /sessions/create
    it('should redirect to login when accessing /sessions/create without auth', () => {
      cy.visit('/sessions/create');
      cy.url().should('include', '/login');
    });
  });
});