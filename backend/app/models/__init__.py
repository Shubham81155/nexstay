from sqlalchemy import Column, String, Integer, Float, DateTime, Date, ForeignKey, Text
from sqlalchemy.sql import func
from app.database import Base

class Admin(Base):
    __tablename__ = "admin"
    
    admin_id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True)
    password = Column(String(255))

class Customer(Base):
    __tablename__ = "customer"
    
    customer_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100))
    email = Column(String(100), unique=True, index=True)
    phone = Column(String(20))
    address = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Room(Base):
    __tablename__ = "room"
    
    room_id = Column(Integer, primary_key=True, index=True)
    room_number = Column(String(10), unique=True, index=True)
    room_type = Column(String(50))
    price_per_night = Column(Float)
    status = Column(String(20), default="available")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Booking(Base):
    __tablename__ = "booking"
    
    booking_id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customer.customer_id"))
    room_id = Column(Integer, ForeignKey("room.room_id"))
    check_in_date = Column(Date)
    check_out_date = Column(Date)
    total_charge = Column(Float)
    status = Column(String(20), default="active")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Payment(Base):
    __tablename__ = "payment"
    
    payment_id = Column(Integer, primary_key=True, index=True)
    booking_id = Column(Integer, ForeignKey("booking.booking_id"))
    amount = Column(Float)
    payment_date = Column(Date)
    payment_method = Column(String(50))
    status = Column(String(20), default="completed")

class Service(Base):
    __tablename__ = "service"
    
    service_id = Column(Integer, primary_key=True, index=True)
    service_name = Column(String(100))
    cost = Column(Float)
    description = Column(Text)

class ServiceUsage(Base):
    __tablename__ = "service_usage"
    
    usage_id = Column(Integer, primary_key=True, index=True)
    booking_id = Column(Integer, ForeignKey("booking.booking_id"))
    service_id = Column(Integer, ForeignKey("service.service_id"))
    quantity = Column(Integer, default=1)
    total_cost = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Staff(Base):
    __tablename__ = "staff"
    
    staff_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100))
    position = Column(String(50))
    email = Column(String(100), unique=True, index=True)
    phone = Column(String(20))
    salary = Column(Float)
    hire_date = Column(Date)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
