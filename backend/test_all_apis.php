<?php
// Test all API endpoints
header("Content-Type: application/json");

echo "=== Testing All APIs ===\n\n";

$base_url = "http://localhost/Admin_Panel_Backend/api";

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

// Test 1: Basic API Test
echo "1. Testing Basic API:\n";
$result = makeApiCall($base_url . "/test.php");
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 2: Departments API
echo "2. Testing Departments API:\n";
$result = makeApiCall($base_url . "/departments.php");
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 3: Semesters API
echo "3. Testing Semesters API:\n";
$result = makeApiCall($base_url . "/semesters.php");
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 4: Classes API
echo "4. Testing Classes API:\n";
$result = makeApiCall($base_url . "/classes.php");
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 5: Subjects API
echo "5. Testing Subjects API:\n";
$result = makeApiCall($base_url . "/subjects.php");
echo "HTTP Code: " . $result['http_code'] . "\n";
echo "Response: " . $result['response'] . "\n\n";

// Test 6: Create Test Data
echo "6. Creating Test Data:\n";

// Create Department
$dept_data = json_encode(array("d_name" => "Test Department"));
$result = makeApiCall($base_url . "/departments.php", 'POST', $dept_data);
echo "Create Department - HTTP Code: " . $result['http_code'] . "\n";

// Create Semester
$sem_data = json_encode(array("sem_type" => "Odd", "year" => 2024, "active_status" => true));
$result = makeApiCall($base_url . "/semesters.php", 'POST', $sem_data);
echo "Create Semester - HTTP Code: " . $result['http_code'] . "\n";

// Create Subject
$subj_data = json_encode(array("s_name" => "Test Subject"));
$result = makeApiCall($base_url . "/subjects.php", 'POST', $subj_data);
echo "Create Subject - HTTP Code: " . $result['http_code'] . "\n";

// Create Class (assuming department ID 1 exists)
$class_data = json_encode(array("division" => "A", "did" => 1));
$result = makeApiCall($base_url . "/classes.php", 'POST', $class_data);
echo "Create Class - HTTP Code: " . $result['http_code'] . "\n\n";

echo "=== Testing Complete ===\n";
echo "If all tests show HTTP 200/201 codes, your APIs are working correctly!\n";
?>
