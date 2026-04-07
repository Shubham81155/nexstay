# 🏨 NexStay - Hotel Management System

**Modern Hotel Management Platform Built with React.js + FastAPI**

---

## ⚡ Quick Start

### Prerequisites
- **Node.js 16+**
- **Python 3.8+**
- **MySQL 5.7+**

### Run the Project

**Terminal 1 - Backend:**
```bash
cd backend
python main.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Access the Application
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **API Documentation:** http://localhost:8000/docs

### Default Login
- **Username:** admin
- **Password:** admin123

---

## 📋 Features

✅ **8 Core Modules**
- Customer Management
- Room Management
- Booking System
- Payment Processing
- Services Management
- Staff Directory
- Advanced Reports
- Admin Dashboard

✅ **Capabilities**
- Automatic room status updates
- Double-booking prevention
- Auto-calculation of charges
- Multiple payment methods
- Real-time statistics
- Print-friendly reports
- Responsive mobile design
- Session-based security

---

## 🛠 Tech Stack

| Component | Technology |
|-----------|------------|
| **Frontend** | React 18, Vite, Bootstrap 5 |
| **Backend** | FastAPI, SQLAlchemy, Pydantic |
| **Database** | MySQL 5.7+ |
| **State Management** | React Context API |

---

## 📁 Project Structure

```
nexstay/
├── backend/              # FastAPI Python Backend
│   ├── app/
│   │   ├── models/      # Database models
│   │   ├── routes/      # API endpoints
│   │   ├── schemas/     # Request/response validation
│   │   └── database.py
│   ├── main.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/             # React Frontend
│   ├── src/
│   │   ├── pages/       # Page components
│   │   ├── components/  # UI components
│   │   ├── context/     # State management
│   │   ├── services/    # API client
│   │   └── App.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── database/
│   └── nexstay_schema.sql
│
└── setup.sh / setup.bat
```

---

## 🚀 Full Setup Guide

### 1. Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment
# Edit .env with your MySQL credentials

# Start server
python main.py
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

### 3. Database Setup

The database is automatically initialized by FastAPI. If needed, manually run:

```bash
python init_db.py
```

---

## 📡 API Endpoints

### Authentication
```
POST /api/auth/login
```

### Customers
```
GET    /api/customers/          # List all
POST   /api/customers/          # Create
PUT    /api/customers/{id}      # Update
DELETE /api/customers/{id}      # Delete
```

### Rooms
```
GET    /api/rooms/              # List all
GET    /api/rooms/available     # Get available
POST   /api/rooms/              # Create
PUT    /api/rooms/{id}          # Update
DELETE /api/rooms/{id}          # Delete
```

### Bookings
```
GET    /api/bookings/           # List all
POST   /api/bookings/           # Create
PUT    /api/bookings/{id}       # Update
DELETE /api/bookings/{id}       # Delete
```

### Payments
```
GET    /api/payments/           # List all
POST   /api/payments/           # Create
DELETE /api/payments/{id}       # Delete
```

### Services
```
GET    /api/services/           # List all
POST   /api/services/           # Create
PUT    /api/services/{id}       # Update
DELETE /api/services/{id}       # Delete
```

### Staff
```
GET    /api/staff/              # List all
POST   /api/staff/              # Create
PUT    /api/staff/{id}          # Update
DELETE /api/staff/{id}          # Delete
```

### Reports
```
GET /api/reports/dashboard-stats   # Dashboard statistics
GET /api/reports/occupancy         # Room occupancy
GET /api/reports/bookings          # Bookings report
GET /api/reports/revenue           # Revenue analysis
GET /api/reports/services          # Services analytics
```

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find and kill process on port 8000
# Windows:
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :8000
kill -9 <PID>
```

### MySQL Connection Error
1. Ensure MySQL is running
2. Check credentials in `backend/.env`
3. Run database initialization: `python init_db.py`

### 404 Error on Frontend
- Ensure `index.html` is in the `frontend/` root directory
- Clear browser cache: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (macOS)

### Dependencies Not Installing
```bash
pip install --upgrade pip
npm cache clean --force
```

---

## 📦 Production Build

### Frontend
```bash
cd frontend
npm run build
# Output: dist/ folder with optimized build
```

### Backend
- Use Gunicorn: `gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app`
- Or deploy to cloud platforms: Heroku, AWS, GCP, Azure

---

## 🔐 Configuration Files

### Backend (.env)
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=1234
DB_NAME=nexstay
DEBUG=True
SECRET_KEY=nexstay-secret-key-2026
CORS_ORIGINS=["http://localhost:3000"]
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000/api
```

---

## 📚 Database

**8 Tables:**
1. admin - Administrator credentials
2. customer - Guest information
3. room - Room inventory
4. booking - Reservations
5. payment - Payment records
6. service - Service catalog
7. service_usage - Service assignments
8. staff - Employee records

**Sample Data:** Included in `database/nexstay_schema.sql`

---

## 🎯 Key Features Explained

### Room Management
- Track room status (available, booked, maintenance)
- Categorize rooms by type (single, double, suite, deluxe)
- Set room pricing per night

### Booking System
- Create bookings with automatic charge calculation
- Prevent double-bookings
- Auto-update room status

### Payments
- Record payments with multiple methods (cash, card, bank transfer)
- Link payments to specific bookings
- Track payment status

### Services
- Manage service catalog (housekeeping, room service, etc.)
- Track service usage per booking
- Calculate service costs

### Reports
- Real-time dashboard statistics
- Room occupancy rates
- Revenue analysis
- Service performance metrics

---

## 💡 Tips

- Use API documentation at `http://localhost:8000/docs` to test endpoints
- Check browser console (F12) for frontend errors
- Review server logs for backend errors
- Sample data is pre-loaded for testing

---

## 📝 Notes

- All credentials and API keys are for development only
- Change `SECRET_KEY` in production
- Update `CORS_ORIGINS` for production deployment
- Enable HTTPS for production

---

## 🎉 Ready to Use!

Your hotel management system is ready to go. Start the services and login with **admin/admin123** to explore all features!

**Questions?** Check the API docs at http://localhost:8000/docs

---

**Version:** 1.0.0 | **Last Updated:** April 2026
