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
include_once '../models/Timetable.php';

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

$timetable = new Timetable($db);

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch($method) {
        case 'GET':
            if(isset($_GET['id'])) {
                $timetable->tid = $_GET['id'];
                $stmt = $timetable->readOne();
                $num = $stmt->rowCount();

                if($num > 0) {
                    $row = $stmt->fetch(PDO::FETCH_ASSOC);
                    extract($row);

                    $timetable_item = array(
                        "tid" => $tid,
                        "semid" => $semid,
                        "cid" => $cid,
                        "sid" => $sid,
                        "batch" => $batch,
                        "day_of_week" => $day_of_week,
                        "time_start" => $time_start,
                        "time_end" => $time_end,
                        "created_at" => $created_at,
                        "semester_info" => "Sem " . $semester_number . " (" . $year . ")",
                        "class_info" => $division,
                        "subject_name" => $subject_name,
                        "department_name" => $department_name
                    );

                    echo json_encode(array(
                        "success" => true,
                        "data" => $timetable_item
                    ));
                } else {
                    http_response_code(404);
                    echo json_encode(array(
                        "success" => false,
                        "message" => "Timetable entry not found"
                    ));
                }
            } else {
                $stmt = $timetable->read();
                $num = $stmt->rowCount();

                if($num > 0) {
                    $timetable_arr = array();
                    $timetable_arr["success"] = true;
                    $timetable_arr["data"] = array();

                    while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                        extract($row);

                        $timetable_item = array(
                            "tid" => $tid,
                            "semid" => $semid,
                            "cid" => $cid,
                            "sid" => $sid,
                            "batch" => $batch,
                            "day_of_week" => $day_of_week,
                            "time_start" => $time_start,
                            "time_end" => $time_end,
                            "created_at" => $created_at,
                            "semester_info" => "Sem " . $semester_number . " (" . $year . ")",
                            "class_info" => $division,
                            "subject_name" => $subject_name,
                            "department_name" => $department_name
                        );

                        array_push($timetable_arr["data"], $timetable_item);
                    }

                    echo json_encode($timetable_arr);
                } else {
                    echo json_encode(array(
                        "success" => true,
                        "data" => array(), 
                        "message" => "No timetable entries found"
                    ));
                }
            }
            break;

        case 'POST':
            $data = json_decode(file_get_contents("php://input"));

            if(
                !empty($data->semid) &&
                !empty($data->cid) &&
                !empty($data->sid) &&
                !empty($data->day_of_week) &&
                !empty($data->time_start) &&
                !empty($data->time_end)
            ) {
                $timetable->semid = $data->semid;
                $timetable->cid = $data->cid;
                $timetable->sid = $data->sid;
                $timetable->batch = isset($data->batch) ? $data->batch : '';
                $timetable->day_of_week = $data->day_of_week;
                $timetable->time_start = $data->time_start;
                $timetable->time_end = $data->time_end;

                if($timetable->create()) {
                    http_response_code(201);
                    // Fetch the created item to return it
                    $timetable->tid = $timetable->tid; // Already set in create()
                    // We could do a readOne here if we wanted full joined data back
                    
                    echo json_encode(array(
                        "success" => true,
                        "message" => "Timetable entry created successfully",
                        "data" => array(
                            "tid" => $timetable->tid,
                            "created_at" => date('Y-m-d H:i:s')
                        )
                    ));
                } else {
                    http_response_code(503);
                    echo json_encode(array(
                        "success" => false,
                        "message" => "Unable to create timetable entry"
                    ));
                }
            } else {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Incomplete data. Please provide semid, cid, sid, day_of_week, time_start and time_end"
                ));
            }
            break;

        case 'PUT':
            $data = json_decode(file_get_contents("php://input"));

            if(!empty($data->tid)) {
                $timetable->tid = $data->tid;
                $timetable->semid = $data->semid;
                $timetable->cid = $data->cid;
                $timetable->sid = $data->sid;
                $timetable->batch = isset($data->batch) ? $data->batch : '';
                $timetable->day_of_week = $data->day_of_week;
                $timetable->time_start = $data->time_start;
                $timetable->time_end = $data->time_end;

                if($timetable->update()) {
                    echo json_encode(array(
                        "success" => true,
                        "message" => "Timetable entry updated successfully",
                        "data" => $data // return what was sent
                    ));
                } else {
                    http_response_code(503);
                    echo json_encode(array(
                        "success" => false,
                        "message" => "Unable to update timetable entry"
                    ));
                }
            } else {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Timetable ID is required"
                ));
            }
            break;

        case 'DELETE':
            $data = json_decode(file_get_contents("php://input"));

            if(!empty($data->tid)) {
                $timetable->tid = $data->tid;

                if($timetable->delete()) {
                    echo json_encode(array(
                        "success" => true,
                        "message" => "Timetable entry deleted successfully"
                    ));
                } else {
                    http_response_code(503);
                    echo json_encode(array(
                        "success" => false,
                        "message" => "Unable to delete timetable entry"
                    ));
                }
            } else {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Timetable ID is required"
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
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(array(
        "success" => false,
        "message" => "Server Error: " . $e->getMessage()
    ));
}
?>
