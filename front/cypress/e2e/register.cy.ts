describe('Register E2E Tests', () => {
  beforeEach(() => {
    cy.visit('/register');
  });



  describe('Successful registration', () => {
    it('should register successfully with valid data', () => {
      cy.intercept('POST', '/api/auth/register', {
        statusCode: 200,
        body: {}
      }).as('registerRequest');

      cy.get('input[formControlName=firstName]').type('John');
      cy.get('input[formControlName=lastName]').type('Doe');
      cy.get('input[formControlName=email]').type('john.doe@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('input[formControlName=confirmPassword]').type('password123', { force: true });
      cy.get('button[type="submit"]').click();

      cy.wait('@registerRequest');

      cy.url().should('include', '/login');
      cy.contains('Registration successful! Please login.').should('be.visible');
    });
  });




  describe('Registration errors', () => {
    it('should show error when email already exists', () => {
      cy.intercept('POST', '/api/auth/register', {
        statusCode: 400,
        body: {
          message: 'Error: Email is already taken!'
        }
      }).as('registerRequest');

      cy.get('input[formControlName=firstName]').type('John');
      cy.get('input[formControlName=lastName]').type('Doe');
      cy.get('input[formControlName=email]').type('existing@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('input[formControlName=confirmPassword]').type('password123', { force: true });
      cy.get('button[type="submit"]').click();

      cy.wait('@registerRequest');

      cy.get('.error').should('be.visible');
      cy.get('.error').should('contain', 'An error occurred');
    });




    it('should show validation errors when fields are empty', () => {
      cy.get('button[type="submit"]').should('be.disabled');

      cy.get('input[formControlName=firstName]').type('John');
      cy.get('button[type="submit"]').should('be.disabled');

      cy.get('input[formControlName=lastName]').type('Doe');
      cy.get('button[type="submit"]').should('be.disabled');

      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('button[type="submit"]').should('be.disabled');

      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').should('be.disabled');

      cy.get('input[formControlName=confirmPassword]').type('password123', { force: true });
      cy.get('button[type="submit"]').should('be.enabled');
    });




    it('should show error when passwords do not match', () => {
      cy.get('input[formControlName=firstName]').type('John');
      cy.get('input[formControlName=lastName]').type('Doe');
      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('input[formControlName=password]').type('password123');
      
      cy.get('input[formControlName=confirmPassword]').type('different', { force: true });
      cy.get('input[formControlName=email]').click();
      
      cy.get('button[type="submit"]').should('be.disabled');
      cy.contains('Passwords do not match').should('be.visible');
    });




    it('should show error when email format is invalid', () => {
      cy.get('input[formControlName=firstName]').type('John');
      cy.get('input[formControlName=lastName]').type('Doe');
      cy.get('input[formControlName=email]').type('invalid-email');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('input[formControlName=confirmPassword]').type('password123', { force: true });
      
      cy.get('button[type="submit"]').should('be.disabled');
    });

    // 



    it('should show error when password is too short', () => {
      cy.get('input[formControlName=firstName]').type('John');
      cy.get('input[formControlName=lastName]').type('Doe');
      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('input[formControlName=password]').type('123');
      cy.get('input[formControlName=confirmPassword]').type('123', { force: true });
      
      cy.get('button[type="submit"]').should('be.disabled');
    });



    it('should show error when first name is too short', () => {
      cy.get('input[formControlName=firstName]').type('Jo');
      cy.get('input[formControlName=lastName]').type('Doe');
      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('input[formControlName=confirmPassword]').type('password123', { force: true });
      
      cy.get('button[type="submit"]').should('be.disabled');
    });




    it('should show error when last name is too short', () => {
      cy.get('input[formControlName=firstName]').type('John');
      cy.get('input[formControlName=lastName]').type('Do');
      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('input[formControlName=confirmPassword]').type('password123', { force: true });
      
      cy.get('button[type="submit"]').should('be.disabled');
    });




    it('should show error when network fails', () => {
      cy.intercept('POST', '/api/auth/register', {
        forceNetworkError: true
      }).as('registerRequest');

      cy.get('input[formControlName=firstName]').type('John');
      cy.get('input[formControlName=lastName]').type('Doe');
      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('input[formControlName=confirmPassword]').type('password123', { force: true });
      cy.get('button[type="submit"]').click();

      cy.wait('@registerRequest');

      cy.get('.error').should('be.visible');
    });
  });





  describe('Navigation', () => {
    it('should navigate to login page', () => {
      cy.contains('Login').click();
      cy.url().should('include', '/login');
    });




    it('should load login page directly', () => {
      cy.visit('/login');
      cy.url().should('include', '/login');
      cy.get('input[formControlName=email]').should('be.visible');
      cy.get('input[formControlName=password]').should('be.visible');
    });
  });




  describe('Redirect protection', () => {
    it('should allow access to register page without auth', () => {
      cy.visit('/register');
      cy.url().should('include', '/register');
      cy.get('input[formControlName=firstName]').should('be.visible');
    });



    
    it('should redirect to sessions when already logged in', () => {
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

      cy.visit('/login');
      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();
      cy.wait('@loginRequest');
      cy.wait('@sessionsRequest');

      cy.visit('/register');
      cy.url().should('include', '/sessions');
    });
  });
});