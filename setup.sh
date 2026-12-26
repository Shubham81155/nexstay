#!/bin/bash

# NexStay Hotel Management System - Setup Script

echo "================================"
echo "NexStay Setup Script"
echo "================================"
echo ""

# Check Python
echo "Checking Python installation..."
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found. Please install Python 3.8+"
    exit 1
fi
echo "✅ Python found: $(python3 --version)"
echo ""

# Check Node
echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 16+"
    exit 1
fi
echo "✅ Node.js found: $(node --version)"
echo ""

# Setup Backend
echo "================================"
echo "Setting up Backend..."
echo "================================"
cd backend

echo "Creating virtual environment..."
python3 -m venv venv
source venv/bin/activate
echo "✅ Virtual environment created"

echo "Installing dependencies..."
pip install -r requirements.txt
echo "✅ Dependencies installed"

echo "Create .env file..."
cp .env.example .env
echo "⚠️  Please update backend/.env with your MySQL credentials"
echo ""

cd ..

# Setup Frontend
echo "================================"
echo "Setting up Frontend..."
echo "================================"
cd frontend

echo "Installing dependencies..."
npm install
echo "✅ Dependencies installed"

cd ..

echo ""
echo "================================"
echo "Setup Complete! ✅"
echo "================================"
echo ""
echo "Next steps:"
echo "1. Update database credentials in backend/.env"
echo "2. Create database: mysql -u root -p < database/nexstay_schema.sql"
echo "3. Start backend: cd backend && python main.py"
echo "4. Start frontend: cd frontend && npm run dev"
echo ""
echo "Frontend: http://localhost:3000"
echo "Backend: http://localhost:8000"
echo "API Docs: http://localhost:8000/docs"
echo ""
echo "Default credentials:"
echo "Username: admin"
echo "Password: admin123"
