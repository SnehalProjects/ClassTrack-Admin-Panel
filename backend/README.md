# Smart Attendance Backend API

## Setup Instructions

### 1. Database Setup
1. Import the `smart_attendance.sql` file into your MySQL database
2. Update database credentials in `config/database.php` if needed

### 2. Server Configuration
- Ensure PHP 7.4+ is installed
- Enable PDO MySQL extension
- Configure Apache/Nginx to serve PHP files
- Place the backend folder in your web server directory

### 3. Testing Department API

#### Available Endpoints:

**GET** `http://localhost/Admin_Panel_Backend/api/departments.php`
- Get all departments
- Response: `{"success": true, "data": [{"did": 1, "d_name": "Computer Science"}]}`

**GET** `http://localhost/Admin_Panel_Backend/api/departments.php?id=1`
- Get specific department
- Response: `{"success": true, "data": {"did": 1, "d_name": "Computer Science"}}`

**POST** `http://localhost/Admin_Panel_Backend/api/departments.php`
- Create new department
- Body: `{"d_name": "Computer Science"}`
- Response: `{"success": true, "message": "Department created successfully"}`

**PUT** `http://localhost/Admin_Panel_Backend/api/departments.php`
- Update department
- Body: `{"did": 1, "d_name": "Updated Name"}`
- Response: `{"success": true, "message": "Department updated successfully"}`

**DELETE** `http://localhost/Admin_Panel_Backend/api/departments.php`
- Delete department
- Body: `{"did": 1}`
- Response: `{"success": true, "message": "Department deleted successfully"}`

### 4. Testing
Run `test_department.php` to test all CRUD operations:
```bash
php test_department.php
```

### 5. Frontend Integration
Update your React frontend to call these API endpoints:
- Base URL: `http://localhost/Admin_Panel_Backend/api/`
- Use fetch() or axios for HTTP requests
- Handle JSON responses appropriately

## Next Steps
1. Test Department functionality
2. Implement Semester Management
3. Implement Class Management
4. Implement Subject Management
5. Implement User Management
6. Implement Timetable Management
7. Implement Attendance Management
