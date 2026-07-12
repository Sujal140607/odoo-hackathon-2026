-- ============================================================
--  TransitOps — Schema
--  Run ONCE to create the tables required by Screen 3 & 4
--  NOTE: The `vehicles` table is created by a teammate.
--        This file only creates tables owned by this module.
-- ============================================================

-- Owned by teammate — shown here for reference only:
-- CREATE TABLE IF NOT EXISTS vehicles (
--     id INT AUTO_INCREMENT PRIMARY KEY,
--     registration_number VARCHAR(20) NOT NULL UNIQUE,
--     name VARCHAR(100) NOT NULL,
--     type VARCHAR(50) NOT NULL,
--     max_load_capacity DECIMAL(10,2) NOT NULL,
--     odometer DECIMAL(10,2) DEFAULT 0,
--     acquisition_cost DECIMAL(12,2) NOT NULL,
--     region VARCHAR(100),
--     status ENUM('Available', 'On Trip', 'In Shop', 'Retired') NOT NULL DEFAULT 'Available',
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

CREATE TABLE IF NOT EXISTS drivers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    license_number VARCHAR(30) NOT NULL UNIQUE,
    license_category VARCHAR(30) NOT NULL,
    license_expiry_date DATE NOT NULL,
    contact_number VARCHAR(20),
    safety_score DECIMAL(4,2) DEFAULT 100.00,
    status ENUM('Available', 'On Trip', 'Off Duty', 'Suspended') NOT NULL DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS trips (
    id INT AUTO_INCREMENT PRIMARY KEY,
    source VARCHAR(150) NOT NULL,
    destination VARCHAR(150) NOT NULL,
    vehicle_id INT NOT NULL,
    driver_id INT NOT NULL,
    cargo_weight DECIMAL(10,2) NOT NULL,
    planned_distance DECIMAL(10,2) NOT NULL,
    actual_distance DECIMAL(10,2) DEFAULT NULL,
    fuel_consumed DECIMAL(10,2) DEFAULT NULL,
    revenue DECIMAL(12,2) DEFAULT NULL,
    eta_minutes INT DEFAULT NULL,
    status ENUM('Draft', 'Dispatched', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    dispatched_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY (driver_id) REFERENCES drivers(id)
);
