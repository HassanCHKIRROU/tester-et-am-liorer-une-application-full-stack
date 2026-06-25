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
  });



  
  describe('Navigation', () => {
    it('should navigate to register page', () => {
      cy.contains('Register').click();
      cy.url().should('include', '/register');
    });
  });
});