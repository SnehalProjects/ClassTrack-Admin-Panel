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
include_once '../models/Semester.php';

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

$semester = new Semester($db);

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Check if specific semester ID is requested
        if(isset($_GET['id'])) {
            $semester->semid = $_GET['id'];
            if($semester->readOne()) {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(
                        "semid" => $semester->semid,
                        "semester_number" => $semester->semester_number,
                        "year" => $semester->year,
                        "active_status" => (bool)$semester->active_status
                    )
                ));
            } else {
                http_response_code(404);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Semester not found"
                ));
            }
        } else if(isset($_GET['active'])) {
            // Get active semester
            $activeSemester = $semester->getActive();
            if($activeSemester) {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(
                        "semid" => $activeSemester['semid'],
                        "semester_number" => $activeSemester['semester_number'],
                        "year" => $activeSemester['year'],
                        "active_status" => (bool)$activeSemester['active_status']
                    )
                ));
            } else {
                echo json_encode(array(
                    "success" => true,
                    "data" => null,
                    "message" => "No active semester found"
                ));
            }
        } else {
            // Get all semesters
            $stmt = $semester->read();
            $num = $stmt->rowCount();
            
            if($num > 0) {
                $semesters_arr = array();
                $semesters_arr["success"] = true;
                $semesters_arr["data"] = array();
                
                while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    extract($row);
                    
                    $semester_item = array(
                        "semid" => $semid,
                        "semester_number" => $semester_number,
                        "year" => $year,
                        "active_status" => (bool)$active_status
                    );
                    
                    array_push($semesters_arr["data"], $semester_item);
                }
                
                echo json_encode($semesters_arr);
            } else {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(),
                    "message" => "No semesters found"
                ));
            }
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->semester_number) && !empty($data->year)) {
            $semester->semester_number = $data->semester_number;
            $semester->year = $data->year;
            $semester->active_status = isset($data->active_status) ? $data->active_status : false;
            
            // Check if semester already exists
            if($semester->exists()) {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Semester already exists"
                ));
            } else {
                if($semester->create()) {
                    http_response_code(201);
                    echo json_encode(array(
                        "success" => true,
                        "message" => "Semester created successfully"
                    ));
                } else {
                    http_response_code(503);
                    echo json_encode(array(
                        "success" => false,
                        "message" => "Unable to create semester"
                    ));
                }
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Semester number and year are required"
            ));
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->semid)) {
            $semester->semid = $data->semid;
            $semester->semester_number = $data->semester_number;
            $semester->year = $data->year;
            $semester->active_status = isset($data->active_status) ? $data->active_status : false;
            
            if($semester->update()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Semester updated successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to update semester"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Semester ID is required"
            ));
        }
        break;
        
    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->semid)) {
            $semester->semid = $data->semid;
            
            if($semester->delete()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Semester deleted successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to delete semester"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Semester ID is required"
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
