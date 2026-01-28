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
include_once '../models/User.php';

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

$user = new User($db);

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Check if specific user ID is requested
        if(isset($_GET['id'])) {
            $user->uid = $_GET['id'];
            $result = $user->readOne();
            if($result) {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(
                        "uid" => $result['uid'],
                        "name" => $result['name'],
                        "email" => $result['email'],
                        "role" => $result['role'],
                        "did" => $result['did'],
                        "department_name" => $result['department_name']
                    )
                ));
            } else {
                http_response_code(404);
                echo json_encode(array(
                    "success" => false,
                    "message" => "User not found"
                ));
            }
        } else if(isset($_GET['role'])) {
            // Get users by role
            $role = $_GET['role'];
            $stmt = $user->getByRole($role);
            $num = $stmt->rowCount();
            
            if($num > 0) {
                $users_arr = array();
                $users_arr["success"] = true;
                $users_arr["data"] = array();
                
                while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    extract($row);
                    
                    $user_item = array(
                        "uid" => $uid,
                        "name" => $name,
                        "email" => $email,
                        "role" => $role,
                        "did" => $did,
                        "department_name" => $department_name
                    );
                    
                    array_push($users_arr["data"], $user_item);
                }
                
                echo json_encode($users_arr);
            } else {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(),
                    "message" => "No users found with this role"
                ));
            }
        } else if(isset($_GET['department'])) {
            // Get users by department
            $did = $_GET['department'];
            $stmt = $user->getByDepartment($did);
            $num = $stmt->rowCount();
            
            if($num > 0) {
                $users_arr = array();
                $users_arr["success"] = true;
                $users_arr["data"] = array();
                
                while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    extract($row);
                    
                    $user_item = array(
                        "uid" => $uid,
                        "name" => $name,
                        "email" => $email,
                        "role" => $role,
                        "did" => $did,
                        "department_name" => $department_name
                    );
                    
                    array_push($users_arr["data"], $user_item);
                }
                
                echo json_encode($users_arr);
            } else {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(),
                    "message" => "No users found in this department"
                ));
            }
        } else {
            // Get all users
            $stmt = $user->read();
            $num = $stmt->rowCount();
            
            if($num > 0) {
                $users_arr = array();
                $users_arr["success"] = true;
                $users_arr["data"] = array();
                
                while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    extract($row);
                    
                    $user_item = array(
                        "uid" => $uid,
                        "name" => $name,
                        "email" => $email,
                        "role" => $role,
                        "did" => $did,
                        "department_name" => $department_name
                    );
                    
                    array_push($users_arr["data"], $user_item);
                }
                
                echo json_encode($users_arr);
            } else {
                echo json_encode(array(
                    "success" => true,
                    "data" => array(),
                    "message" => "No users found"
                ));
            }
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->name) && !empty($data->email) && !empty($data->password) && !empty($data->role) && !empty($data->did)) {
            $user->name = $data->name;
            $user->email = $data->email;
            $user->password_hash = $data->password;
            $user->role = $data->role;
            $user->did = $data->did;
            
            // Check if email already exists
            if($user->emailExists()) {
                http_response_code(400);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Email already exists"
                ));
            } else {
                if($user->create()) {
                    http_response_code(201);
                    echo json_encode(array(
                        "success" => true,
                        "message" => "User created successfully"
                    ));
                } else {
                    http_response_code(503);
                    echo json_encode(array(
                        "success" => false,
                        "message" => "Unable to create user"
                    ));
                }
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "Name, email, password, role, and department are required"
            ));
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->uid)) {
            $user->uid = $data->uid;
            $user->name = $data->name;
            $user->email = $data->email;
            $user->role = $data->role;
            $user->did = $data->did;
            
            // Check if updating password
            if(isset($data->password) && !empty($data->password)) {
                $user->password_hash = $data->password;
                if($user->updatePassword()) {
                    echo json_encode(array(
                        "success" => true,
                        "message" => "User updated successfully"
                    ));
                } else {
                    http_response_code(503);
                    echo json_encode(array(
                        "success" => false,
                        "message" => "Unable to update user"
                    ));
                }
            } else {
                if($user->update()) {
                    echo json_encode(array(
                        "success" => true,
                        "message" => "User updated successfully"
                    ));
                } else {
                    http_response_code(503);
                    echo json_encode(array(
                        "success" => false,
                        "message" => "Unable to update user"
                    ));
                }
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "User ID is required"
            ));
        }
        break;
        
    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->uid)) {
            $user->uid = $data->uid;
            
            if($user->delete()) {
                echo json_encode(array(
                    "success" => true,
                    "message" => "User deleted successfully"
                ));
            } else {
                http_response_code(503);
                echo json_encode(array(
                    "success" => false,
                    "message" => "Unable to delete user"
                ));
            }
        } else {
            http_response_code(400);
            echo json_encode(array(
                "success" => false,
                "message" => "User ID is required"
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
