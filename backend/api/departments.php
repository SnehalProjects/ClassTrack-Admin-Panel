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
include_once '../models/Department.php';

$database = new Database();
$db = $database->getConnection();

if ($db === null) {
    http_response_code(500);
    echo json_encode(array(
        "success" => false,
        "message" => "Database connection failed. Please check backend configuration."
    ));
    exit();
}

$department = new Department($db);

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Check if specific department ID is requested
        if(isset($_GET['id'])) {
            $department->did = $_GET['id'];
            if($department->readOne()) {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(
                        "did" => $department->did,
                        "d_name" => $department->d_name
                    )
                ));
            } else {
                http_response_code(404);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Department not found"
                ));
            }
        } else {
            // Get all departments
            $stmt = $department->read();
            $num = $stmt->rowCount();
            
            if($num > 0) {
                $departments_arr = array();
                $departments_arr["success"] = true;
                $departments_arr["data"] = array();
                
                while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    extract($row);
                    
                    $department_item = array(
                        "did" => $did,
                        "d_name" => $d_name
                    );
                    
                    array_push($departments_arr["data"], $department_item);
                }
                
                echo json_encode($departments_arr);
            } else {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(),
                    "message" => "No departments found"
                ));
            }
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->d_name)) {
            $department->d_name = $data->d_name;
            
            // Check if department already exists
            if($department->exists()) {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Department already exists"
                ));
            } else { 
                if($department->create()) {
                    http_response_code(201);
                    echo json_encode(array(
                        "success" => true,
                        "message" => "Department created successfully",
                        "data" => array(
                            "did" => $department->did,
                            "d_name" => $department->d_name
                        )
                    ));
                } else {
                    http_response_code(503);
                    echo json_encode(array(
                        "success" => false,
                        "message" => "Unable to create department"
                    ));
                }
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Department name is required"
            ));
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->did) && !empty($data->d_name)) {
            $department->did = $data->did;
            $department->d_name = $data->d_name;
            
            if($department->update()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Department updated successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to update department"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Department ID and name are required"
            ));
        }
        break;
        
    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->did)) {
            $department->did = $data->did;
            
            if($department->delete()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Department deleted successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to delete department"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Department ID is required"
            ));
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(array(
            "success" => false,
            "message" => "Method not allowed"
        ));
        break;
}
?>
