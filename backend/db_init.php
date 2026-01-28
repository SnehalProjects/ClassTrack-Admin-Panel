<?php
// Disable error reporting for cleaner output, handling errors manually
ini_set('display_errors', 0);
error_reporting(E_ALL);

header('Content-Type: application/json');

include_once 'config/database.php';

$results = [
    'status' => 'init',
    'log' => []
];

try {
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        throw new Exception("Database connection failed");
    }
    
    $results['status'] = 'connected';
    
    // 1. Create Departments Table
    $sql = "CREATE TABLE IF NOT EXISTS departments (
        did INT AUTO_INCREMENT PRIMARY KEY,
        d_name VARCHAR(100) NOT NULL,
        has_divisions BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    $db->exec($sql);
    $results['log'][] = "Table 'departments' checked/created";

    // 2. Create Divisions Table
    $sql = "CREATE TABLE IF NOT EXISTS divisions (
        did INT AUTO_INCREMENT PRIMARY KEY,
        division_name VARCHAR(50) NOT NULL,
        department_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (department_id) REFERENCES departments(did) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    $db->exec($sql);
    $results['log'][] = "Table 'divisions' checked/created";

    // 3. Create Classes Table (Legacy/Duplicate support)
    $sql = "CREATE TABLE IF NOT EXISTS classes (
        cid INT AUTO_INCREMENT PRIMARY KEY,
        division VARCHAR(50) NOT NULL,
        did INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (did) REFERENCES departments(did) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    $db->exec($sql);
    $results['log'][] = "Table 'classes' checked/created";

    // 4. Create Users Table
    $sql = "CREATE TABLE IF NOT EXISTS users (
        uid INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL,
        did INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (did) REFERENCES departments(did) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    $db->exec($sql);
    $results['log'][] = "Table 'users' checked/created";

    // 5. Create Semesters Table
    $sql = "CREATE TABLE IF NOT EXISTS semesters (
        semid INT AUTO_INCREMENT PRIMARY KEY,
        sem_type VARCHAR(20) NOT NULL,
        year INT NOT NULL,
        active_status BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    $db->exec($sql);
    $results['log'][] = "Table 'semesters' checked/created";

    // 6. Create Subjects Table
    $sql = "CREATE TABLE IF NOT EXISTS subjects (
        sid INT AUTO_INCREMENT PRIMARY KEY,
        s_name VARCHAR(100) NOT NULL,
        subject_code VARCHAR(50) NOT NULL UNIQUE,
        did INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (did) REFERENCES departments(did) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    $db->exec($sql);
    
    // Check if columns exist (for migration)
    try {
        $db->exec("ALTER TABLE subjects ADD COLUMN subject_code VARCHAR(50) NOT NULL UNIQUE");
    } catch (Exception $e) {}
    try {
        $db->exec("ALTER TABLE subjects ADD COLUMN did INT NOT NULL");
        $db->exec("ALTER TABLE subjects ADD FOREIGN KEY (did) REFERENCES departments(did) ON DELETE CASCADE");
    } catch (Exception $e) {}
    
    $results['log'][] = "Table 'subjects' checked/created";

    // 7. Create Batches Table
    // NOTE: Batches now linked to 'classes' (cid) instead of 'divisions'
    $sql = "CREATE TABLE IF NOT EXISTS batches (
        bid INT AUTO_INCREMENT PRIMARY KEY,
        batch_name VARCHAR(50) NOT NULL,
        class_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (class_id) REFERENCES classes(cid) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    $db->exec($sql);
    
    // Migration: If table exists with division_id, we might need to recreate or alter.
    // Simplifying for dev: Add class_id if missing.
    try {
        $db->exec("ALTER TABLE batches ADD COLUMN class_id INT NOT NULL");
        $db->exec("ALTER TABLE batches ADD FOREIGN KEY (class_id) REFERENCES classes(cid) ON DELETE CASCADE");
        // Optional: Drop division_id if we strictly want to migrate, but might break old data. Keeping it safe.
    } catch (Exception $e) {}
    
    $results['log'][] = "Table 'batches' checked/created";

    // 9. Create Timetable Table
    $sql = "CREATE TABLE IF NOT EXISTS timetable (
        tid INT AUTO_INCREMENT PRIMARY KEY,
        semid INT NOT NULL,
        cid INT NOT NULL,
        sid INT NOT NULL,
        batch VARCHAR(50),
        day_of_week VARCHAR(20) NOT NULL,
        time_start VARCHAR(20) NOT NULL,
        time_end VARCHAR(20) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (semid) REFERENCES semesters(semid) ON DELETE CASCADE,
        FOREIGN KEY (cid) REFERENCES classes(cid) ON DELETE CASCADE,
        FOREIGN KEY (sid) REFERENCES subjects(sid) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    $db->exec($sql);
    $results['log'][] = "Table 'timetable' checked/created";

    // 10. Create Attendance Table
    $sql = "CREATE TABLE IF NOT EXISTS attendance (
        aid INT AUTO_INCREMENT PRIMARY KEY,
        uid INT NOT NULL,
        cid INT NOT NULL,
        sid INT NOT NULL,
        date DATE NOT NULL,
        batch VARCHAR(50),
        day_of_week VARCHAR(20) NOT NULL,
        time_start VARCHAR(20) NOT NULL,
        time_end VARCHAR(20) NOT NULL,
        present_count INT DEFAULT 0,
        percentage DECIMAL(5,2) DEFAULT 0.00,
        summary TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE,
        FOREIGN KEY (cid) REFERENCES classes(cid) ON DELETE CASCADE,
        FOREIGN KEY (sid) REFERENCES subjects(sid) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    $db->exec($sql);
    $results['log'][] = "Table 'attendance' checked/created";

    // 8. Seed Default Admin User
    $checkUser = $db->query("SELECT COUNT(*) FROM users WHERE email = 'admin@example.com'")->fetchColumn();
    if ($checkUser == 0) {
        $password = password_hash("admin123", PASSWORD_DEFAULT);
        $sql = "INSERT INTO users (name, email, password_hash, role, did) VALUES ('System Admin', 'admin@example.com', '$password', 'admin', NULL)";
        $db->exec($sql);
        $results['log'][] = "Default admin user created (admin@example.com / admin123)";
    }

    $results['success'] = true;
    $results['message'] = "Database initialized successfully";

} catch (Exception $e) {
    $results['success'] = false;
    $results['message'] = $e->getMessage();
}

echo json_encode($results, JSON_PRETTY_PRINT);
?>
