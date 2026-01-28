<?php
// Enable error reporting for this debug script ONLY
ini_set('display_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');

$results = [
    'status' => 'init',
    'php_version' => phpversion(),
    'extensions' => get_loaded_extensions(),
    'connection_test' => [],
    'file_checks' => []
];

// Check required extensions
$results['pdo_mysql_installed'] = extension_loaded('pdo_mysql');

// Check config file
$config_path = './config/database.php';
$results['file_checks']['config_exists'] = file_exists($config_path);

if (file_exists($config_path)) {
    require_once $config_path;
    $results['status'] = 'config_loaded';
    
    try {
        $database = new Database();
        $conn = $database->getConnection();
        
        if ($conn) {
            $results['connection_test'] = [
                'success' => true,
                'message' => 'Connected successfully',
                'attributes' => [
                    'server_info' => $conn->getAttribute(PDO::ATTR_SERVER_INFO),
                    'connection_status' => $conn->getAttribute(PDO::ATTR_CONNECTION_STATUS)
                ]
            ];
            
            // Test Table Existence
            try {
                $stmt = $conn->query("SHOW TABLES");
                $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
                $results['tables'] = $tables;
            } catch (Exception $e) {
                 $results['tables_error'] = $e->getMessage();
            }
            
        } else {
            $results['connection_test'] = [
                'success' => false,
                'message' => 'getConnection() returned null. Check error log.'
            ];
        }
    } catch (Throwable $e) {
        $results['connection_test'] = [
            'success' => false,
            'message' => 'Exception: ' . $e->getMessage(),
            'file' => $e->getFile(),
            'line' => $e->getLine()
        ];
    }
}

echo json_encode($results, JSON_PRETTY_PRINT);
?>
