from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import ServiceUsage, Booking, Service
from app.schemas import ServiceUsageCreate, ServiceUsageResponse
from typing import List

router = APIRouter()

@router.get("/", response_model=List[ServiceUsageResponse])
def get_all_service_usage(db: Session = Depends(get_db)):
    usage = db.query(ServiceUsage).all()
    return usage

@router.get("/booking/{booking_id}", response_model=List[ServiceUsageResponse])
def get_booking_services(booking_id: int, db: Session = Depends(get_db)):
    usage = db.query(ServiceUsage).filter(ServiceUsage.booking_id == booking_id).all()
    return usage

@router.post("/", response_model=ServiceUsageResponse)
def create_service_usage(usage: ServiceUsageCreate, db: Session = Depends(get_db)):
    # Verify booking and service exist
    booking = db.query(Booking).filter(Booking.booking_id == usage.booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    service = db.query(Service).filter(Service.service_id == usage.service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    
    # Calculate total cost
    total_cost = service.cost * usage.quantity
    
    db_usage = ServiceUsage(
        booking_id=usage.booking_id,
        service_id=usage.service_id,
        quantity=usage.quantity,
        total_cost=total_cost
    )
    
    db.add(db_usage)
    db.commit()
    db.refresh(db_usage)
    return db_usage

@router.delete("/{usage_id}")
def delete_service_usage(usage_id: int, db: Session = Depends(get_db)):
    usage = db.query(ServiceUsage).filter(ServiceUsage.usage_id == usage_id).first()
    if not usage:
        raise HTTPException(status_code=404, detail="Service usage not found")
    
    db.delete(usage)
    db.commit()
    return {"message": "Service usage deleted successfully"}
