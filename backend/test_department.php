<?php
// Test file for Department API
header("Content-Type: application/json");

echo "=== Testing Department API ===\n\n";

// Test 1: Create Department
echo "1. Testing CREATE Department:\n";
$create_data = json_encode(array("d_name" => "Computer Science"));
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, "http://localhost/Admin_Panel_Backend/api/departments.php");
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, $create_data);
curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
curl_close($ch);
echo "Response: " . $response . "\n\n";

// Test 2: Read All Departments
echo "2. Testing READ All Departments:\n";
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, "http://localhost/Admin_Panel_Backend/api/departments.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
curl_close($ch);
echo "Response: " . $response . "\n\n";

// Test 3: Read Single Department (assuming ID 1 exists)
echo "3. Testing READ Single Department:\n";
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, "http://localhost/Admin_Panel_Backend/api/departments.php?id=1");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
curl_close($ch);
echo "Response: " . $response . "\n\n";

// Test 4: Update Department
echo "4. Testing UPDATE Department:\n";
$update_data = json_encode(array("did" => 1, "d_name" => "Computer Science & Engineering"));
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, "http://localhost/Admin_Panel_Backend/api/departments.php");
curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "PUT");
curl_setopt($ch, CURLOPT_POSTFIELDS, $update_data);
curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
curl_close($ch);
echo "Response: " . $response . "\n\n";

echo "=== Test Complete ===\n";
?>
