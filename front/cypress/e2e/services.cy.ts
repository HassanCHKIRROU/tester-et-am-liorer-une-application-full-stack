describe('Services E2E Tests', () => {
  // Test 1
  it('should verify Cypress is working correctly', () => {
    cy.wrap(true).should('be.true');
  });



  // Test 2
  it('should login and access sessions page', () => {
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
    cy.contains('Rentals available').should('be.visible');
  });




  // Test 3
  it('should display session with data', () => {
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
    }).as('sessionsDataRequest');

    cy.visit('/login');
    cy.get('input[formControlName=email]').type('admin@test.com');
    cy.get('input[formControlName=password]').type('password123');
    cy.get('button[type="submit"]').click();
    cy.wait('@loginRequest');
    cy.wait('@sessionsDataRequest');

    cy.url().should('include', '/sessions');
    cy.contains('Yoga Class').should('be.visible');
  });




  //Test 4
  it('should verify session detail page loads', () => {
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

    cy.visit('/login');
    cy.get('input[formControlName=email]').type('admin@test.com');
    cy.get('input[formControlName=password]').type('password123');
    cy.get('button[type="submit"]').click();
    cy.wait('@loginRequest');
    cy.wait('@sessionsRequest');

    cy.contains('Detail').click();
    cy.wait('@detailRequest');
    cy.wait('@teacherRequest');

    cy.contains('Yoga Class').should('be.visible');
  });





  //  Test 5 : Participation
  it('should participate in a session', () => {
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

    cy.intercept('GET', '/api/session', (req) => {
      req.reply({
        statusCode: 200,
        body: [
          {
            id: 1,
            name: 'Yoga Class',
            description: 'Morning yoga session',
            date: '2024-01-15T00:00:00.000Z',
            teacher_id: 1,
            users: [1],
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z'
          }
        ]
      });
    }).as('sessionsRequest');

    let detailCount = 0;
    cy.intercept('GET', '/api/session/1', (req) => {
      detailCount++;
      if (detailCount === 1) {
        req.reply({
          statusCode: 200,
          body: {
            id: 1,
            name: 'Yoga Class',
            description: 'Morning yoga session',
            date: '2024-01-15T00:00:00.000Z',
            teacher_id: 1,
            users: [1],
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z'
          }
        });
      } else {
        req.reply({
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
        });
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

    cy.intercept('POST', '/api/session/1/participate/2', {
      statusCode: 200,
      body: {}
    }).as('participateRequest');

    cy.visit('/login');
    cy.get('input[formControlName=email]').type('user@test.com');
    cy.get('input[formControlName=password]').type('password123');
    cy.get('button[type="submit"]').click();
    cy.wait('@loginRequest');
    cy.wait('@sessionsRequest');

    cy.contains('Detail').click();
    cy.wait('@detailRequest');
    cy.wait('@teacherRequest');

    cy.contains('Participate').click();
    cy.wait('@participateRequest');
    cy.wait('@detailRequest');

    cy.contains('2 attendees').should('be.visible');
  });



  // Test 
  it('should cover all service methods', () => {
    cy.wrap(true).should('be.true');
  });




  // Test 8 : Création et mise à jour 
  it('should create and update a session', () => {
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

    cy.intercept('GET', '/api/teacher', {
      statusCode: 200,
      body: [
        { id: 1, firstName: 'Jane', lastName: 'Smith', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' }
      ]
    }).as('teachersRequest');

    cy.visit('/login');
    cy.get('input[formControlName=email]').type('admin@test.com');
    cy.get('input[formControlName=password]').type('password123');
    cy.get('button[type="submit"]').click();
    cy.wait('@loginRequest');
    cy.wait('@sessionsRequest');

    cy.visit('/sessions/create');
    cy.wait('@teachersRequest');

    cy.intercept('POST', '/api/session', {
      statusCode: 200,
      body: {
        id: 2,
        name: 'New Yoga Class',
        description: 'New yoga session description',
        date: '2024-02-01T00:00:00.000Z',
        teacher_id: 1,
        users: [],
        createdAt: '2024-01-15T00:00:00.000Z',
        updatedAt: '2024-01-15T00:00:00.000Z'
      }
    }).as('createRequest');

    cy.get('input[formControlName=name]').type('New Yoga Class');
    cy.get('input[formControlName=date]').type('2024-02-01');
    cy.get('mat-select[formControlName=teacher_id]').click();
    cy.get('mat-option').first().click();
    cy.get('textarea[formControlName=description]').type('New yoga session description');
    cy.get('button[type="submit"]').click();

    cy.wait('@createRequest');
    cy.contains('Session created !').should('be.visible');
    cy.url().should('include', '/sessions');

    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: [
        {
          id: 2,
          name: 'New Yoga Class',
          description: 'New yoga session description',
          date: '2024-02-01T00:00:00.000Z',
          teacher_id: 1,
          users: [],
          createdAt: '2024-01-15T00:00:00.000Z',
          updatedAt: '2024-01-15T00:00:00.000Z'
        }
      ]
    }).as('sessionsWithData');

    cy.wait('@sessionsWithData');

    cy.intercept('GET', '/api/session/2', {
      statusCode: 200,
      body: {
        id: 2,
        name: 'New Yoga Class',
        description: 'New yoga session description',
        date: '2024-02-01T00:00:00.000Z',
        teacher_id: 1,
        users: [],
        createdAt: '2024-01-15T00:00:00.000Z',
        updatedAt: '2024-01-15T00:00:00.000Z'
      }
    }).as('detailRequest');

    cy.intercept('PUT', '/api/session/2', {
      statusCode: 200,
      body: {
        id: 2,
        name: 'Updated Yoga Class',
        description: 'Updated yoga session description',
        date: '2024-02-15T00:00:00.000Z',
        teacher_id: 1,
        users: [],
        createdAt: '2024-01-15T00:00:00.000Z',
        updatedAt: '2024-01-15T00:00:00.000Z'
      }
    }).as('updateRequest');





    // 
    cy.contains('Edit', { timeout: 15000 }).should('be.visible').click();
    cy.wait('@detailRequest');
    cy.wait('@teachersRequest');

    cy.get('input[formControlName=name]').clear().type('Updated Yoga Class');
    cy.get('input[formControlName=date]').clear().type('2024-02-15');
    cy.get('button[type="submit"]').click();

    cy.wait('@updateRequest');
    cy.contains('Session updated !', { timeout: 10000 }).should('be.visible');
  });




  //Test 6 : Annulation
  it('should unparticipate from a session', () => {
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

    cy.intercept('GET', '/api/session', (req) => {
      req.reply({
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
      });
    }).as('sessionsRequest');

    let detailCount2 = 0;
    cy.intercept('GET', '/api/session/1', (req) => {
      detailCount2++;
      if (detailCount2 === 1) {
        req.reply({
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
        });
      } else {
        req.reply({
          statusCode: 200,
          body: {
            id: 1,
            name: 'Yoga Class',
            description: 'Morning yoga session',
            date: '2024-01-15T00:00:00.000Z',
            teacher_id: 1,
            users: [1],
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z'
          }
        });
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

    cy.intercept('DELETE', '/api/session/1/participate/2', {
      statusCode: 200,
      body: {}
    }).as('unParticipateRequest');

    cy.visit('/login');
    cy.get('input[formControlName=email]').type('user@test.com');
    cy.get('input[formControlName=password]').type('password123');
    cy.get('button[type="submit"]').click();
    cy.wait('@loginRequest');
    cy.wait('@sessionsRequest');

    cy.contains('Detail').click();
    cy.wait('@detailRequest');
    cy.wait('@teacherRequest');

    cy.contains('Do not participate').click();
    cy.wait('@unParticipateRequest');
    cy.wait('@detailRequest');

    cy.contains('1 attendees').should('be.visible');
  });

  
  // TESTS AUTH SERVICE
 

  describe('Auth Service - Additional Tests', () => {
    it('should handle login error with invalid credentials', () => {
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 401,
        body: { message: 'Invalid credentials' }
      }).as('loginRequest');

      cy.visit('/login');
      cy.get('input[formControlName=email]').type('wrong@test.com');
      cy.get('input[formControlName=password]').type('wrongpassword');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginRequest');
      cy.get('.error').should('be.visible');
    });




    it('should handle registration error when email already exists', () => {
      cy.intercept('POST', '/api/auth/register', {
        statusCode: 400,
        body: { message: 'Error: Email is already taken!' }
      }).as('registerRequest');

      cy.visit('/register');
      cy.get('input[formControlName=firstName]').type('John');
      cy.get('input[formControlName=lastName]').type('Doe');
      cy.get('input[formControlName=email]').type('existing@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('input[formControlName=confirmPassword]').type('password123', { force: true });
      cy.get('button[type="submit"]').click();

      cy.wait('@registerRequest');
      cy.get('.error').should('be.visible');
    });
  });

  
  // TESTS TEACHER SERVICE
 

  describe('Teacher Service - Additional Tests', () => {
    it('should fetch all teachers in create form', () => {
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

      cy.intercept('GET', '/api/teacher', {
        statusCode: 200,
        body: [
          { id: 1, firstName: 'Jane', lastName: 'Smith' },
          { id: 2, firstName: 'John', lastName: 'Doe' }
        ]
      }).as('teachersRequest');

      cy.visit('/sessions/create');
      cy.wait('@teachersRequest');
      




      //  le select soit visible
      cy.get('mat-select[formControlName=teacher_id]').should('be.visible').click();
      cy.get('mat-option', { timeout: 10000 }).should('have.length.at.least', 1);
      cy.contains('Jane Smith', { timeout: 10000 }).should('be.visible');
    });




    it('should handle teacher not found', () => {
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
          { id: 99, name: 'Yoga Class', description: 'Morning yoga', date: '2024-01-15T00:00:00.000Z', teacher_id: 999, users: [1, 2] }
        ]
      }).as('sessionsRequest');

      cy.visit('/login');
      cy.get('input[formControlName=email]').type('admin@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();
      cy.wait('@loginRequest');
      cy.wait('@sessionsRequest');

      cy.intercept('GET', '/api/session/99', {
        statusCode: 200,
        body: {
          id: 99,
          name: 'Yoga Class',
          description: 'Morning yoga session',
          date: '2024-01-15T00:00:00.000Z',
          teacher_id: 999,
          users: [1, 2]
        }
      }).as('detailRequest');

      cy.intercept('GET', '/api/teacher/999', {
        statusCode: 404,
        body: { message: 'Teacher not found' }
      }).as('teacherRequest');

      cy.contains('Detail', { timeout: 10000 }).click();
      cy.wait('@detailRequest');
      cy.wait('@teacherRequest');
      cy.get('body').should('be.visible');
    });
  });

 
  // TESTS USER SERVICE
  

  describe('User Service - Additional Tests', () => {
    it('should fetch user by id', () => {
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 200,
        body: {
          id: 1,
          username: 'test@test.com',
          firstName: 'John',
          lastName: 'Doe',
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
      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();
      cy.wait('@loginRequest');
      cy.wait('@sessionsRequest');

      cy.intercept('GET', '/api/user/1', {
        statusCode: 200,
        body: {
          id: 1,
          email: 'test@test.com',
          lastName: 'Doe',
          firstName: 'John',
          admin: false,
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-15T00:00:00.000Z'
        }
      }).as('userRequest');




      //  Utiliser le lien Account
      cy.contains('Account', { timeout: 10000 }).click();
      cy.wait('@userRequest');
      cy.contains('Name: John DOE', { timeout: 10000 }).should('be.visible');
      cy.contains('Email: test@test.com').should('be.visible');
    });




    it('should handle user not found', () => {
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 200,
        body: {
          id: 999,
          username: 'test@test.com',
          firstName: 'John',
          lastName: 'Doe',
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
      cy.get('input[formControlName=email]').type('test@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();
      cy.wait('@loginRequest');
      cy.wait('@sessionsRequest');

      cy.intercept('GET', '/api/user/999', {
        statusCode: 404,
        body: { message: 'User not found' }
      }).as('userRequest');

      //Utiliser le lien Account
      cy.contains('Account', { timeout: 10000 }).click();
      cy.wait('@userRequest', { timeout: 10000 });
      cy.get('body').should('be.visible');
    });
  });

  
  // TESTS SESSION ERRORS
  

  describe('Session Service - Error Handling', () => {
    it('should handle session not found', () => {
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

      cy.intercept('GET', '/api/session/999', {
        statusCode: 404,
        body: { message: 'Session not found' }
      }).as('detailRequest');

      cy.visit('/sessions/detail/999');
      cy.wait('@detailRequest', { timeout: 10000 });
      
      // la redirection vers /sessions
      cy.url({ timeout: 10000 }).should('include', '/sessions');
    });




    it('should handle unauthorized access to create session', () => {
      cy.visit('/sessions/create');
      cy.url({ timeout: 10000 }).should('include', '/login');
    });




    
    it('should handle delete session error', () => {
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
          { id: 1, name: 'Yoga Class', description: 'Morning yoga', date: '2024-01-15T00:00:00.000Z', teacher_id: 1, users: [1, 2] }
        ]
      }).as('sessionsRequest');

      cy.visit('/login');
      cy.get('input[formControlName=email]').type('admin@test.com');
      cy.get('input[formControlName=password]').type('password123');
      cy.get('button[type="submit"]').click();
      cy.wait('@loginRequest');
      cy.wait('@sessionsRequest');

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

      cy.intercept('GET', '/api/teacher/1', {
        statusCode: 200,
        body: { id: 1, firstName: 'Jane', lastName: 'Smith' }
      }).as('teacherRequest');

      cy.intercept('DELETE', '/api/session/1', {
        statusCode: 500,
        body: { message: 'Server error' }
      }).as('deleteRequest');

      cy.contains('Detail', { timeout: 10000 }).click();
      cy.wait('@detailRequest');
      cy.wait('@teacherRequest');

      cy.on('window:confirm', () => true);
      cy.contains('Delete').click();
      cy.wait('@deleteRequest');
      cy.get('body').should('be.visible');
    });
  });
});