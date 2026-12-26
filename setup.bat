@echo off
REM NexStay Hotel Management System - Setup Script for Windows

echo ================================
echo NexStay Setup Script (Windows)
echo ================================
echo.

REM Check Python
echo Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python not found. Please install Python 3.8+
    exit /b 1
)
for /f "tokens=*" %%i in ('python --version') do echo ✅ Python found: %%i
echo.

REM Check Node
echo Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not found. Please install Node.js 16+
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do echo ✅ Node.js found: %%i
echo.

REM Setup Backend
echo ================================
echo Setting up Backend...
echo ================================
cd backend

echo Creating virtual environment...
python -m venv venv
call venv\Scripts\activate.bat
echo ✅ Virtual environment created

echo Installing dependencies...
pip install -r requirements.txt
echo ✅ Dependencies installed

echo Creating .env file...
copy .env.example .env
echo ⚠️  Please update backend\.env with your MySQL credentials
echo.

cd ..

REM Setup Frontend
echo ================================
echo Setting up Frontend...
echo ================================
cd frontend

echo Installing dependencies...
call npm install
echo ✅ Dependencies installed

cd ..

echo.
echo ================================
echo Setup Complete! ✅
echo ================================
echo.
echo Next steps:
echo 1. Update database credentials in backend\.env
echo 2. Create database: mysql -u root -p ^< database\nexstay_schema.sql
echo 3. Start backend: cd backend ^&^& python main.py
echo 4. Start frontend: cd frontend ^&^& npm run dev
echo.
echo Frontend: http://localhost:3000
echo Backend: http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo.
echo Default credentials:
echo Username: admin
echo Password: admin123
echo.
pause
