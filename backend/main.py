import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routes import auth, customers, rooms, bookings, payments, services, service_usage, staff, reports

# Create all database tables
try:
    Base.metadata.create_all(bind=engine)
except Exception as exc:
    # Do not block app startup in serverless/cloud when DB is temporarily unavailable.
    print(f"Warning: could not auto-create tables: {exc}")

app = FastAPI(
    title="NexStay Hotel Management API",
    description="REST API for hotel management system",
    version="1.0.0"
)

# Configure CORS
default_origins = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://127.0.0.1:5173",
    "https://frontend-brown-delta-32.vercel.app",
    "https://frontend-3j1hm22s2-shubham81155s-projects.vercel.app",
]

env_origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()]
origins = list(dict.fromkeys(default_origins + env_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(customers.router, prefix="/api/customers", tags=["Customers"])
app.include_router(rooms.router, prefix="/api/rooms", tags=["Rooms"])
app.include_router(bookings.router, prefix="/api/bookings", tags=["Bookings"])
app.include_router(payments.router, prefix="/api/payments", tags=["Payments"])
app.include_router(services.router, prefix="/api/services", tags=["Services"])
app.include_router(service_usage.router, prefix="/api/service-usage", tags=["Service Usage"])
app.include_router(staff.router, prefix="/api/staff", tags=["Staff"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])

@app.get("/")
def read_root():
    return {
        "message": "NexStay Hotel Management API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
