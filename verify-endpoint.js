#!/usr/bin/env node

/**
 * CDP Endpoint Verification Script
 * 
 * Verifies that the Chrome DevTools Protocol debugging endpoint is active
 * and accessible at http://127.0.0.1:59210
 * 
 * Usage: node verify-endpoint.js
 */

const http = require('http');
const { URL } = require('url');

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(color, symbol, message) {
  console.log(`${color}${symbol}${colors.reset} ${message}`);
}

function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: '127.0.0.1',
      port: 59210,
      path: path,
      method: 'GET',
      timeout: 5000,
      headers: {
        'User-Agent': 'CDP-Endpoint-Verifier/1.0'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        resolve({
          status: res.statusCode,
          data: data,
          headers: res.headers
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Connection timeout'));
    });

    req.end();
  });
}

async function verifyEndpoint() {
  console.log('');
  log(colors.cyan, '🔍', 'Verifying Chrome DevTools Protocol (CDP) Endpoint');
  log(colors.cyan, '📍', 'Target: http://127.0.0.1:59210');
  console.log('');

  // Step 1: Test basic connectivity
  log(colors.blue, '→', 'Step 1: Testing connectivity to port 59210...');
  try {
    const response = await makeRequest('/json');
    
    if (response.status !== 200) {
      log(colors.red, '✗', `HTTP error: ${response.status}`);
      return false;
    }

    log(colors.green, '✓', 'Port 59210 is accessible');

    // Step 2: Parse JSON response
    log(colors.blue, '→', 'Step 2: Parsing CDP endpoint response...');
    let pages;
    try {
      pages = JSON.parse(response.data);
    } catch (e) {
      log(colors.red, '✗', `Invalid JSON response: ${e.message}`);
      return false;
    }

    log(colors.green, '✓', 'CDP endpoint returned valid JSON');

    // Step 3: Analyze tabs/pages
    log(colors.blue, '→', 'Step 3: Analyzing available pages...');
    
    if (!Array.isArray(pages)) {
      log(colors.red, '✗', 'Response is not an array');
      return false;
    }

    if (pages.length === 0) {
      log(colors.yellow, '⚠', 'No pages/tabs found. Cypress may not have opened a browser yet.');
      return false;
    }

    log(colors.green, '✓', `Found ${pages.length} page(s)/tab(s)`);

    console.log('');
    log(colors.cyan, '📋', 'Available Pages:');
    console.log('');

    pages.forEach((page, index) => {
      console.log(`  ${colors.cyan}[${index + 1}]${colors.reset} ${colors.green}${page.title || 'Untitled'}${colors.reset}`);
      console.log(`      ${colors.yellow}URL:${colors.reset} ${page.url}`);
      console.log(`      ${colors.yellow}Type:${colors.reset} ${page.type}`);
      console.log(`      ${colors.yellow}ID:${colors.reset} ${page.id}`);
      
      if (page.webSocketDebuggerUrl) {
        console.log(`      ${colors.yellow}WSDebuggerURL:${colors.reset} ${page.webSocketDebuggerUrl}`);
      }
      console.log('');
    });

    // Step 4: Check Chrome version
    log(colors.blue, '→', 'Step 4: Checking Chrome version...');
    try {
      const versionResponse = await makeRequest('/json/version');
      const version = JSON.parse(versionResponse.data);
      
      log(colors.green, '✓', `Chrome version: ${version['User-Agent']}`);
    } catch (e) {
      log(colors.yellow, '⚠', 'Could not retrieve Chrome version');
    }

    // Final status
    console.log('');
    log(colors.green, '✓', '========================================');
    log(colors.green, '✓', 'CDP Endpoint Verification SUCCESSFUL');
    log(colors.green, '✓', '========================================');
    console.log('');
    log(colors.green, '✓', 'The Chrome DevTools Protocol endpoint is ready for MCP connection!');
    console.log('');
    
    console.log(`${colors.cyan}Next steps:${colors.reset}`);
    console.log(`  1. Start MCP server: npm run mcp:start`);
    console.log(`  2. Configure your MCP client with the endpoint URL`);
    console.log(`  3. Run your tests and debug via MCP tools`);
    console.log('');

    return true;

  } catch (error) {
    console.log('');
    log(colors.red, '✗', '========================================');
    log(colors.red, '✗', 'CDP Endpoint Verification FAILED');
    log(colors.red, '✗', '========================================');
    console.log('');
    log(colors.red, '✗', `Error: ${error.message}`);
    console.log('');

    console.log(`${colors.yellow}Troubleshooting:${colors.reset}`);
    console.log('');
    console.log(`  ${colors.cyan}1. Is Cypress running?${colors.reset}`);
    console.log('     Start with: npm run cy:open');
    console.log('');
    console.log(`  ${colors.cyan}2. Is the Chrome browser window open?${colors.reset}`);
    console.log('     The browser window must be visible, not minimized');
    console.log('');
    console.log(`  ${colors.cyan}3. Is port 59210 available?${colors.reset}`);
    console.log('     Check: netstat -ano | findstr :59210');
    console.log('');
    console.log(`  ${colors.cyan}4. Is the firewall blocking the port?${colors.reset}`);
    console.log('     Check Windows Firewall settings');
    console.log('');
    console.log(`  ${colors.cyan}5. Is CYPRESS_REMOTE_DEBUGGING_PORT set?${colors.reset}`);
    console.log('     It should be set to 59210');
    console.log('');

    return false;
  }
}

// Run verification
verifyEndpoint()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    log(colors.red, '✗', `Unexpected error: ${error}`);
    process.exit(1);
  });
