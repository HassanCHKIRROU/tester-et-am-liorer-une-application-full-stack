///<reference types="cypress" />

describe('Session List E2E Tests', () => {
  beforeEach(() => {
    //  Intercepter la requête de login
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 200,
      body: {
        id: 1,
        username: 'admin@test.com',
        firstName: 'Admin',
        lastName: 'User',
        admin: true,
        token: 'fake-jwt-token-12345',
        type: 'Bearer'
      }
    }).as('loginRequest');

    //  Intercepter la requête des sessions APRÈS le login
    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: [
        {
          id: 1,
          name: 'Yoga Class',
          description: 'Morning yoga session',
          date: '2024-01-15T00:00:00.000Z',
          teacher_id: 1,
          users: [1, 2],
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z'
        }
      ]
    }).as('sessionsRequest');

    //  Se connecter via l'interface
    cy.visit('/login');
    cy.get('input[formControlName=email]').type('admin@test.com');
    cy.get('input[formControlName=password]').type('password123');
    cy.get('button[type="submit"]').click();
    cy.wait('@loginRequest');

    //  Vérifier que la redirection vers /sessions a eu lieu
    cy.url().should('include', '/sessions');
  });




  it('should display list of sessions', () => {
    //  Maintenant la requête GET /api/session est interceptée
    cy.wait('@sessionsRequest');

    // Vérifier que les sessions sont affichées
    cy.contains('Yoga Class').should('be.visible');
  });

  it('should display Create button for admin user', () => {
    cy.wait('@sessionsRequest');
    cy.contains('Create').should('be.visible');
  });




  
  it('should navigate to session detail', () => {
    cy.wait('@sessionsRequest');

    // Intercepter le détail
    cy.intercept('GET', '/api/session/1', {
      statusCode: 200,
      body: {
        id: 1,
        name: 'Yoga Class',
        description: 'Morning yoga session',
        date: '2024-01-15T00:00:00.000Z',
        teacher_id: 1,
        users: [1, 2],
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }
    }).as('detailRequest');

    cy.intercept('GET', '/api/teacher/1', {
      statusCode: 200,
      body: {
        id: 1,
        firstName: 'Jane',
        lastName: 'Smith',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }
    }).as('teacherRequest');

    cy.contains('Detail').click();
    cy.wait('@detailRequest');
    cy.wait('@teacherRequest');

    cy.contains('Yoga Class').should('be.visible');
  });
});