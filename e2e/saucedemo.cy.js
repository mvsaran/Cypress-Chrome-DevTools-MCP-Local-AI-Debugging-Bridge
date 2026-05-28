// SauceDemo E-Commerce Application Tests
// Demonstrates Cypress testing with remote debugging enabled
// 
// HOW REMOTE DEBUGGING WORKS:
// 1. Cypress launches Chrome with --remote-debugging-port=59210
// 2. Chrome DevTools Protocol (CDP) endpoint is available at http://127.0.0.1:59210/json
// 3. MCP client connects to this port to inspect/debug the live Cypress browser session
// 4. You can inspect elements, view network requests, examine console logs in real-time
//
// DEBUGGING TIP: When this test runs, you can use Chrome DevTools via MCP to:
// - Inspect login form elements
// - View network requests for API calls
// - Check console logs and errors
// - Examine product data in the DOM
// - Watch cart state updates in real-time
// - See checkout form validation

describe('SauceDemo E-Commerce Application Tests', () => {
  // Before each test, visit the SauceDemo login page
  beforeEach(() => {
    // Navigate to SauceDemo application
    cy.visit('/', { failOnStatusCode: false });
    
    cy.log('🌐 SauceDemo application loaded');
  });

  it('should display the SauceDemo login page', () => {
    // DEBUGGING: This test verifies the login page loads
    // With remote debugging enabled, you can inspect:
    // - Login form structure and fields
    // - Any error messages displayed
    // - JavaScript framework in use
    
    // Verify login page elements exist
    cy.get('[data-test="username"]').should('be.visible');
    cy.get('[data-test="password"]').should('be.visible');
    cy.get('[data-test="login-button"]').should('be.visible');
    
    cy.log('✅ SauceDemo login page loaded successfully');
  });

  it('should login with valid test credentials', () => {
    // DEBUGGING: This test demonstrates the login flow
    // With remote debugging, observe:
    // - Form input changes
    // - Login button state changes
    // - Page navigation after successful login
    // - Network requests to authentication endpoints

    // Get test credentials from environment config
    const username = Cypress.env('testUser');
    const password = Cypress.env('testPassword');
    
    cy.log(`👤 Using test user: ${username}`);

    // Find and fill username field
    cy.get('[data-test="username"]')
      .should('be.visible')
      .type(username);
    
    cy.log('📝 Username entered');

    // Find and fill password field
    cy.get('[data-test="password"]')
      .should('be.visible')
      .type(password);
    
    cy.log('🔐 Password entered');

    // Click login button
    cy.get('[data-test="login-button"]')
      .should('be.visible')
      .click();
    
    cy.log('🔓 Login button clicked');

    // Verify successful login by checking for inventory page
    cy.get('[data-test="inventory-container"]', { timeout: 10000 })
      .should('exist');
    
    cy.log('✅ Successfully logged in - inventory page displayed');
  });

  it('should display product inventory after login', () => {
    // DEBUGGING: Verify the product catalog loads
    // With MCP, inspect:
    // - Product item structure
    // - Product data (names, prices, descriptions)
    // - Product images and thumbnails
    // - Sorting/filtering options

    const username = Cypress.env('testUser');
    const password = Cypress.env('testPassword');
    
    // Login first
    cy.get('[data-test="username"]').type(username);
    cy.get('[data-test="password"]').type(password);
    cy.get('[data-test="login-button"]').click();

    // Wait for inventory to load
    cy.get('[data-test="inventory-item"]', { timeout: 10000 })
      .should('have.length.greaterThan', 0);
    
    cy.log('📦 Product inventory loaded');

    // Verify product elements exist
    cy.get('[data-test="inventory-item-name"]')
      .first()
      .should('be.visible');
    
    cy.get('[data-test="inventory-item-price"]')
      .first()
      .should('be.visible');
    
    cy.log('✅ Product catalog displayed with names and prices');
  });

  it('should add product to shopping cart', () => {
    // DEBUGGING: Test adding items to cart
    // With remote debugging, observe:
    // - Cart icon state changes
    // - Cart count updates in real-time
    // - Product removal from inventory view
    // - Any loading states or animations

    const username = Cypress.env('testUser');
    const password = Cypress.env('testPassword');
    
    // Login
    cy.get('[data-test="username"]').type(username);
    cy.get('[data-test="password"]').type(password);
    cy.get('[data-test="login-button"]').click();

    // Wait for inventory to load
    cy.get('[data-test="inventory-item"]', { timeout: 10000 });

    // Add first product to cart
    cy.get('[data-test="add-to-cart-sauce-labs-backpack"]')
      .should('be.visible')
      .click();
    
    cy.log('🛒 Product added to cart');

    // Verify cart badge shows 1 item
    cy.get('[data-test="shopping-cart-badge"]')
      .should('have.text', '1');
    
    cy.log('✅ Cart count updated to 1');

    // Add another product
    cy.get('[data-test="add-to-cart-sauce-labs-bike-light"]')
      .should('be.visible')
      .click();
    
    cy.log('🛒 Second product added to cart');

    // Verify cart badge shows 2 items
    cy.get('[data-test="shopping-cart-badge"]')
      .should('have.text', '2');
    
    cy.log('✅ Cart count updated to 2');
  });

  it('should view shopping cart', () => {
    // DEBUGGING: Test cart display
    // With MCP, inspect:
    // - Cart item details and layout
    // - Price calculations and totals
    // - Cart item removal functionality
    // - Quantity adjustments

    const username = Cypress.env('testUser');
    const password = Cypress.env('testPassword');
    
    // Login
    cy.get('[data-test="username"]').type(username);
    cy.get('[data-test="password"]').type(password);
    cy.get('[data-test="login-button"]').click();

    // Add products to cart
    cy.get('[data-test="add-to-cart-sauce-labs-backpack"]')
      .click();
    cy.get('[data-test="add-to-cart-sauce-labs-bike-light"]')
      .click();
    
    cy.log('🛒 Products added to cart');

    // Click cart icon to view cart
    cy.get('[data-test="shopping-cart-link"]')
      .should('be.visible')
      .click();
    
    cy.log('🔍 Opened shopping cart');

    // Verify cart page loaded
    cy.get('[data-test="cart-contents-container"]')
      .should('exist');
    
    // Verify items in cart
    cy.get('[data-test="cart-item"]')
      .should('have.length', 2);
    
    cy.log('✅ Cart displays 2 items correctly');
  });

  it('should proceed to checkout', () => {
    // DEBUGGING: Test checkout flow
    // With remote debugging, observe:
    // - Checkout button functionality
    // - Page navigation to checkout
    // - Form field rendering
    // - Any validation messages

    const username = Cypress.env('testUser');
    const password = Cypress.env('testPassword');
    
    // Login and add products
    cy.get('[data-test="username"]').type(username);
    cy.get('[data-test="password"]').type(password);
    cy.get('[data-test="login-button"]').click();

    cy.get('[data-test="add-to-cart-sauce-labs-backpack"]')
      .click();
    
    cy.log('🛒 Product added to cart');

    // Go to cart
    cy.get('[data-test="shopping-cart-link"]')
      .click();
    
    cy.log('📋 Cart opened');

    // Click checkout button
    cy.get('[data-test="checkout"]')
      .should('be.visible')
      .click();
    
    cy.log('🛒 Checkout button clicked');

    // Verify checkout page loaded
    cy.get('[data-test="checkout-info-container"]')
      .should('exist');
    
    cy.log('✅ Checkout page displayed');
  });

  it('should complete order with valid information', () => {
    // DEBUGGING: Test complete checkout flow
    // With MCP, inspect:
    // - Form field validation
    // - Order summary calculations
    // - Success page confirmation
    // - API calls to process payment

    const username = Cypress.env('testUser');
    const password = Cypress.env('testPassword');
    
    // Login and add product
    cy.get('[data-test="username"]').type(username);
    cy.get('[data-test="password"]').type(password);
    cy.get('[data-test="login-button"]').click();

    cy.get('[data-test="add-to-cart-sauce-labs-backpack"]')
      .click();

    // Go to cart
    cy.get('[data-test="shopping-cart-link"]')
      .click();

    // Proceed to checkout
    cy.get('[data-test="checkout"]')
      .click();
    
    cy.log('📝 Filling checkout form...');

    // Fill checkout information
    cy.get('[data-test="firstName"]')
      .type('John');
    
    cy.get('[data-test="lastName"]')
      .type('Doe');
    
    cy.get('[data-test="postalCode"]')
      .type('12345');
    
    cy.log('✏️ Checkout form filled');

    // Continue to order review
    cy.get('[data-test="continue"]')
      .click();
    
    cy.log('⏭️ Proceeding to order review');

    // Verify order summary
    cy.get('[data-test="checkout-summary-container"]')
      .should('exist');
    
    cy.log('✅ Order summary displayed');

    // Complete order
    cy.get('[data-test="finish"]')
      .click();
    
    cy.log('✅ Order completed');

    // Verify success page
    cy.get('[data-test="checkout-complete-container"]')
      .should('exist');
    
    cy.get('[data-test="complete-header"]')
      .should('contain', 'Thank you');
    
    cy.log('✅ Order confirmation received');
  });

  it('should sort products by price', () => {
    // DEBUGGING: Test product sorting/filtering
    // With remote debugging, observe:
    // - Dropdown menu changes
    // - Product list reordering in real-time
    // - Price comparison between sorted items

    const username = Cypress.env('testUser');
    const password = Cypress.env('testPassword');
    
    // Login
    cy.get('[data-test="username"]').type(username);
    cy.get('[data-test="password"]').type(password);
    cy.get('[data-test="login-button"]').click();

    // Wait for inventory
    cy.get('[data-test="inventory-item"]', { timeout: 10000 });
    
    cy.log('📦 Inventory loaded');

    // Click sort dropdown
    cy.get('[data-test="product-sort-container"]')
      .should('be.visible');
    
    // Select price low to high
    cy.get('[data-test="product-sort-container"]')
      .select('lohi');
    
    cy.log('📊 Sorted by price: low to high');

    // Verify products are sorted
    cy.get('[data-test="inventory-item-price"]')
      .first()
      .invoke('text')
      .then((firstPrice) => {
        cy.get('[data-test="inventory-item-price"]')
          .eq(1)
          .invoke('text')
          .then((secondPrice) => {
            // Extract numeric values and compare
            const first = parseFloat(firstPrice.replace('$', ''));
            const second = parseFloat(secondPrice.replace('$', ''));
            expect(first).to.be.lessThan(second);
            cy.log('✅ Products sorted correctly by price');
          });
      });
  });

  // INTENTIONAL FAILING TEST FOR DEBUGGING DEMONSTRATION
  // This test is designed to fail so you can see how to debug failed tests
  // with remote debugging enabled
  it('should demonstrate debugging a failed test (INTENTIONAL FAILURE)', () => {
    // DEBUGGING TUTORIAL:
    // This test intentionally fails. When it fails:
    // 1. Cypress captures a screenshot of the failure state
    // 2. With remote debugging enabled via MCP, you can:
    //    - Inspect the exact DOM state when the assertion failed
    //    - View what the application rendered
    //    - Check network requests that may have failed
    //    - Examine console errors
    //    - See the application state at the moment of failure

    cy.log('🐛 This test demonstrates debugging with remote debugging enabled');

    const username = Cypress.env('testUser');
    const password = Cypress.env('testPassword');
    
    // Login
    cy.get('[data-test="username"]').type(username);
    cy.get('[data-test="password"]').type(password);
    cy.get('[data-test="login-button"]').click();

    // Add a product
    cy.get('[data-test="add-to-cart-sauce-labs-backpack"]')
      .click();
    
    cy.log('🛒 Product added to cart');

    // This assertion will INTENTIONALLY FAIL
    // Expected: Cart has 5 items (won't happen with just 1 product)
    // Actual: Cart has 1 item
    // This helps demonstrate how to use remote debugging to investigate failures
    cy.get('[data-test="shopping-cart-badge"]')
      .should('have.text', '5');
    
    // If the above fails (which it should), Cypress will:
    // 1. Stop test execution
    // 2. Display the failure message
    // 3. Show the screenshot taken at failure
    // 4. With MCP remote debugging, you can inspect the live session to understand why
    // 5. You can check: actual cart count, DOM state, any JavaScript errors
  });
});
