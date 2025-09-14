@echo off
echo ========================================
echo    DD-GCS System Startup
echo ========================================
echo.

echo [1/4] Checking system requirements...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    pause
    exit /b 1
)
echo ✓ Node.js is available

npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm is not installed or not in PATH
    pause
    exit /b 1
)
echo ✓ npm is available
echo.

echo [2/4] Installing backend dependencies...
cd backend
if not exist node_modules (
    echo Installing backend dependencies...
    npm install
    if errorlevel 1 (
        echo ERROR: Failed to install backend dependencies
        pause
        exit /b 1
    )
)
echo ✓ Backend dependencies ready
cd ..
echo.

echo [3/4] Installing frontend dependencies...
cd frontend
if not exist node_modules (
    echo Installing frontend dependencies...
    npm install
    if errorlevel 1 (
        echo ERROR: Failed to install frontend dependencies
        pause
        exit /b 1
    )
)
echo ✓ Frontend dependencies ready
cd ..
echo.

echo [4/4] Starting servers...
echo.
echo Starting Backend Server (Port 5000)...
start "DD-GCS Backend" cmd /k "cd backend && echo Starting backend server... && node server.js"

timeout /t 3 /nobreak > nul

echo Starting Frontend Server (Port 3000)...
start "DD-GCS Frontend" cmd /k "cd frontend && echo Starting frontend server... && npm start"

echo.
echo ========================================
echo    DD-GCS System Started Successfully!
echo ========================================
echo.
echo Backend API:  http://localhost:5000
echo Frontend UI:  http://localhost:3000
echo Health Check: http://localhost:5000/health
echo.
echo Demo Credentials:
echo Username: admin
echo Password: admin123
echo.
echo Press any key to exit this window...
pause > nul
