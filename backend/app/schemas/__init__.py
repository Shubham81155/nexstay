from pydantic import BaseModel, EmailStr
from datetime import datetime, date
from typing import Optional

class AdminLogin(BaseModel):
    username: str
    password: str

class AdminResponse(BaseModel):
    admin_id: int
    username: str
    
    class Config:
        from_attributes = True

class CustomerCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    address: Optional[str] = None

class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None

class CustomerResponse(BaseModel):
    customer_id: int
    name: str
    email: str
    phone: str
    address: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

class RoomCreate(BaseModel):
    room_number: str
    room_type: str
    price_per_night: float
    status: str = 'available'

class RoomUpdate(BaseModel):
    room_type: Optional[str] = None
    price_per_night: Optional[float] = None
    status: Optional[str] = None

class RoomResponse(BaseModel):
    room_id: int
    room_number: str
    room_type: str
    price_per_night: float
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class BookingCreate(BaseModel):
    customer_id: int
    room_id: int
    check_in_date: date
    check_out_date: date
    total_charge: Optional[float] = None

class BookingUpdate(BaseModel):
    check_in_date: Optional[date] = None
    check_out_date: Optional[date] = None
    status: Optional[str] = None
    total_charge: Optional[float] = None

class BookingResponse(BaseModel):
    booking_id: int
    customer_id: int
    room_id: int
    check_in_date: date
    check_out_date: date
    total_charge: float
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class PaymentCreate(BaseModel):
    booking_id: int
    amount: float
    payment_method: str

class PaymentResponse(BaseModel):
    payment_id: int
    booking_id: int
    amount: float
    payment_date: date
    payment_method: str
    status: str
    
    class Config:
        from_attributes = True

class ServiceCreate(BaseModel):
    service_name: str
    cost: float
    description: Optional[str] = None

class ServiceUpdate(BaseModel):
    service_name: Optional[str] = None
    cost: Optional[float] = None
    description: Optional[str] = None

class ServiceResponse(BaseModel):
    service_id: int
    service_name: str
    cost: float
    description: Optional[str]
    
    class Config:
        from_attributes = True

class ServiceUsageCreate(BaseModel):
    booking_id: int
    service_id: int
    quantity: int = 1

class ServiceUsageResponse(BaseModel):
    usage_id: int
    booking_id: int
    service_id: int
    quantity: int
    total_cost: float
    created_at: datetime
    
    class Config:
        from_attributes = True

class StaffCreate(BaseModel):
    name: str
    position: str
    email: EmailStr
    phone: str
    salary: float
    hire_date: date

class StaffUpdate(BaseModel):
    name: Optional[str] = None
    position: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    salary: Optional[float] = None

class StaffResponse(BaseModel):
    staff_id: int
    name: str
    position: str
    email: str
    phone: str
    salary: float
    hire_date: date
    created_at: datetime
    
    class Config:
        from_attributes = True
