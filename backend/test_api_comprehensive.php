<?php
// Comprehensive API Testing Script
header("Content-Type: application/json");

echo "=== Smart Attendance API Testing ===\n\n";

$base_url = "http://localhost/Admin_Panel_Backend/api/departments.php";

// Function to make API calls
function makeApiCall($url, $method = 'GET', $data = null) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
    
    switch($method) {
        case 'POST':
            curl_setopt($ch, CURLOPT_POST, 1);
            curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
            break;
        case 'PUT':
            curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "PUT");
            curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
            break;
        case 'DELETE':
            curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "DELETE");
            curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
            break;
    }
    
    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    return array('response' => $response, 'http_code' => $http_code);
}

// Test 1: Check if API is accessible
echo "1. Testing API Accessibility:\n";
$result = makeApiCall($base_url);
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 2: Create Department
echo "2. Testing CREATE Department:\n";
$create_data = json_encode(array("d_name" => "Computer Science"));
$result = makeApiCall($base_url, 'POST', $create_data);
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 3: Create Another Department
echo "3. Testing CREATE Another Department:\n";
$create_data2 = json_encode(array("d_name" => "Electronics & Communication"));
$result = makeApiCall($base_url, 'POST', $create_data2);
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 4: Read All Departments
echo "4. Testing READ All Departments:\n";
$result = makeApiCall($base_url);
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 5: Read Single Department
echo "5. Testing READ Single Department (ID=1):\n";
$result = makeApiCall($base_url . "?id=1");
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 6: Update Department
echo "6. Testing UPDATE Department:\n";
$update_data = json_encode(array("did" => 1, "d_name" => "Computer Science & Engineering"));
$result = makeApiCall($base_url, 'PUT', $update_data);
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 7: Verify Update
echo "7. Verifying UPDATE (Read Department ID=1):\n";
$result = makeApiCall($base_url . "?id=1");
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 8: Test Error Handling - Duplicate Department
echo "8. Testing Error Handling - Duplicate Department:\n";
$duplicate_data = json_encode(array("d_name" => "Computer Science & Engineering"));
$result = makeApiCall($base_url, 'POST', $duplicate_data);
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 9: Test Error Handling - Empty Data
echo "9. Testing Error Handling - Empty Data:\n";
$empty_data = json_encode(array("d_name" => ""));
$result = makeApiCall($base_url, 'POST', $empty_data);
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 10: Final Read All Departments
echo "10. Final READ All Departments:\n";
$result = makeApiCall($base_url);
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

echo "=== Testing Complete ===\n";
echo "If all tests show HTTP 200/201 codes, your API is working correctly!\n";
?>
