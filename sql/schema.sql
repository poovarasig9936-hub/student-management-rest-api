-- Create database if it does not exist
CREATE DATABASE IF NOT EXISTS student_management_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_management_db;

-- Create students table
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  roll_number VARCHAR(30) NOT NULL UNIQUE,
  first_name VARCHAR(60) NOT NULL,
  last_name VARCHAR(60) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(20) DEFAULT NULL,
  course VARCHAR(100) NOT NULL,
  semester TINYINT UNSIGNED NOT NULL DEFAULT 1,
  enrollment_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  status ENUM('active', 'inactive', 'graduated') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_students_course (course),
  INDEX idx_students_status (status)
);

-- Optional sample records for quick testing
INSERT INTO students (roll_number, first_name, last_name, email, phone, course, semester, enrollment_date, status)
VALUES
  ('CS2026001', 'Aarav', 'Sharma', 'aarav.sharma@example.com', '9876543210', 'Computer Science', 3, '2025-08-01', 'active'),
  ('CS2026002', 'Priya', 'Nair', 'priya.nair@example.com', '9876543211', 'Information Technology', 5, '2024-08-01', 'active'),
  ('EC2026003', 'Rohan', 'Verma', 'rohan.verma@example.com', '9876543212', 'Electronics', 2, '2026-01-15', 'active')
ON DUPLICATE KEY UPDATE roll_number = roll_number;
