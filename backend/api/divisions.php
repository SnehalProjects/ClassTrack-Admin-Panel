<?php
// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    header("Access-Control-Allow-Origin: http://localhost:5173");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
    header("Access-Control-Max-Age: 3600");
    http_response_code(200);
    exit();
}

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

include_once '../config/database.php';
include_once '../models/Division.php';

$database = new Database();
$db = $database->getConnection();

if ($db === null) {
    http_response_code(500);
    echo json_encode(array(
        "success" => false,
        "message" => "Database connection failed."
    ));
    exit();
}

$division = new Division($db);

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Get divisions by department
        if(isset($_GET['department_id'])) {
            $department_id = $_GET['department_id'];
            $stmt = $division->getByDepartment($department_id);
            $divisions = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            echo json_encode(array(
                "success" => true,
                "data" => $divisions
            ));
        } 
        // Get single division
        else if(isset($_GET['id'])) {
            $division->did = $_GET['id'];
            if($division_data = $division->readOne()) {
                echo json_encode(array(
                    "success" => true,
                    "data" => $division_data
                ));
            } else {
                http_response_code(404);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Division not found"
                ));
            }
        }
        // Get all divisions with department names
        else {
            $stmt = $division->read();
            $divisions = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            echo json_encode(array(
                "success" => true,
                "data" => $divisions
            ));
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->division_name) && !empty($data->department_id)) {
            $division->division_name = $data->division_name;
            $division->department_id = $data->department_id;
            
            // Check if division already exists in this department
            if($division->existsInDepartment()) {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Division already exists in this department"
                ));
                exit();
            }
            
            if($division_id = $division->create()) {
                http_response_code(201);
                echo json_encode(array(
                    "success" => true,
                    "message" => "Division created successfully",
                    "division_id" => $division_id
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to create division"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Unable to create division. Data is incomplete."
            ));
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->did) && !empty($data->division_name) && !empty($data->department_id)) {
            $division->did = $data->did;
            $division->division_name = $data->division_name;
            $division->department_id = $data->department_id;
            
            // Check if division already exists in this department (excluding current division)
            if($division->existsInDepartment()) {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Division already exists in this department"
                ));
                exit();
            }
            
            if($division->update()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Division updated successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to update division"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Unable to update division. Data is incomplete."
            ));
        }
        break;
        
    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->did)) {
            $division->did = $data->did;
            
            if($division->delete()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Division deleted successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to delete division"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Unable to delete division. Division ID is missing."
            ));
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(array(
            "success" => false,
            "message" => "Method Not Allowed"
        ));
        break;
}
?>
