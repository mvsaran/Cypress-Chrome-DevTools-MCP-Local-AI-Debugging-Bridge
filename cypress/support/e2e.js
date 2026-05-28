// Cypress Support File for E2E Tests
// This file runs before each test file and sets up global utilities

// Import commands.js to get custom commands available in all tests
// import './commands'

// Disable uncaught exception handling for debugging
// Uncomment to see all exceptions thrown in the application
// Cypress.on('uncaught:exception', (err, runnable) => {
//   // Returning false here prevents Cypress from failing the test
//   return false
// })

// Log when each test starts - helpful for debugging with remote debugging
beforeEach(function() {
  // Log the current test title for debugging visibility
  cy.log(`🧪 Starting test: ${this.currentTest.title}`);
});

// Log when each test ends
afterEach(function() {
  cy.log(`✅ Completed test: ${this.currentTest.title}`);
});

// Global error handler for API failures
Cypress.on('uncaught:exception', (err, runnable) => {
  // Log the error for debugging purposes
  console.error('Uncaught Exception:', err);
  
  // Returning false prevents Cypress from failing the test
  // Remove this to fail tests on uncaught exceptions
  return false;
});
