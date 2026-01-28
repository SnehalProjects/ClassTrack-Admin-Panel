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
include_once '../models/Class.php';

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

$class = new ClassModel($db);

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Check if specific class ID is requested
        if(isset($_GET['id'])) {
            $class->cid = $_GET['id'];
            $result = $class->readOne();
            if($result) {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(
                        "cid" => $result['cid'],
                        "division" => $result['division'],
                        "did" => $result['did'],
                        "semid" => $result['semid'],
                        "department_name" => $result['department_name'],
                        "semester_number" => isset($result['semester_number']) ? $result['semester_number'] : null
                    )
                ));
            } else {
                http_response_code(404);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Class not found"
                ));
            }
        } else if(isset($_GET['department'])) {
            // Get classes by department
            $did = $_GET['department'];
            $stmt = $class->getByDepartment($did);
            $num = $stmt->rowCount();
            
            if($num > 0) {
                $classes_arr = array();
                $classes_arr["success"] = true;
                $classes_arr["data"] = array();
                
                while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    extract($row);
                    
                    $class_item = array(
                        "cid" => $cid,
                        "division" => $division,
                        "did" => $did,
                        "semid" => $semid,
                        "department_name" => $department_name,
                        "semester_number" => isset($semester_number) ? $semester_number : null
                    );
                    
                    array_push($classes_arr["data"], $class_item);
                }
                
                echo json_encode($classes_arr);
            } else {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(),
                    "message" => "No classes found for this department"
                ));
            }
        } else {
            // Get all classes
            $stmt = $class->read();
            $num = $stmt->rowCount();
            
            if($num > 0) {
                $classes_arr = array();
                $classes_arr["success"] = true;
                $classes_arr["data"] = array();
                
                while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    extract($row);
                    
                    $class_item = array(
                        "cid" => $cid,
                        "division" => $division,
                        "did" => $did,
                        "semid" => $semid,
                        "department_name" => $department_name,
                        "semester_number" => isset($semester_number) ? $semester_number : null
                    );
                    
                    array_push($classes_arr["data"], $class_item);
                }
                
                echo json_encode($classes_arr);
            } else {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(),
                    "message" => "No classes found"
                ));
            }
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->division) && !empty($data->did)) {
            $class->division = $data->division;
            $class->did = $data->did;
            $class->semid = isset($data->semid) ? $data->semid : null;
            
            // Check if class already exists in department and semester
            if($class->exists()) {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Class already exists in this department"
                ));
            } else {
                if($class->create()) {
                    $new_class_id = $db->lastInsertId();
                    
                    // Create batches if provided
                    if (!empty($data->batches) && is_array($data->batches)) {
                        include_once '../models/Batch.php';
                        $batchModel = new Batch($db);
                        $batchModel->class_id = $new_class_id;
                        
                        foreach ($data->batches as $batchName) {
                            $batchModel->batch_name = trim($batchName);
                            $batchModel->create();
                        }
                    }

                    http_response_code(201);
                    echo json_encode(array(
                        "success" => true,
                        "message" => "Class and batches created successfully",
                        "cid" => $new_class_id
                    ));
                } else {
                    http_response_code(503);
                    echo json_encode(array(
                        "success" => false,
                        "message" => "Unable to create class"
                    ));
                }
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Division and Department ID are required"
            ));
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->cid) && !empty($data->division) && !empty($data->did)) {
            $class->cid = $data->cid;
            $class->division = $data->division;
            $class->did = $data->did;
            $class->semid = isset($data->semid) ? $data->semid : null;
            
            if($class->update()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Class updated successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to update class"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Class ID, Division and Department ID are required"
            ));
        }
        break;
        
    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->cid)) {
            $class->cid = $data->cid;
            
            if($class->delete()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Class deleted successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to delete class"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Class ID is required"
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
