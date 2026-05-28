// Cypress Configuration with Remote Debugging Support
// This configuration enables the Chrome DevTools Protocol (CDP) remote debugging
// which allows external MCP-compatible clients to inspect and debug the live browser session

const { defineConfig } = require('cypress');

module.exports = defineConfig({
  // E2E Testing Configuration
  e2e: {
    // Base URL for application under test
    // Using SauceDemo - an e-commerce demo site for testing
    // Features: Login, product catalog, shopping cart, checkout
    baseUrl: 'https://www.saucedemo.com',

    // Setup plugins and browser launch customization
    setupNodeEvents(on, config) {
      // Ensure Chrome/Chromium is launched with a fixed remote debugging port
      // so MCP and other tools can reliably connect to the DevTools endpoint.
      on('before:browser:launch', (browser = {}, launchOptions) => {
        // Prefer environment variable, then config value, then default
        const port = process.env.CYPRESS_REMOTE_DEBUGGING_PORT || config.env?.remoteDebuggingPort || 59210;

        // Only modify Chromium-based browsers (Chrome, Edge, etc.)
        if ((browser.family === 'chromium' || browser.name === 'chrome')) {
          launchOptions.args = launchOptions.args || [];
          // Remove any existing remote-debugging-port flags to avoid duplicates
          launchOptions.args = launchOptions.args.filter(arg => !arg.startsWith('--remote-debugging-port='));
          // Add our explicit remote debugging port
          launchOptions.args.push(`--remote-debugging-port=${port}`);
        }

        return launchOptions;
      });

      return config;
    },

    // Viewport configuration for consistent testing across environments
    // Standard desktop size for e-commerce testing
    viewportWidth: 1280,
    viewportHeight: 720,

    // Request timeout - increased for slow networks
    requestTimeout: 10000,

    // Response timeout for API calls
    responseTimeout: 10000,

    // Test file patterns
    // Changed from: 'cypress/e2e/**/*.cy.js' to use SauceDemo tests
    specPattern: 'cypress/e2e/saucedemo.cy.js',

    // Disable video recording for faster test execution
    // Enable if you want to record debugging sessions
    video: false,

    // Screenshot configuration
    screenshotOnRunFailure: true,
    screenshotsFolder: 'cypress/screenshots',
  },

  // Component Testing Configuration (optional)
  component: {
    devServer: {
      framework: 'react',
      bundler: 'vite',
    },
  },

  // Global Cypress Configuration
  // Platform and browser detection
  userAgent: 'Cypress Remote Debugging Demo',

  // Disable Chrome's automation extensions detection
  // This helps avoid "chrome is being controlled" messages
  chromeWebSecurity: true,

  // Default command timeout
  defaultCommandTimeout: 8000,

  // Execution delay between commands (useful for debugging visual changes)
  animationDistanceThreshold: 5,

  // Environment variables
  // These can be accessed in tests via Cypress.env('VAR_NAME')
  env: {
    // Debugging port - matches CYPRESS_REMOTE_DEBUGGING_PORT
    remoteDebuggingPort: 59210,
    remoteDebuggingUrl: 'http://127.0.0.1:59210',
    // SauceDemo test credentials
    testUser: 'standard_user',
    testPassword: 'secret_sauce',
  },
});
