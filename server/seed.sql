-- ============================================================
--  TransitOps — Seed Data
--  Run AFTER schema.sql to populate tables for local dev
-- ============================================================

-- Seed vehicles (teammate's table — included here for standalone testing)
INSERT IGNORE INTO vehicles (registration_number, name, type, max_load_capacity, odometer, acquisition_cost, region, status) VALUES
('MH12AB1234', 'Tata Prima 4923.S', 'HMV Truck', 15000.00, 4500.00, 3500000.00, 'Maharashtra', 'Available'),
('DL01CD5678', 'Ashok Leyland 2518', 'HMV Truck', 18000.00, 12000.00, 4200000.00, 'Delhi', 'Available'),
('GJ05EF9012', 'Mahindra Bolero Pickup', 'LMV Truck', 1500.00, 8200.00, 850000.00, 'Gujarat', 'Available');

-- Seed drivers
INSERT IGNORE INTO drivers (name, license_number, license_category, license_expiry_date, contact_number, safety_score, status) VALUES
('Ramesh Kumar',    'MH-14-20190045321', 'HMV', '2027-03-15', '9876543210', 95.50, 'Available'),
('Suresh Patil',    'DL-09-20180023456', 'HMV', '2026-11-20', '9123456780', 88.00, 'Available'),
('Anita Sharma',    'GJ-01-20210067890', 'LMV', '2028-07-10', '9988776655', 99.00, 'Available'),
('Vijay Mehta',     'MH-04-20150009876', 'HMV', '2025-01-01', '9765432109', 72.00, 'Suspended');
-- Note: Vijay Mehta has expired license AND Suspended status — good for testing blocked dispatch
