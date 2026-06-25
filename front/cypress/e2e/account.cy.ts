/// <reference types="cypress" />

describe('Account E2E Tests', () => {
  
  // FONCTION DE LOGIN AVEC SESSION STOCKEE
  

  const loginAsUser = (userData: any) => {
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 200,
      body: userData
    }).as('loginRequest');

    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: []
    }).as('sessionsRequest');

    cy.visit('/login');
    cy.get('input[formControlName=email]').type(userData.username);
    cy.get('input[formControlName=password]').type('password123');
    cy.get('button[type="submit"]').click();
    cy.wait('@loginRequest');
    cy.wait('@sessionsRequest');
    cy.url().should('include', '/sessions');

    cy.window().then((win) => {
      win.localStorage.setItem('sessionInformation', JSON.stringify({
        id: userData.id,
        username: userData.username,
        firstName: userData.firstName,
        lastName: userData.lastName,
        admin: userData.admin,
        token: userData.token,
        type: userData.type
      }));
    });
  };

  
  // FONCTION POUR ALLER SUR /me


  const goToMe = (userId: number, userData: any) => {
    cy.intercept('GET', `/api/user/${userId}`, {
      statusCode: 200,
      body: userData
    }).as('userRequest');

    cy.contains('Account', { timeout: 10000 }).click();
    cy.url().should('include', '/me');
    cy.wait('@userRequest', { timeout: 10000 });
  };

 
  // TEST 1: AFFICHAGE DES INFOS UTILISATEUR
  

  it('should display user information correctly', () => {
    const userData = {
      id: 1,
      username: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'fake-jwt-token',
      type: 'Bearer'
    };

    loginAsUser(userData);

    goToMe(1, {
      id: 1,
      email: 'test@test.com',
      lastName: 'Doe',
      firstName: 'John',
      admin: false,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-15T00:00:00.000Z'
    });

    cy.contains('Name: John DOE').should('be.visible');
    cy.contains('Email: test@test.com').should('be.visible');
  });

 
  // TEST 2: ADMIN BADGE
  

  it('should display admin badge for admin user', () => {
    const userData = {
      id: 2,
      username: 'admin@test.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'fake-jwt-token',
      type: 'Bearer'
    };

    loginAsUser(userData);

    goToMe(2, {
      id: 2,
      email: 'admin@test.com',
      lastName: 'User',
      firstName: 'Admin',
      admin: true,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-15T00:00:00.000Z'
    });

    cy.contains('You are admin').should('be.visible');
    cy.contains('Delete my account').should('not.exist');
  });

  
  // TEST 3: BOUTON DELETE POUR NON-ADMIN
  

  it('should show delete button for non-admin user', () => {
    const userData = {
      id: 1,
      username: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'fake-jwt-token',
      type: 'Bearer'
    };

    loginAsUser(userData);

    goToMe(1, {
      id: 1,
      email: 'test@test.com',
      lastName: 'Doe',
      firstName: 'John',
      admin: false,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-15T00:00:00.000Z'
    });

    // Le bouton a le texte "Detail" 
    cy.contains('Delete my account').should('be.visible');
    cy.get('button[color="warn"]').should('be.visible');
  });

 
  // TEST 4: SUPPRESSION DU COMPTE - CORRIGÉ
  

  it('should delete user account', () => {
    const userData = {
      id: 1,
      username: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'fake-jwt-token',
      type: 'Bearer'
    };

    loginAsUser(userData);

    goToMe(1, {
      id: 1,
      email: 'test@test.com',
      lastName: 'Doe',
      firstName: 'John',
      admin: false,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-15T00:00:00.000Z'
    });

    cy.intercept('DELETE', '/api/user/1', {
      statusCode: 200,
      body: {}
    }).as('deleteRequest');

    cy.on('window:confirm', () => true);

    //  Cliquer sur le bouton avec le texte "Detail"
    cy.get('button[color="warn"]').click();
    cy.wait('@deleteRequest', { timeout: 10000 });

    cy.contains('Your account has been deleted !').should('be.visible');
    cy.url().should('include', '/');
  });

  
  // TEST 5: ANNULATION SUPPRESSION
 

  it('should cancel delete when user cancels confirmation', () => {
    const userData = {
      id: 1,
      username: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'fake-jwt-token',
      type: 'Bearer'
    };

    loginAsUser(userData);

    goToMe(1, {
      id: 1,
      email: 'test@test.com',
      lastName: 'Doe',
      firstName: 'John',
      admin: false,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-15T00:00:00.000Z'
    });

    cy.on('window:confirm', () => false);
    cy.get('button[color="warn"]').click();

    cy.url().should('include', '/me');
    cy.contains('Name: John DOE').should('be.visible');
  });

  
  // TEST 6: ERREUR SUPPRESSION - CORRIGÉ
  

  it('should handle delete error', () => {
    const userData = {
      id: 1,
      username: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'fake-jwt-token',
      type: 'Bearer'
    };

    loginAsUser(userData);

    goToMe(1, {
      id: 1,
      email: 'test@test.com',
      lastName: 'Doe',
      firstName: 'John',
      admin: false,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-15T00:00:00.000Z'
    });

    cy.intercept('DELETE', '/api/user/1', {
      statusCode: 500,
      body: { message: 'Server error' }
    }).as('deleteRequest');

    cy.on('window:confirm', () => true);
    cy.get('button[color="warn"]').click();
    cy.wait('@deleteRequest', { timeout: 10000 });

    cy.contains('Error deleting account').should('be.visible');
  });

  
  // TEST 7: NAVIGATION RETOUR 
  

  it('should navigate back to previous page', () => {
    const userData = {
      id: 1,
      username: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'fake-jwt-token',
      type: 'Bearer'
    };

    loginAsUser(userData);

    // Aller sur sessions puis sur me
    cy.visit('/sessions');

    goToMe(1, {
      id: 1,
      email: 'test@test.com',
      lastName: 'Doe',
      firstName: 'John',
      admin: false,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-15T00:00:00.000Z'
    });

    cy.get('button[mat-icon-button]').click();
    cy.url({ timeout: 5000 }).should('include', '/sessions');
  });

  
  // TEST 8: REDIRECTION SANS AUTH
  

  it('should redirect to login if userId is not available', () => {
    cy.visit('/me');
    cy.url().should('include', '/login');
  });

  
  // TEST 9: REDIRECTION SESSION EXPIRÉE
  

  it('should redirect to login if session is expired', () => {
    const userData = {
      id: 1,
      username: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'fake-jwt-token',
      type: 'Bearer'
    };

    loginAsUser(userData);

    cy.window().then((win) => {
      win.localStorage.removeItem('sessionInformation');
    });

    cy.visit('/me');
    cy.url().should('include', '/login');
  });

  
  // TEST 10: ERREUR CHARGEMENT USER
  

  it('should handle user fetch error', () => {
    const userData = {
      id: 1,
      username: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'fake-jwt-token',
      type: 'Bearer'
    };

    loginAsUser(userData);

    cy.intercept('GET', '/api/user/1', {
      statusCode: 404,
      body: { message: 'User not found' }
    }).as('userRequest');

    cy.contains('Account', { timeout: 10000 }).click();
    cy.url().should('include', '/me');
    cy.wait('@userRequest', { timeout: 10000 });

    cy.contains('Error loading user profile').should('be.visible');
  });

  
  // TEST 11: ERREUR RÉSEAU
  

  it('should handle network error when fetching user', () => {
    const userData = {
      id: 1,
      username: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'fake-jwt-token',
      type: 'Bearer'
    };

    loginAsUser(userData);

    cy.intercept('GET', '/api/user/1', {
      forceNetworkError: true
    }).as('userRequest');

    cy.contains('Account', { timeout: 10000 }).click();
    cy.url().should('include', '/me');
    cy.wait('@userRequest', { timeout: 10000 });

    cy.contains('Error loading user profile').should('be.visible');
  });

  
  // TEST 12: DÉCONNEXION - CORRIGÉ
  

  it('should logout and redirect to home after account deletion', () => {
    const userData = {
      id: 1,
      username: 'test@test.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'fake-jwt-token',
      type: 'Bearer'
    };

    loginAsUser(userData);

    goToMe(1, {
      id: 1,
      email: 'test@test.com',
      lastName: 'Doe',
      firstName: 'John',
      admin: false,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-15T00:00:00.000Z'
    });

    cy.intercept('DELETE', '/api/user/1', {
      statusCode: 200,
      body: {}
    }).as('deleteRequest');

    cy.on('window:confirm', () => true);
    cy.get('button[color="warn"]').click();
    cy.wait('@deleteRequest', { timeout: 10000 });

    cy.contains('Your account has been deleted !').should('be.visible');
    cy.url().should('include', '/');

    // Vérifier la déconnexion
    cy.visit('/me');
    cy.url().should('include', '/login');
  });
});