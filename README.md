# Student Management REST API

A RESTful backend API for managing student records, built with **Node.js**, **Express.js**, and **MySQL**.

## Features

- **Register** a new student (`POST /api/students`)
- **Retrieve** all students with optional search, filtering, and pagination (`GET /api/students`)
- **Retrieve** a single student by ID (`GET /api/students/:id`)
- **Update** student details (`PUT /api/students/:id`)
- **Delete** a student record (`DELETE /api/students/:id`)
- **Database Health Check** (`GET /health`)
- Input validation, duplicate entry handling (`409 Conflict`), and centralized error handling

## Project Structure

```text
student-management-api/
├── postman/
│   └── Student_Management_API.postman_collection.json
├── sql/
│   └── schema.sql
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── studentController.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validateStudent.js
│   ├── routes/
│   │   └── studentRoutes.js
│   ├── app.js
│   └── server.js
├── tests/
│   └── student.test.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure MySQL Database

1. Make sure MySQL Server is installed and running on your machine.
2. Run `sql/schema.sql` in MySQL Workbench, phpMyAdmin, or the MySQL CLI:

```bash
mysql -u root -p < sql/schema.sql
```

This creates the `student_management_db` database, the `students` table, and 3 sample student records.

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and update your MySQL credentials:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_management_db
```

### 4. Start the Server

```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`.

### 5. Run Automated Tests

```bash
npm test
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API overview |
| `GET` | `/health` | Check server & MySQL connectivity |
| `POST` | `/api/students` | Register a new student |
| `GET` | `/api/students` | Get all students (supports `?course=`, `?status=`, `?search=`, `?page=`, `?limit=`) |
| `GET` | `/api/students/:id` | Get a student by ID |
| `PUT` | `/api/students/:id` | Update a student by ID |
| `DELETE` | `/api/students/:id` | Delete a student by ID |

### Sample `POST /api/students` Request Body

```json
{
  "roll_number": "CS2026010",
  "first_name": "Ananya",
  "last_name": "Patel",
  "email": "ananya.patel@example.com",
  "phone": "9876501234",
  "course": "Computer Science",
  "semester": 4,
  "enrollment_date": "2025-08-01",
  "status": "active"
}
```

## Testing with Postman

1. Open **Postman**.
2. Click **Import** and select `postman/Student_Management_API.postman_collection.json`.
3. Run **Health Check (DB Connectivity)** first to verify MySQL is connected.
4. Test **Register Student**, **Get All Students**, **Get Student by ID**, **Update Student**, and **Delete Student**.
