<?php
// Backend index file - helps verify the backend is accessible
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: application/json; charset=UTF-8");

$response = array(
    "success" => true,
    "message" => "Backend is accessible!",
    "timestamp" => date('Y-m-d H:i:s'),
    "php_version" => phpversion(),
    "server_info" => array(
        "document_root" => $_SERVER['DOCUMENT_ROOT'],
        "script_name" => $_SERVER['SCRIPT_NAME'],
        "request_uri" => $_SERVER['REQUEST_URI']
    ),
    "available_endpoints" => array(
        "test" => "/api/test.php",
        "departments" => "/api/departments.php",
        "debug" => "/debug.php"
    )
);

echo json_encode($response, JSON_PRETTY_PRINT);
?>
