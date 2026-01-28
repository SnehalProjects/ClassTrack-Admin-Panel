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
include_once '../models/Attendance.php';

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

$attendance = new Attendance($db);

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $stmt = $attendance->read();
        $num = $stmt->rowCount();

        if($num > 0) {
            $attendance_arr = array();
            $attendance_arr["success"] = true;
            $attendance_arr["data"] = array();

            while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                extract($row);

                $attendance_item = array(
                    "aid" => $aid,
                    "uid" => $uid,
                    "cid" => $cid,
                    "sid" => $sid,
                    "date" => $date,
                    "batch" => $batch,
                    "day_of_week" => $day_of_week,
                    "time_start" => $time_start,
                    "time_end" => $time_end,
                    "present_count" => $present_count,
                    "percentage" => $percentage,
                    "summary" => $summary,
                    "created_at" => $created_at,
                    "faculty_name" => $faculty_name,
                    "class_info" => $division, // Combining logic usually done in frontend, but returning raw division here
                    "department_name" => $department_name,
                    "subject_name" => $subject_name
                );

                array_push($attendance_arr["data"], $attendance_item);
            }

            echo json_encode($attendance_arr);
        } else {
            echo json_encode(array(
                "success" => true,
                "data" => array(), 
                "message" => "No attendance records found"
            ));
        }
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));

        if(
            !empty($data->slot_id) && // We will map slot_id to sid/cid/time combination
            !empty($data->present_count) &&
            !empty($data->timestamp)
        ) {
            // For now, we assume the app sends necessary IDs directly or we parse them
            // Depending on how "slot_id" is constructed in the app. 
            // If the app sends 'slot_id', we might need to break it down if it's composite,
            // or expecting the app to send individual fields.
            // Let's assume the app sends individual fields as per our new ApiService plan.
            
            // Re-evaluating based on ApiService plan:
            // App sends: slot_id, present_count, remarks, submitted_by, timestamp
            // BUT our PHP model needs: uid, cid, sid, date, batch, etc.
            
            // We need to support the App's structure or change the App to send what PHP needs.
            // It is easier to make the App send what PHP needs.
            // So we will expect the App to send: uid, cid, sid, date, time_start, time_end...
            
            // Let's implement generic creation based on Model fields
            $attendance->uid = $data->submitted_by; // Assuming submitted_by is the UID
            $attendance->cid = $data->cid ?? null;
            $attendance->sid = $data->sid ?? null;
            $attendance->date = $data->date ?? date('Y-m-d'); 
            $attendance->batch = $data->batch ?? '';
            $attendance->day_of_week = $data->day_of_week ?? '';
            $attendance->time_start = $data->time_start ?? '';
            $attendance->time_end = $data->time_end ?? '';
            $attendance->present_count = $data->present_count;
            $attendance->percentage = $data->percentage ?? 0;
            $attendance->summary = $data->remarks ?? '';
            $attendance->created_at = $data->timestamp ?? date('Y-m-d H:i:s');

            if($attendance->create()) {
                http_response_code(201);
                echo json_encode(array(
                    "success" => true,
                    "message" => "Attendance submitted successfully",
                    "submission_id" => $attendance->aid
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to submit attendance"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Incomplete data. Required: submitted_by, present_count, timestamp"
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
