# 🏨 NexStay - Hotel Management System

A hotel management web app built with React and FastAPI. Front-desk staff can manage guests, rooms, bookings, extra services, checkout, payments and staff, and view reports, from one place.

![NexStay dashboard](docs/screenshots/dashboard.png)

---

## 📸 Screenshots

| Bookings | New booking |
|---|---|
| ![Bookings list](docs/screenshots/bookings.png) | ![New booking form](docs/screenshots/booking-form.png) |

| Checkout bill | Service usage |
|---|---|
| ![Checkout bill with room and service charges](docs/screenshots/checkout.png) | ![Services added to bookings](docs/screenshots/service-usage.png) |

| Rooms | Revenue report |
|---|---|
| ![Room list with status](docs/screenshots/rooms.png) | ![Revenue report](docs/screenshots/reports-revenue.png) |

| Occupancy report | Login |
|---|---|
| ![Occupancy report](docs/screenshots/reports-occupancy.png) | ![Login page](docs/screenshots/login.png) |

<details>
<summary>Mobile view</summary>

<img src="docs/screenshots/mobile.png" alt="Navigation menu on a phone" width="300">

</details>

---

## 📋 Features

- **Dashboard** - bookings, revenue, customers and room availability at a glance, with quick links
- **Customers** - add, edit and delete guest records
- **Rooms** - Single, Double, Suite and Deluxe rooms with a nightly price and a status (available, booked, maintenance)
- **Bookings** - the charge is calculated from the dates and room price if left blank; only available rooms can be booked
- **Service usage** - add services such as laundry, spa or airport transfer to a booking
- **Checkout** - one click adds up room and service charges, records the payment and frees the room
- **Payments** - record Cash, Card, Check or Bank Transfer payments against a booking
- **Staff** - positions, contact details, salary and hire date
- **Reports** - overview, occupancy, bookings, revenue and services, with a print button
- **Responsive layout** - collapsible menu on small screens

---

## 🛠 Tech Stack

| Component | Technology |
|-----------|------------|
| **Frontend** | React 18, React Router 6, Vite 5, Bootstrap 5, Axios |
| **Backend** | FastAPI, SQLAlchemy 2, Pydantic 2 |
| **Database** | MySQL 5.7+ |
| **State management** | React Context API |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Python 3.8 - 3.12
- MySQL 5.7+, running

### 1. Install the backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

On MySQL 8+, also run `pip install cryptography` if the connection fails with an authentication error.

Copy the example settings, then edit `backend/.env` with your MySQL username and password:

```bash
# Windows
copy .env.example .env
# macOS/Linux
cp .env.example .env
```

### 2. Create the database

From the project root, before starting the backend for the first time:

```bash
mysql -u root -p < database/nexstay_schema.sql
```

In PowerShell, which does not support `<`, use `cmd /c "mysql -u root -p < database\nexstay_schema.sql"`.

This creates the `nexstay` database, its tables, the admin login and sample data. Run it once only. The backend can create missing tables by itself, but not the database or the admin login.

`python init_db.py` does the same job, but it always connects as `root` with password `1234` and ignores `.env`.

### 3. Start the backend

```bash
cd backend
python main.py
```

### 4. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

### 5. Open the app

| | |
|---|---|
| **App** | http://localhost:3000 |
| **API** | http://localhost:8000 |
| **API docs** | http://localhost:8000/docs |
| **Login** | `admin` / `admin123` |

---

## 🔐 Configuration

### Backend (`backend/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `DB_HOST` | `localhost` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_USER` | `root` | MySQL user |
| `DB_PASSWORD` | empty | MySQL password |
| `DB_NAME` | `nexstay` | Database name |
| `CORS_ORIGINS` | empty | Extra allowed frontend URLs, separated by commas, without brackets or quotes |

`http://localhost:3000`, `3001` and `5173` are always allowed. The other variables in `.env.example` are not used by the code at the moment.

### Frontend (`frontend/.env`, optional)

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Backend API URL |

---

## 📁 Project Structure

```
nexstay/
├── backend/
│   ├── app/
│   │   ├── models/                 # SQLAlchemy models
│   │   ├── routes/                 # API endpoints
│   │   ├── schemas/                # Request/response validation
│   │   └── database.py             # Database connection
│   ├── main.py                     # API entry point
│   ├── migrate_frontend_schema.py  # Upgrades an older database to the current columns
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/                  # One file per screen
│   │   ├── components/             # Navbar, toasts, error boundary
│   │   ├── context/                # Auth and shared data
│   │   ├── services/api.js         # API client
│   │   └── App.jsx                 # Routes
│   └── vite.config.js
├── database/nexstay_schema.sql     # Tables and sample data
├── docs/screenshots/
├── DATABASE_RELATIONS.md           # ER diagram and data flow
├── init_db.py
└── setup.sh / setup.bat
```

---

## 📡 API Endpoints

Interactive documentation is at http://localhost:8000/docs.

| Resource | Endpoints |
|---|---|
| **Auth** | `POST /api/auth/login` |
| **Customers** | `GET, POST /api/customers/` · `GET, PUT, DELETE /api/customers/{id}` |
| **Rooms** | `GET, POST /api/rooms/` · `GET /api/rooms/available` · `GET, PUT, DELETE /api/rooms/{id}` |
| **Bookings** | `GET, POST /api/bookings/` · `GET, PUT, DELETE /api/bookings/{id}` · `POST /api/bookings/{id}/checkout` |
| **Payments** | `GET, POST /api/payments/` · `GET, DELETE /api/payments/{id}` |
| **Services** | `GET, POST /api/services/` · `GET, PUT, DELETE /api/services/{id}` |
| **Service usage** | `GET, POST /api/service-usage/` · `GET /api/service-usage/booking/{booking_id}` · `DELETE /api/service-usage/{id}` |
| **Staff** | `GET, POST /api/staff/` · `GET, PUT, DELETE /api/staff/{id}` |
| **Reports** | `GET /api/reports/dashboard-stats`, `/occupancy`, `/bookings`, `/revenue`, `/services` |
| **Health** | `GET /health` |

The bookings and revenue reports accept optional `start_date` and `end_date` query parameters.

---

## 📚 Database

Eight tables: `admin`, `customer`, `room`, `booking`, `payment`, `service`, `service_usage` and `staff`. See [DATABASE_RELATIONS.md](DATABASE_RELATIONS.md) for the ER diagram and how they connect.

---

## ⚠️ Known Limitations

- **The API has no access control.** Login only protects the screens in the browser; anyone who can reach the API can read and change data. Do not expose it to the internet as it is.
- Passwords are stored as MD5 hashes, which are not secure. Replace them before real use.
- A room has one status rather than a calendar, so it cannot take a second booking for later dates until the current one is checked out, cancelled or deleted.
- In the sample data, rooms with active bookings are still marked as available.

---

## 📦 Production Build

```bash
cd frontend
npm run build    # output in frontend/dist/
```

For the backend on Linux, install Gunicorn and run it from `backend/`:

```bash
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
```

---

## 🐛 Troubleshooting

| Problem | What to try |
|---|---|
| `email-validator is not installed` | Run `pip install -r requirements.txt` again |
| Cannot connect to MySQL | Check that MySQL is running and that `backend/.env` is correct |
| `Invalid username or password` with the default login | The sample data is missing; see [Create the database](#2-create-the-database) |
| Port 8000 in use (Windows) | `netstat -ano \| findstr :8000`, then `taskkill /PID <PID> /F` |
| Port 8000 in use (macOS/Linux) | `lsof -i :8000`, then `kill <PID>` |
| Screens load but show no data | Check that the backend is running and `VITE_API_BASE_URL` is correct |
