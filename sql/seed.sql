USE student_management;

INSERT INTO students (
  roll_number,
  first_name,
  last_name,
  email,
  phone,
  date_of_birth,
  department,
  year_of_study,
  gpa,
  status
) VALUES
  ('CS2024001', 'Aarav', 'Sharma', 'aarav.sharma@example.edu', '+91-9876543210', '2004-05-14', 'Computer Science', 2, 3.85, 'active'),
  ('EC2024002', 'Priya', 'Nair', 'priya.nair@example.edu', '+91-9876543211', '2003-11-22', 'Electronics', 3, 3.62, 'active'),
  ('ME2023003', 'Rohan', 'Verma', 'rohan.verma@example.edu', '+91-9876543212', '2002-08-03', 'Mechanical', 4, 3.40, 'graduated')
ON DUPLICATE KEY UPDATE email = VALUES(email);
