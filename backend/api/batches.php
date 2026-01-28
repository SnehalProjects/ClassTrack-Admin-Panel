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
include_once '../models/Batch.php';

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

$batch = new Batch($db);

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Get batches by division
        if(isset($_GET['division_id'])) {
            $division_id = $_GET['division_id'];
            $stmt = $batch->getByDivision($division_id);
            $batches = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            echo json_encode(array(
                "success" => true,
                "data" => $batches
            ));
        } 
        // Get single batch
        else if(isset($_GET['id'])) {
            $batch->bid = $_GET['id'];
            if($batch->readOne()) {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(
                        "bid" => $batch->bid,
                        "batch_name" => $batch->batch_name,
                        "division_id" => $batch->division_id
                    )
                ));
            } else {
                http_response_code(404);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Batch not found"
                ));
            }
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->batch_name) && !empty($data->division_id)) {
            $batch->batch_name = $data->batch_name;
            $batch->division_id = $data->division_id;
            
            // Check if batch already exists in this division
            if($batch->existsInDivision()) {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Batch already exists in this division"
                ));
                exit();
            }
            
            if($batch->create()) {
                http_response_code(201);
                echo json_encode(array(
                    "success" => true,
                    "message" => "Batch created successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to create batch"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Unable to create batch. Data is incomplete."
            ));
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->bid) && !empty($data->batch_name) && !empty($data->division_id)) {
            $batch->bid = $data->bid;
            $batch->batch_name = $data->batch_name;
            $batch->division_id = $data->division_id;
            
            // Check if batch already exists in this division (excluding current batch)
            if($batch->existsInDivision()) {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Batch already exists in this division"
                ));
                exit();
            }
            
            if($batch->update()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Batch updated successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to update batch"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Unable to update batch. Data is incomplete."
            ));
        }
        break;
        
    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->bid)) {
            $batch->bid = $data->bid;
            
            if($batch->delete()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "Batch deleted successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to delete batch"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Unable to delete batch. Batch ID is missing."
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
