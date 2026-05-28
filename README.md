# Cypress + Chrome DevTools MCP — Local AI Debugging Bridge

Connect an AI agent to a live Cypress test session so it can inspect the DOM, read console logs, query pass/fail state, and fix failing tests — all without you relaying any context.

> 📖 **Official guide:** [How to Connect an AI Agent to a Live Cypress Test Session](https://www.cypress.io/blog/connect-an-ai-agent-to-a-live-cypress-test-session) — Cypress Blog, May 2026

---

## Why This Exists

When a test fails in `cypress open`, your AI agent is on the outside. It can't see the runner, the DOM, or what the app looked like when it broke. You're still the one copying error messages and describing the problem.

This project wires the **[Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp/)** directly into your Cypress session. The agent gets live access to the running browser — the same browser Cypress controls — so it works from actual evidence rather than your description of the problem.

---

## What the Agent Can See

Once connected, the agent has direct access to:

- **Test pass/fail state and error messages** — queried from the live runner, not relayed by you
- **DOM state at the point of failure** — what the app actually looked like, not a description of it
- **Console logs and network request data** — useful for failures that aren't purely about selectors or assertions
- **Cypress command logs** — the full sequence of what ran before the failure

Alongside live browser data, you can also point your agent at failure screenshots, your local code, and your git history. Together, that gives it everything it needs to determine whether the test or the app needs to change.

---

## How It Works (Plain English)

It's one rule: **Cypress and the Chrome DevTools MCP must share the same remote debugging port.**

When they do, the MCP bridge can read the Cypress-controlled browser's live state — DOM, logs, network, everything. When they don't, the MCP spins up a completely separate Chrome instance with no awareness of your test session.

```
Cypress open → Chrome on port 59210
                      ↕
          Chrome DevTools MCP on port 59210
                      ↕
                 AI Agent
```

---

## Project Structure

```
CYPRESSMCPDEMO/
├── cypress/
│   ├── e2e/
│   │   └── saucedemo.cy.js      # Example test suite (login, cart, checkout on SauceDemo)
│   ├── support/
│   │   └── e2e.js               # Global setup and test helpers
│   └── screenshots/             # Auto-saved on test failure
├── mcp/
│   └── chrome-devtools-config.json  # MCP bridge configuration
├── cypress.config.js            # Base URL, timeouts, viewport, CDP port hook
├── verify-endpoint.js           # Checks http://127.0.0.1:59210/json to confirm CDP is live
├── package.json                 # npm scripts (see below)
└── README.md                    # This file
```

**Key scripts in `package.json`:**

| Script | What it does |
|---|---|
| `npm run cy:open` | Opens Cypress Test Runner interactively with Chrome |
| `npm run cy:run` | Runs tests headless (CI-style) |
| `npm run mcp:start` | Starts the MCP bridge so your agent can connect |

---

## Setup

### Prerequisites

- Node.js installed
- Google Chrome installed
- An MCP-compatible AI client (e.g., Claude with Chrome DevTools MCP)

### Step 1 — Install dependencies

```powershell
cd C:\Users\mvsar\Projects\CYPRESSMCPDEMO
npm install
```

### Step 2 — Configure Chrome DevTools MCP

In your MCP config, set the Chrome remote debugging port to `59210`. This tells the MCP to attach to an **existing** Chrome instance instead of launching a new one.

```json
// mcp/chrome-devtools-config.json
{
  "port": 59210
}
```

> Without this, the MCP spins up a fresh Chrome that has no awareness of your Cypress session.

### Step 3 — Start the MCP bridge

```powershell
npm run mcp:start
```

### Step 4 — Open Cypress with the matching port

```powershell
npm run cy:open
```

This sets `CYPRESS_REMOTE_DEBUGGING_PORT=59210` and launches Chrome. The MCP bridge and Cypress are now sharing the same port — your agent is connected.

You can also run this directly from the command line:

```bash
CYPRESS_REMOTE_DEBUGGING_PORT=59210 cypress open --e2e --browser=chrome
```

> `CYPRESS_REMOTE_DEBUGGING_PORT` has been supported for many Cypress versions. You don't need to be on the latest release to use this setup.

---

## Running Tests

**Interactive (with live agent access):**
```powershell
npm run cy:open
```

**Headless (CI-style, debugging still enabled):**
```powershell
npm run cy:run
```

While Cypress runs, you can verify the CDP endpoint is live:
```powershell
# Lists all browser targets the MCP can connect to
curl http://127.0.0.1:59210/json
```

Or use the included helper:
```powershell
node verify-endpoint.js
```

---

## Example Agent Workflow

Here's a real example of what the connected agent does when a test fails (sourced from the [official Cypress blog post](https://www.cypress.io/blog/connect-an-ai-agent-to-a-live-cypress-test-session)):

1. **Cypress started in open mode with Chrome** — one test failed because a to-do item was not successfully deleted from the list
2. **The agent queried the live browser** — returned "6 passed, 1 failed" and the exact error message of the failed test
3. **The agent reviewed the git diff** — branch history revealed the test needed to be updated, not the app
4. **The agent applied the fix** — Cypress detected the file change and hot-reloaded the spec automatically
5. **Test went green** — resolved with no manual intervention

---

## How This Fits with Cypress Cloud MCP

These two tools close different loops. Together they cover the full development cycle — from local iteration before you push, to post-CI triage after a run goes red.

| | Chrome DevTools MCP + Cypress | Cypress Cloud MCP |
|---|---|---|
| **When** | During local development, or fixing a CI failure locally | After a CI run |
| **What the agent sees** | Live browser state, real-time results, screenshots, logs | Historical run data, failure logs, Test Replay, flake trends |
| **The loop it closes** | Write → run → fix → hot reload | Push → CI red → triage → fix |
| **Best for** | Fast local iteration before committing | Investigating failures at scale, cross-run patterns |

If you're not yet using **Cypress Cloud MCP** for CI failures, [set that up too](https://docs.cypress.io/cloud/integrations/cloud-mcp). Once both are in place, your agent is in the loop at every stage of the development cycle.

---

## Troubleshooting

### CDP endpoint not accessible

**Symptoms:** `curl http://127.0.0.1:59210/json` fails or returns nothing.

**Checklist:**
- ✅ `npm run mcp:start` is running
- ✅ Chrome browser window is visible (not minimized)
- ✅ Port 59210 is accessible from your MCP client machine
- ✅ No firewall blocking port 59210
- ✅ Both Cypress and MCP server are running

```powershell
# Should return a JSON list of browser tabs
curl http://127.0.0.1:59210/json
```

---

### Chrome not opening with Cypress

**Symptoms:** "Chrome not found" or "Cannot launch Chrome"

**Steps:**
1. Verify Chrome is installed
2. Confirm Chrome is not running in a restricted mode

```powershell
# Check default install paths
Test-Path "C:\Program Files\Google\Chrome\Application\chrome.exe"
Test-Path "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"

# If not found, install from https://www.google.com/chrome/
```

---

### Port already in use

If another process is using port 59210, change the port consistently in two places:

1. `CYPRESS_REMOTE_DEBUGGING_PORT` in your npm scripts (or set it in your shell)
2. The `port` value in `mcp/chrome-devtools-config.json`

Both values must match.

---

## Changing the Default Port

The default port is `59210`. To use a different port, set the environment variable before running:

```powershell
$env:CYPRESS_REMOTE_DEBUGGING_PORT = "9222"
npm run cy:open
```

And update your MCP config to match.

---

## The Example Test Suite

`cypress/e2e/saucedemo.cy.js` runs against the public [SauceDemo](https://www.saucedemo.com) site and covers:

- Login (valid and invalid credentials)
- Product listing and sorting
- Add to cart
- Checkout flow

It's a good real-world target for testing the agent workflow — failures are easy to introduce and the app state is rich enough to be interesting.

---

## Further Reading

- 📖 [How to Connect an AI Agent to a Live Cypress Test Session](https://www.cypress.io/blog/connect-an-ai-agent-to-a-live-cypress-test-session) — Official Cypress Blog
- 🔧 [Chrome DevTools MCP on GitHub](https://github.com/ChromeDevTools/chrome-devtools-mcp/)
- ☁️ [Cypress Cloud MCP Documentation](https://docs.cypress.io/cloud/integrations/cloud-mcp)
- 📚 [Cypress Documentation](https://on.cypress.io/)