<?php
// Setup verification script
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: text/html; charset=UTF-8");
?>
<!DOCTYPE html>
<html>
<head>
    <title>Backend Setup Check</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .success { color: green; }
        .error { color: red; }
        .info { color: blue; }
        pre { background: #f5f5f5; padding: 10px; border-radius: 5px; }
    </style>
</head>
<body>
    <h1>Smart Attendance Backend Setup Check</h1>
    
    <h2>1. File Structure Check</h2>
    <?php
    $required_files = [
        'api/departments.php',
        'api/test.php', 
        'config/database.php',
        'models/Department.php'
    ];
    
    foreach ($required_files as $file) {
        if (file_exists($file)) {
            echo "<p class='success'>✅ $file exists</p>";
        } else {
            echo "<p class='error'>❌ $file missing</p>";
        }
    }
    ?>
    
    <h2>2. Database Connection Test</h2>
    <?php
    try {
        include_once 'config/database.php';
        $database = new Database();
        $db = $database->getConnection();
        
        if ($db) {
            echo "<p class='success'>✅ Database connection successful!</p>";
            
            // Check if departments table exists
            $stmt = $db->query("SHOW TABLES LIKE 'departments'");
            if ($stmt->rowCount() > 0) {
                echo "<p class='success'>✅ Departments table exists!</p>";
                
                // Get count
                $stmt = $db->query("SELECT COUNT(*) as count FROM departments");
                $result = $stmt->fetch();
                echo "<p class='info'>📊 Departments count: " . $result['count'] . "</p>";
            } else {
                echo "<p class='error'>❌ Departments table does not exist!</p>";
                echo "<p class='info'>💡 Please import smart_attendance.sql to your database</p>";
            }
        } else {
            echo "<p class='error'>❌ Database connection failed!</p>";
        }
    } catch (Exception $e) {
        echo "<p class='error'>❌ Database error: " . $e->getMessage() . "</p>";
    }
    ?>
    
    <h2>3. API Endpoint Tests</h2>
    <p><a href="api/test.php" target="_blank">Test Basic API</a></p>
    <p><a href="api/departments.php" target="_blank">Test Department API</a></p>
    
    <h2>4. Server Information</h2>
    <pre>
PHP Version: <?php echo phpversion(); ?>
Document Root: <?php echo $_SERVER['DOCUMENT_ROOT']; ?>
Script Path: <?php echo __FILE__; ?>
Server: <?php echo $_SERVER['SERVER_SOFTWARE']; ?>
    </pre>
    
    <h2>5. Next Steps</h2>
    <ol>
        <li>Make sure XAMPP/WAMP Apache and MySQL are running</li>
        <li>Import smart_attendance.sql to your database</li>
        <li>Test the API endpoints above</li>
        <li>Try your React frontend again</li>
    </ol>
</body>
</html>
