from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Booking, Room, Payment, ServiceUsage
from app.schemas import BookingCreate, BookingUpdate, BookingResponse
from typing import List
from datetime import datetime, date

router = APIRouter()

@router.get("/", response_model=List[BookingResponse])
def get_all_bookings(db: Session = Depends(get_db)):
    bookings = db.query(Booking).all()
    return bookings

@router.get("/{booking_id}", response_model=BookingResponse)
def get_booking(booking_id: int, db: Session = Depends(get_db)):
    booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return booking

@router.post("/", response_model=BookingResponse)
def create_booking(booking: BookingCreate, db: Session = Depends(get_db)):
    # Check if room is available
    room = db.query(Room).filter(Room.room_id == booking.room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    
    if room.status != "available":
        raise HTTPException(status_code=400, detail="Room is not available")
    
    # Calculate total charge if not provided
    total_charge = booking.total_charge
    if not total_charge:
        days = (booking.check_out_date - booking.check_in_date).days
        total_charge = room.price_per_night * days
    
    db_booking = Booking(
        customer_id=booking.customer_id,
        room_id=booking.room_id,
        check_in_date=booking.check_in_date,
        check_out_date=booking.check_out_date,
        total_charge=total_charge,
        status="active"
    )
    
    # Update room status
    room.status = "booked"
    
    try:
        db.add(db_booking)
        db.commit()
        db.refresh(db_booking)
        return db_booking
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This room is already booked for the selected dates") from exc

@router.put("/{booking_id}", response_model=BookingResponse)
def update_booking(booking_id: int, booking: BookingUpdate, db: Session = Depends(get_db)):
    db_booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not db_booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    update_data = booking.dict(exclude_unset=True)
    previous_room_id = db_booking.room_id

    for key, value in update_data.items():
        setattr(db_booking, key, value)

    if 'room_id' in update_data and update_data['room_id'] != previous_room_id:
        previous_room = db.query(Room).filter(Room.room_id == previous_room_id).first()
        if previous_room:
          previous_room.status = 'available'

        new_room = db.query(Room).filter(Room.room_id == db_booking.room_id).first()
        if not new_room:
            raise HTTPException(status_code=404, detail="Room not found")
        if new_room.status != 'available':
            raise HTTPException(status_code=400, detail="Selected room is not available")
        new_room.status = 'booked'

    if update_data.get('status') in {'cancelled', 'checked_out'}:
        room = db.query(Room).filter(Room.room_id == db_booking.room_id).first()
        if room:
            room.status = 'available'
    elif update_data.get('status') in {'active', 'confirmed', 'checked_in'}:
        room = db.query(Room).filter(Room.room_id == db_booking.room_id).first()
        if room:
            room.status = 'booked'
    
    db.commit()
    db.refresh(db_booking)
    return db_booking

@router.post("/{booking_id}/checkout")
def checkout_booking(booking_id: int, db: Session = Depends(get_db)):
    # Get the booking
    db_booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not db_booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Check if already checked out
    if db_booking.status == 'checked_out':
        raise HTTPException(status_code=400, detail="Booking is already checked out")
    
    # Get room details to calculate room charge
    room = db.query(Room).filter(Room.room_id == db_booking.room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    
    # Calculate room charge (number of days * price per night)
    days = (db_booking.check_out_date - db_booking.check_in_date).days
    room_charge = room.price_per_night * days
    
    # Get all services used for this booking
    services = db.query(ServiceUsage).filter(ServiceUsage.booking_id == booking_id).all()
    service_charges = sum([service.total_cost for service in services])
    
    # Calculate total charge
    total_charge = room_charge + service_charges
    
    # Create payment record
    payment = Payment(
        booking_id=booking_id,
        amount=total_charge,
        payment_date=date.today(),
        payment_method='checkout',
        status='completed'
    )
    
    # Update booking status
    db_booking.status = 'checked_out'
    
    # Update room status to available
    room.status = 'available'
    
    try:
        db.add(payment)
        db.commit()
        db.refresh(payment)
        
        # Return checkout details
        return {
            'booking_id': booking_id,
            'payment_id': payment.payment_id,
            'room_charge': room_charge,
            'days': days,
            'price_per_night': room.price_per_night,
            'service_charges': service_charges,
            'services_count': len(services),
            'total_charge': total_charge,
            'payment_date': payment.payment_date,
            'message': 'Checkout successful'
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{booking_id}")
def delete_booking(booking_id: int, db: Session = Depends(get_db)):
    db_booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not db_booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Update room status back to available
    room = db.query(Room).filter(Room.room_id == db_booking.room_id).first()
    if room:
        room.status = "available"
    
    db.delete(db_booking)
    db.commit()
    return {"message": "Booking deleted successfully"}
