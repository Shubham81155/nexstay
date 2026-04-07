-- NexStay Hotel Management System - Frontend-Aligned Database Schema
-- MySQL Database Setup

CREATE DATABASE IF NOT EXISTS nexstay;
USE nexstay;

CREATE TABLE IF NOT EXISTS admin (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customer (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20) NOT NULL,
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS room (
    room_id INT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(10) UNIQUE NOT NULL,
    room_type VARCHAR(50) NOT NULL,
    price_per_night DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS booking (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    room_id INT NOT NULL,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    total_charge DECIMAL(10, 2),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES room(room_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS payment (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_date DATE NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES booking(booking_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS service (
    service_id INT AUTO_INCREMENT PRIMARY KEY,
    service_name VARCHAR(100) NOT NULL,
    cost DECIMAL(10, 2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS service_usage (
    usage_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    service_id INT NOT NULL,
    quantity INT DEFAULT 1,
    total_cost DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES booking(booking_id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES service(service_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS staff (
    staff_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    position VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20) NOT NULL,
    salary DECIMAL(10, 2),
    hire_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_customer_email ON customer(email);
CREATE INDEX idx_customer_phone ON customer(phone);
CREATE INDEX idx_room_status ON room(status);
CREATE INDEX idx_booking_customer ON booking(customer_id);
CREATE INDEX idx_booking_room ON booking(room_id);
CREATE INDEX idx_booking_dates ON booking(check_in_date, check_out_date);
CREATE INDEX idx_payment_booking ON payment(booking_id);
CREATE INDEX idx_service_usage_booking ON service_usage(booking_id);
CREATE INDEX idx_staff_position ON staff(position);

INSERT INTO admin (username, password, email) VALUES
('admin', MD5('admin123'), 'admin@nexstay.com');

INSERT INTO room (room_number, room_type, price_per_night, status) VALUES
('101', 'Single', 100.00, 'available'),
('102', 'Double', 150.00, 'available'),
('103', 'Suite', 250.00, 'available'),
('104', 'Single', 100.00, 'available'),
('105', 'Double', 150.00, 'available'),
('201', 'Single', 110.00, 'available'),
('202', 'Double', 160.00, 'available'),
('203', 'Suite', 270.00, 'available'),
('204', 'Double', 150.00, 'available');

INSERT INTO customer (name, email, phone, address) VALUES
('Raj Kumar', 'raj@example.com', '9876543210', 'Delhi, India'),
('Priya Singh', 'priya@example.com', '9876543211', 'Mumbai, India'),
('John Doe', 'john@example.com', '9876543212', 'New York, USA'),
('Sarah Johnson', 'sarah@example.com', '9876543213', 'London, UK');

INSERT INTO service (service_name, cost, description) VALUES
('Room Service', 50.00, 'Food and beverage delivery to room'),
('Laundry Service', 100.00, 'Clothes washing and ironing'),
('Spa Service', 150.00, 'Massage and wellness treatments'),
('Airport Transfer', 200.00, 'Transportation to and from the airport'),
('Tour Arrangements', 300.00, 'City tours and sightseeing'),
('Business Center', 25.00, 'Internet and office services'),
('Gym Access', 50.00, 'Fitness center membership'),
('Concierge Service', 75.00, 'Travel assistance and recommendations');

INSERT INTO staff (name, position, email, phone, salary, hire_date) VALUES
('Amit Verma', 'Manager', 'amit@nexstay.com', '8765432101', 45000.00, '2024-01-15'),
('Neha Patel', 'Receptionist', 'neha@nexstay.com', '8765432102', 22000.00, '2024-02-01'),
('Vikram Singh', 'Housekeeper', 'vikram@nexstay.com', '8765432103', 18000.00, '2024-01-20'),
('Ananya Sharma', 'Chef', 'ananya@nexstay.com', '8765432104', 35000.00, '2024-03-10'),
('Rohan Kumar', 'Maintenance', 'rohan@nexstay.com', '8765432105', 24000.00, '2024-02-15'),
('Priya Gupta', 'Accountant', 'priya.gupta@nexstay.com', '8765432106', 30000.00, '2024-01-25'),
('Suresh Reddy', 'Driver', 'suresh@nexstay.com', '8765432107', 20000.00, '2024-03-01');

INSERT INTO booking (customer_id, room_id, check_in_date, check_out_date, total_charge, status) VALUES
(1, 1, '2026-04-05', '2026-04-07', 200.00, 'active'),
(2, 2, '2026-04-10', '2026-04-12', 300.00, 'active'),
(3, 3, '2026-04-15', '2026-04-17', 750.00, 'active'),
(4, 5, '2026-04-20', '2026-04-22', 300.00, 'active');

INSERT INTO payment (booking_id, amount, payment_date, payment_method, status) VALUES
(1, 200.00, '2026-04-05', 'Card', 'completed'),
(2, 300.00, '2026-04-10', 'Cash', 'completed'),
(3, 750.00, '2026-04-15', 'Bank Transfer', 'completed'),
(4, 300.00, '2026-04-20', 'Card', 'completed');

INSERT INTO service_usage (booking_id, service_id, quantity, total_cost) VALUES
(1, 1, 2, 100.00),
(1, 2, 1, 100.00),
(2, 1, 3, 150.00),
(3, 3, 1, 150.00);
