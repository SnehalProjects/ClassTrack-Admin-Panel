<?php
// Debug script to check backend setup
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: application/json; charset=UTF-8");

echo "=== Backend Debug Information ===\n\n";

// 1. Check PHP version
echo "1. PHP Version: " . phpversion() . "\n";

// 2. Check if PDO is available
echo "2. PDO Available: " . (extension_loaded('pdo') ? 'YES' : 'NO') . "\n";
echo "3. PDO MySQL Available: " . (extension_loaded('pdo_mysql') ? 'YES' : 'NO') . "\n\n";

// 3. Test database connection
echo "4. Testing Database Connection:\n";
try {
    include_once 'config/database.php';
    $database = new Database();
    $db = $database->getConnection();
    
    if ($db) {
        echo "   ✅ Database connection successful!\n";
        
        // Test if departments table exists
        $stmt = $db->query("SHOW TABLES LIKE 'departments'");
        if ($stmt->rowCount() > 0) {
            echo "   ✅ Departments table exists!\n";
            
            // Test if we can read from departments table
            $stmt = $db->query("SELECT COUNT(*) as count FROM departments");
            $result = $stmt->fetch();
            echo "   ✅ Departments table accessible! Current count: " . $result['count'] . "\n";
        } else {
            echo "   ❌ Departments table does not exist!\n";
        }
    } else {
        echo "   ❌ Database connection failed!\n";
    }
} catch (Exception $e) {
    echo "   ❌ Database error: " . $e->getMessage() . "\n";
}

echo "\n5. Testing API Endpoints:\n";

// 4. Test if API files exist
$api_files = [
    'api/departments.php',
    'models/Department.php',
    'config/database.php'
];

foreach ($api_files as $file) {
    if (file_exists($file)) {
        echo "   ✅ $file exists\n";
    } else {
        echo "   ❌ $file missing\n";
    }
}

echo "\n6. Server Information:\n";
echo "   Server: " . $_SERVER['SERVER_SOFTWARE'] . "\n";
echo "   Document Root: " . $_SERVER['DOCUMENT_ROOT'] . "\n";
echo "   Script Path: " . __FILE__ . "\n";

echo "\n=== Debug Complete ===\n";
?>
