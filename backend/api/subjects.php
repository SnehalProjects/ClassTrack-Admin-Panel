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
include_once '../models/Subject.php';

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

$subject = new Subject($db);

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Check if specific subject ID is requested
        if(isset($_GET['id'])) {
            $subject->sid = $_GET['id'];
            if($subject->readOne()) {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(
                        "sid" => $subject->sid,
                        "s_name" => $subject->s_name,
                        "subject_code" => $subject->subject_code,
                        "did" => $subject->did,
                        "semid" => $subject->semid,
                        "department_name" => $subject->department_name,
                        "semester_number" => isset($subject->semester_number) ? $subject->semester_number : null
                    )
                ));
            } else {
                http_response_code(404);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Subject not found"
                ));
            }
        } else if(isset($_GET['search'])) {
            // Search subjects
            $search_term = $_GET['search'];
            $stmt = $subject->search($search_term);
            $num = $stmt->rowCount();
            
            if($num > 0) {
                $subjects_arr = array();
                $subjects_arr["success"] = true;
                $subjects_arr["data"] = array();
                
                while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    extract($row);
                    
                    $subject_item = array(
                        "sid" => $sid,
                        "s_name" => $s_name,
                        "subject_code" => $subject_code,
                        "did" => $did,
                        "semid" => $semid,
                        "department_name" => $department_name,
                        "semester_number" => isset($semester_number) ? $semester_number : null
                    );
                    
                    array_push($subjects_arr["data"], $subject_item);
                }
                
                echo json_encode($subjects_arr);
            } else {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(),
                    "message" => "No subjects found matching search term"
                ));
            }
        } else {
            // Get all subjects
            $stmt = $subject->read();
            $num = $stmt->rowCount();
            
            if($num > 0) {
                $subjects_arr = array();
                $subjects_arr["success"] = true;
                $subjects_arr["data"] = array();
                
                while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    extract($row);
                    
                    $subject_item = array(
                        "sid" => $sid,
                        "s_name" => $s_name,
                        "subject_code" => $subject_code,
                        "did" => $did,
                        "semid" => $semid,
                        "department_name" => $department_name,
                        "semester_number" => isset($semester_number) ? $semester_number : null
                    );
                    
                    array_push($subjects_arr["data"], $subject_item);
                }
                
                echo json_encode($subjects_arr);
            } else {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(),
                    "message" => "No subjects found"
                ));
            }
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->s_name) && !empty($data->subject_code) && !empty($data->did)) {
            $subject->s_name = $data->s_name;
            $subject->subject_code = $data->subject_code;
            $subject->did = $data->did;
            $subject->semid = isset($data->semid) ? $data->semid : null;
            
            // Check if subject already exists
            if($subject->exists()) {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Subject code or name already exists in this department"
                ));
            } else {
                if($subject->create()) {
                    http_response_code(201);
                    echo json_encode(array(
                        "success" => true,
                        "message" => "Subject created successfully"
                    ));
                } else {
                    http_response_code(503);
                    echo json_encode(array(
                        "success" => false,
                        "message" => "Unable to create subject"
                    ));
                }
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Subject name, code, and department are required"
            ));
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->sid) && !empty($data->s_name) && !empty($data->subject_code) && !empty($data->did)) {
            $subject->sid = $data->sid;
            $subject->s_name = $data->s_name;
            $subject->subject_code = $data->subject_code;
            $subject->did = $data->did;
            $subject->semid = isset($data->semid) ? $data->semid : null;
            
            if($subject->update()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Subject updated successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to update subject"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Subject ID and name are required"
            ));
        }
        break;
        
    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->sid)) {
            $subject->sid = $data->sid;
            
            if($subject->delete()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Subject deleted successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to delete subject"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Subject ID is required"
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
