from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import Booking, Payment, ServiceUsage, Room, Customer, Service, Staff
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/dashboard-stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_bookings = db.query(func.count(Booking.booking_id)).scalar()
    total_revenue = db.query(func.sum(Payment.amount)).scalar() or 0
    total_customers = db.query(func.count(Customer.customer_id)).scalar()
    total_rooms = db.query(func.count(Room.room_id)).scalar()
    available_rooms = db.query(func.count(Room.room_id)).filter(Room.status == "available").scalar()
    active_bookings = db.query(func.count(Booking.booking_id)).filter(Booking.status == "active").scalar()
    pending_payments = db.query(func.count(Payment.payment_id)).filter(Payment.status != "completed").scalar()
    total_staff = db.query(func.count(Staff.staff_id)).scalar()
    
    return {
        "total_bookings": total_bookings,
        "total_revenue": float(total_revenue),
        "total_customers": total_customers,
        "total_rooms": total_rooms,
        "available_rooms": available_rooms,
        "active_bookings": active_bookings,
        "pending_payments": pending_payments,
        "total_staff": total_staff
    }

@router.get("/bookings")
def get_bookings_report(start_date: datetime = None, end_date: datetime = None, db: Session = Depends(get_db)):
    query = db.query(Booking)
    
    if start_date:
        query = query.filter(Booking.check_in_date >= start_date)
    if end_date:
        query = query.filter(Booking.check_out_date <= end_date)
    
    bookings = query.all()
    return bookings

@router.get("/revenue")
def get_revenue_report(start_date: datetime = None, end_date: datetime = None, db: Session = Depends(get_db)):
    query = db.query(Payment)
    
    if start_date:
        query = query.filter(Payment.payment_date >= start_date)
    if end_date:
        query = query.filter(Payment.payment_date <= end_date)
    
    payments = query.all()
    total_revenue = sum([p.amount for p in payments])
    
    return {
        "payments": payments,
        "total_revenue": total_revenue,
        "payment_count": len(payments)
    }

@router.get("/occupancy")
def get_occupancy_report(db: Session = Depends(get_db)):
    total_rooms = db.query(func.count(Room.room_id)).scalar()
    booked_rooms = db.query(func.count(Room.room_id)).filter(Room.status == "booked").scalar()
    available_rooms = db.query(func.count(Room.room_id)).filter(Room.status == "available").scalar()
    
    occupancy_rate = (booked_rooms / total_rooms * 100) if total_rooms > 0 else 0
    
    return {
        "total_rooms": total_rooms,
        "booked_rooms": booked_rooms,
        "available_rooms": available_rooms,
        "occupancy_rate": occupancy_rate
    }

@router.get("/services")
def get_services_report(db: Session = Depends(get_db)):
    services = db.query(Service).all()
    service_data = []
    
    for service in services:
        usage_count = db.query(func.count(ServiceUsage.usage_id)).filter(
            ServiceUsage.service_id == service.service_id
        ).scalar()
        total_revenue = db.query(func.sum(ServiceUsage.total_cost)).filter(
            ServiceUsage.service_id == service.service_id
        ).scalar() or 0
        
        service_data.append({
            "service_id": service.service_id,
            "service_name": service.service_name,
            "cost": service.cost,
            "usage_count": usage_count,
            "total_revenue": float(total_revenue)
        })
    
    return service_data
