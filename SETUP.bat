@echo off
REM Quick Start Script for Cypress + MCP Debugging Setup
REM This script helps you get started quickly on Windows PowerShell

echo.
echo ========================================
echo Cypress + Chrome DevTools MCP Setup
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js not found. Please install Node.js from https://nodejs.org/
    exit /b 1
)

echo [✓] Node.js found: 
node --version

echo.
echo [STEP 1] Checking npm installation...
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm not found. Please install Node.js.
    exit /b 1
)

echo [✓] npm found:
npm --version

echo.
echo [STEP 2] Installing project dependencies...
echo This may take a few minutes...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm install failed
    exit /b 1
)

echo [✓] Dependencies installed successfully

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo.
echo 1. Open Cypress with debugging enabled:
echo    npm run cy:open
echo.
echo 2. In another PowerShell window, start the MCP server:
echo    npm run mcp:start
echo.
echo 3. Run tests in the Cypress UI
echo.
echo 4. Verify the connection:
echo    - Visit http://127.0.0.1:59210/json in your browser
echo    - You should see a JSON array of browser tabs
echo.
echo 5. Configure MCP client (Claude Desktop):
echo    - Add chrome-devtools configuration to your MCP config
echo    - See README.md for details
echo.
echo For full documentation, see README.md
echo.
pause
