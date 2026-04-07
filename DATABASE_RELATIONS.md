# NexStay Database Relations and Connectivity

## Overview
This document describes table relationships in the NexStay MySQL database and how data flows between modules.

Database name: nexstay

## Core Tables

### 1. admin
Purpose: Application login accounts.

Primary key:
- admin_id

Key columns:
- username (unique)
- password
- email

Relationships:
- No foreign key dependencies.

### 2. customer
Purpose: Guest/customer master data.

Primary key:
- customer_id

Key columns:
- name
- email (unique)
- phone
- address

Relationships:
- One customer can have many bookings.

### 3. room
Purpose: Room inventory and status.

Primary key:
- room_id

Key columns:
- room_number (unique)
- room_type
- price_per_night
- status

Relationships:
- One room can be used in many bookings over time.

### 4. booking
Purpose: Reservation transaction table linking customer and room.

Primary key:
- booking_id

Foreign keys:
- customer_id -> customer.customer_id
- room_id -> room.room_id

Key columns:
- check_in_date
- check_out_date
- total_charge
- status

Relationships:
- Many bookings belong to one customer.
- Many bookings reference one room.
- One booking can have many payments.
- One booking can have many service usage rows.

### 5. payment
Purpose: Payment records for a booking.

Primary key:
- payment_id

Foreign keys:
- booking_id -> booking.booking_id

Key columns:
- amount
- payment_date
- payment_method
- status

Relationships:
- Many payments can belong to one booking.

### 6. service
Purpose: Master list of hotel services.

Primary key:
- service_id

Key columns:
- service_name
- cost
- description

Relationships:
- One service can appear in many service_usage entries.

### 7. service_usage
Purpose: Junction/transaction table capturing service consumption per booking.

Primary key:
- usage_id

Foreign keys:
- booking_id -> booking.booking_id
- service_id -> service.service_id

Key columns:
- quantity
- total_cost

Relationships:
- Many service usage records belong to one booking.
- Many service usage records can reference one service.

### 8. staff
Purpose: Employee master data.

Primary key:
- staff_id

Key columns:
- name
- position
- email
- phone
- salary
- hire_date

Relationships:
- No foreign key dependencies in current schema.

## Relationship Map (Cardinality)

- customer (1) -> (N) booking
- room (1) -> (N) booking
- booking (1) -> (N) payment
- booking (1) -> (N) service_usage
- service (1) -> (N) service_usage

## ER Diagram (Mermaid)

```mermaid
erDiagram
    ADMIN {
        int admin_id PK
        string username
        string password
        string email
    }

    CUSTOMER {
        int customer_id PK
        string name
        string email
        string phone
        string address
    }

    ROOM {
        int room_id PK
        string room_number
        string room_type
        decimal price_per_night
        string status
    }

    BOOKING {
        int booking_id PK
        int customer_id FK
        int room_id FK
        date check_in_date
        date check_out_date
        decimal total_charge
        string status
    }

    PAYMENT {
        int payment_id PK
        int booking_id FK
        decimal amount
        date payment_date
        string payment_method
        string status
    }

    SERVICE {
        int service_id PK
        string service_name
        decimal cost
        string description
    }

    SERVICE_USAGE {
        int usage_id PK
        int booking_id FK
        int service_id FK
        int quantity
        decimal total_cost
    }

    STAFF {
        int staff_id PK
        string name
        string position
        string email
        string phone
        decimal salary
        date hire_date
    }

    CUSTOMER ||--o{ BOOKING : makes
    ROOM ||--o{ BOOKING : assigned_to
    BOOKING ||--o{ PAYMENT : paid_by
    BOOKING ||--o{ SERVICE_USAGE : has
    SERVICE ||--o{ SERVICE_USAGE : includes
```

## Functional Connectivity

1. Booking creation flow:
- A customer selects an available room.
- A booking row is created with customer_id and room_id.
- Room status is set to booked.

2. Service usage flow:
- Additional services are selected during stay.
- Each usage inserts into service_usage with booking_id and service_id.
- total_cost is calculated as service cost x quantity.

3. Checkout flow:
- Room charge is calculated from booking dates and room price_per_night.
- Service charges are aggregated from service_usage for that booking.
- Final amount = room charge + service charges.
- Payment record is inserted into payment.
- Booking status becomes checked_out and room status becomes available.

## Notes on Constraints

- booking.customer_id uses ON DELETE CASCADE to delete bookings when a customer is deleted.
- booking.room_id uses ON DELETE RESTRICT to prevent deleting rooms tied to bookings.
- payment.booking_id and service_usage.booking_id use ON DELETE CASCADE.
- service_usage.service_id uses ON DELETE RESTRICT.
