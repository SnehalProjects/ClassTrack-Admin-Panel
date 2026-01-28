<?php
// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: GET, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
    header("Access-Control-Max-Age: 3600");
    http_response_code(200);
    exit();
}

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

include_once '../config/database.php';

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

// Get parameters
$dateParam = isset($_GET['date']) ? $_GET['date'] : date('Y-m-d');
$dayOfWeek = date('l', strtotime($dateParam)); // e.g., "Monday"

// Query to get timetable for the day
// We join with classes, subjects, semesters to get details
// And LEFT JOIN with attendance to check if already submitted for THIS SPECIFIC DATE
$query = "SELECT 
            t.tid, t.semid, t.cid, t.sid, t.batch, t.day_of_week, t.time_start, t.time_end,
            c.division, c.did,
            sub.s_name as subject_name,
            sem.semester_number, sem.year,
            a.aid as attendance_id, a.present_count, a.created_at as submitted_at, a.uid as submitted_by
          FROM timetable t
          JOIN classes c ON t.cid = c.cid
          JOIN subjects sub ON t.sid = sub.sid
          JOIN semesters sem ON t.semid = sem.semid
          LEFT JOIN attendance a ON (
                t.cid = a.cid AND 
                t.sid = a.sid AND 
                t.time_start = a.time_start AND 
                a.date = :date
          )
          WHERE t.day_of_week = :day_of_week
          ORDER BY t.time_start ASC";

$stmt = $db->prepare($query);
$stmt->bindParam(':date', $dateParam);
$stmt->bindParam(':day_of_week', $dayOfWeek);
$stmt->execute();

$classes_arr = array();

while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    extract($row);
    
    // Determine status
    $status = 'pending';
    if ($attendance_id) {
        $status = 'submitted';
    }
    
    // Construct slot ID (composite)
    $slotId = "slot_" . $tid . "_" . $dateParam;
    
    $class_item = array(
        "slot_id" => $slotId,
        "time" => substr($time_start, 0, 5) . "-" . substr($time_end, 0, 5),
        "subject" => $subject_name,
        "className" => "Sem " . $semester_number, // Start with Semester
        "division" => $division,
        "totalStudents" => 60, // Placeholder or fetch from students table count
        "status" => $status,
        "date" => $dateParam,
        "lecturerName" => "Faculty", // Should fetch from faculty assignment if exists
        
        // Metadata needed for submission
        "meta" => array(
            "tid" => $tid,
            "cid" => $cid,
            "sid" => $sid,
            "batch" => $batch,
            "day_of_week" => $day_of_week,
            "time_start" => $time_start,
            "time_end" => $time_end
        )
    );
    
    // Add submission details if exists
    if ($status == 'submitted') {
        $class_item["submittedBy"] = $submitted_by;
        $class_item["submittedAt"] = $submitted_at;
        $class_item["presentCount"] = $present_count;
    }
    
    array_push($classes_arr, $class_item);
}

echo json_encode($classes_arr);
?>
