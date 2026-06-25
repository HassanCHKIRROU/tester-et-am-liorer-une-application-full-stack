//
describe('Not Found E2E Tests', () => {
  it('should display not found page for invalid route', () => {
    cy.visit('/invalid-route');
    cy.contains('Page not found !').should('be.visible');
  });



  
  it('should display not found page for non-existent session', () => {
    cy.visit('/sessions/detail/9999');
    cy.contains('Page not found !').should('be.visible');
  });
});