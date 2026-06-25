describe('Session Detail E2E Tests', () => {
  beforeEach(() => {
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
          users: [1, 2],
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z'
        }
      ]
    }).as('sessionsRequest');

    cy.visit('/login');
    cy.get('input[formControlName=email]').type('admin@test.com');
    cy.get('input[formControlName=password]').type('password123');
    cy.get('button[type="submit"]').click();
    cy.wait('@loginRequest');

    cy.url().should('include', '/sessions');
  });




  it('should display Delete button for admin user', () => {
    cy.wait('@sessionsRequest');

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

    cy.contains('Yoga Class').should('be.visible');
    cy.contains('Detail').click();
    cy.wait('@detailRequest');
    cy.wait('@teacherRequest');

    cy.contains('Delete').should('be.visible');
  });




  
  it('should delete session when Delete button is clicked', () => {
    cy.wait('@sessionsRequest');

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

    cy.contains('Yoga Class').should('be.visible');
    cy.contains('Detail').click();
    cy.wait('@detailRequest');
    cy.wait('@teacherRequest');

    cy.intercept('DELETE', '/api/session/1', {
      statusCode: 200,
      body: {}
    }).as('deleteRequest');

    cy.on('window:confirm', () => true);

    cy.contains('Delete').click();
    cy.wait('@deleteRequest');

    cy.contains('Session deleted !').should('be.visible');
    cy.url().should('include', '/sessions');
  });
});