// Chrome DevTools Protocol (CDP) Endpoint Reference
// This file documents what to expect when connecting to the debugging endpoint

// ENDPOINT URL
// http://127.0.0.1:59210/json

// EXPECTED RESPONSE (Example)
// When Cypress is running in open mode with remote debugging enabled,
// the CDP endpoint returns a JSON array of browser tabs/pages
// You can manually visit this URL in any browser to verify the connection

/*
EXAMPLE RESPONSE:
[
  {
    "description": "",
    "devtoolsFrontendUrl": "chrome-devtools://devtools/bundled/js_app.html?ws=127.0.0.1:59210/devtools/browser/bb6b8f3d-78f8-4c3f-84e9-4e3e5c9d8f7a",
    "faviconUrl": "",
    "id": "bb6b8f3d-78f8-4c3f-84e9-4e3e5c9d8f7a",
    "title": "TodoMVC",
    "type": "page",
    "url": "https://todomvc.com/examples/react",
    "webSocketDebuggerUrl": "ws://127.0.0.1:59210/devtools/browser/bb6b8f3d-78f8-4c3f-84e9-4e3e5c9d8f7a"
  },
  {
    "description": "",
    "devtoolsFrontendUrl": "chrome-devtools://devtools/bundled/js_app.html?ws=127.0.0.1:59210/devtools/page/1",
    "faviconUrl": "",
    "id": "1",
    "title": "Cypress Test Runner",
    "type": "page",
    "url": "about:blank",
    "webSocketDebuggerUrl": "ws://127.0.0.1:59210/devtools/page/1"
  }
]

KEY FIELDS EXPLAINED:

1. description
   - Additional description of the page
   - Often empty for web pages
   - Used by browser automation tools for identification

2. devtoolsFrontendUrl
   - URL to open Chrome DevTools for this page
   - Can be pasted in Chrome address bar
   - Provides visual DevTools interface

3. faviconUrl
   - URL to the page's favicon
   - Used for identification in tab lists
   - Often empty for test pages

4. id
   - Unique identifier for this page/tab
   - Used internally by Chrome DevTools Protocol
   - Referenced in subsequent CDP commands

5. title
   - Page title from <title> tag
   - Example: "TodoMVC" or "Cypress Test Runner"
   - Updated dynamically as page changes

6. type
   - Usually "page" for browser tabs
   - Can also be "background_page", "service_worker", etc.
   - Indicates the type of context

7. url
   - Current page URL
   - Example: "https://todomvc.com/examples/react"
   - Updates as page navigates

8. webSocketDebuggerUrl
   - WebSocket URL for CDP connection
   - Used by remote debugging clients
   - Format: ws://127.0.0.1:59210/devtools/page/{id}

WHAT THIS MEANS FOR MCP:

1. MCP server connects to this endpoint
2. Retrieves list of available tabs/pages
3. For each tab, creates MCP tools for:
   - DOM inspection (queryDOM, inspectElement)
   - Network monitoring (captureNetworkRequest)
   - Console access (readConsoleMessages)
   - Screenshot capture (takeScreenshot)
   - JavaScript execution (evaluate)

DEBUGGING WITH THIS DATA:

Step 1: Verify endpoint is responding
  - Visit http://127.0.0.1:59210/json in browser
  - Should see JSON array above
  - If no response: Cypress may not be running

Step 2: Check for your test page
  - Look for entry with your test URL
  - Example: "url": "https://todomvc.com/examples/react"
  - URL changes as Cypress runs different tests

Step 3: Connect MCP to specific page
  - Extract the webSocketDebuggerUrl
  - MCP uses this to establish CDP connection
  - Multiple tabs = multiple debugging endpoints

Step 4: Monitor changes
  - URL changes → page navigated
  - Title changes → page loaded
  - New entries appear → new tabs opened
  - Entries disappear → tabs closed

OTHER CDP ENDPOINTS:

http://127.0.0.1:59210/json/version
  Returns Chrome version information
  Response:
  {
    "Browser": "Chrome/...",
    "Protocol-Version": "1.3",
    "User-Agent": "...",
    "V8-Version": "...",
    "WebKit-Version": "..."
  }

http://127.0.0.1:59210/json/protocol
  Returns full Chrome DevTools Protocol schema
  Very large JSON document
  Lists all available CDP domains and methods

COMMON ISSUES:

1. No Response from Endpoint
   - Cypress may not be running
   - Chrome may have crashed
   - Port 59210 may be blocked by firewall
   - Check: netstat -ano | findstr :59210

2. Empty Array []
   - Cypress is running but no tabs opened yet
   - Try opening a test or navigating to a URL
   - May also indicate browser session was closed

3. Connection Refused
   - Port is not listening
   - Start Cypress: npm run cy:open
   - Verify port is correct in configuration

4. SSL Certificate Errors
   - Not applicable for localhost connections
   - HTTP only (not HTTPS) for local debugging
   - Only use on trusted local network

HOW MCP USES THIS:

When you ask your MCP client (e.g., Claude):
  "Inspect the todo input field"

Behind the scenes:
1. MCP client calls chrome-devtools-mcp server
2. Server queries http://127.0.0.1:59210/json
3. Finds the Cypress test page URL
4. Connects via webSocketDebuggerUrl
5. Sends DOM.getDocument CDP command
6. Receives DOM tree as response
7. Queries for input element
8. Returns element properties to client
9. Client displays to you

SECURITY IMPLICATIONS:

- This endpoint exposes full debugging access to Chrome
- Includes DOM, network requests, JavaScript execution
- Only safe on localhost or trusted networks
- Never expose port 59210 to public internet
- Disable after debugging sessions
- Consider firewall rules:

  // Windows Firewall example (restrict access)
  netsh advfirewall firewall add rule name="Cypress Debug" `
    dir=in action=allow protocol=tcp localport=59210 `
    remoteip=127.0.0.1

TESTING THE ENDPOINT:

PowerShell commands to test:

// Simple connectivity test
Test-NetConnection -ComputerName 127.0.0.1 -Port 59210 -InformationLevel Detailed

// Fetch endpoint data
$response = Invoke-RestMethod -Uri "http://127.0.0.1:59210/json"
$response | ConvertTo-Json -Depth 10

// Get Chrome version
$version = Invoke-RestMethod -Uri "http://127.0.0.1:59210/json/version"
$version | ConvertTo-Json -Depth 10

// Check if endpoint is alive
if (Test-NetConnection -ComputerName 127.0.0.1 -Port 59210 -WarningAction SilentlyContinue) {
  Write-Host "CDP endpoint is active and accessible"
} else {
  Write-Host "CDP endpoint is NOT accessible"
}
*/

// Quick verification script
// Save as: verify-cdp-endpoint.js

const http = require('http');

function verifyCDPEndpoint() {
  const options = {
    hostname: '127.0.0.1',
    port: 59210,
    path: '/json',
    method: 'GET',
    timeout: 5000
  };

  const req = http.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const pages = JSON.parse(data);
        console.log('✅ CDP Endpoint Verified!');
        console.log(`📱 Connected Pages/Tabs: ${pages.length}`);
        
        pages.forEach((page, index) => {
          console.log(`\n[${index + 1}] ${page.title || 'Untitled'}`);
          console.log(`    URL: ${page.url}`);
          console.log(`    Type: ${page.type}`);
        });

        return true;
      } catch (e) {
        console.error('❌ Failed to parse CDP response:', e.message);
        return false;
      }
    });
  });

  req.on('error', (e) => {
    console.error('❌ CDP Endpoint Not Accessible');
    console.error(`Error: ${e.message}`);
    console.error('\n💡 Make sure:');
    console.error('   1. Cypress is running (npm run cy:open)');
    console.error('   2. Chrome browser window is open');
    console.error('   3. Port 59210 is not blocked by firewall');
    return false;
  });

  req.on('timeout', () => {
    req.destroy();
    console.error('❌ CDP Endpoint Connection Timeout');
    return false;
  });

  req.end();
}

// Run verification
verifyCDPEndpoint();

// Usage: node verify-cdp-endpoint.js
