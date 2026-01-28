<?php
require_once '../config/database.php';

class User {
    private $conn;
    private $table_name = "users";

    public $uid;
    public $name;
    public $email;
    public $password_hash;
    public $role;
    public $did;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create User
    public function create() {
        $query = "INSERT INTO " . $this->table_name . 
                 " (name, email, password_hash, role, did) 
                  VALUES (:name, :email, :password_hash, :role, :did)";
        
        $stmt = $this->conn->prepare($query);

        $this->name = htmlspecialchars(strip_tags($this->name));
        $this->email = htmlspecialchars(strip_tags($this->email));
        $this->password_hash = password_hash($this->password_hash, PASSWORD_DEFAULT);
        $this->role = htmlspecialchars(strip_tags($this->role));
        $this->did = htmlspecialchars(strip_tags($this->did));

        $stmt->bindParam(":name", $this->name);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":password_hash", $this->password_hash);
        $stmt->bindParam(":role", $this->role);
        $stmt->bindParam(":did", $this->did);

        return $stmt->execute();
    }

    // Read Users with Departments
    public function read() {
        $query = "SELECT u.uid, u.name, u.email, u.role, u.did, d.d_name AS department_name
                  FROM " . $this->table_name . " u
                  LEFT JOIN departments d ON u.did = d.did
                  ORDER BY u.name ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt;
    }

    // Read One User
    public function readOne() {
        $query = "SELECT u.uid, u.name, u.email, u.role, u.did, d.d_name AS department_name
                  FROM " . $this->table_name . " u
                  LEFT JOIN departments d ON u.did = d.did
                  WHERE u.uid = :uid LIMIT 1";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":uid", $this->uid);
        $stmt->execute();

        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Update User
    public function update() {
        $query = "UPDATE " . $this->table_name . 
                 " SET name = :name, email = :email, role = :role, did = :did 
                   WHERE uid = :uid";
        
        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(":name", $this->name);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":role", $this->role);
        $stmt->bindParam(":did", $this->did);
        $stmt->bindParam(":uid", $this->uid);

        return $stmt->execute();
    }

    // Update Password
    public function updatePassword() {
        $query = "UPDATE " . $this->table_name . " 
                  SET password_hash = :password_hash 
                  WHERE uid = :uid";

        $this->password_hash = password_hash($this->password_hash, PASSWORD_DEFAULT);

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":password_hash", $this->password_hash);
        $stmt->bindParam(":uid", $this->uid);

        return $stmt->execute();
    }

    // Delete User
    public function delete() {
        $query = "DELETE FROM " . $this->table_name . " WHERE uid = :uid";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":uid", $this->uid);

        return $stmt->execute();
    }

    // Check Email Exists
    public function emailExists() {
        $query = "SELECT uid FROM " . $this->table_name . " WHERE email = :email";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":email", $this->email);
        $stmt->execute();

        return $stmt->rowCount() > 0;
    }

    // Login (Authenticate)
    public function authenticate($email, $password) {
        $query = "SELECT uid, name, email, password_hash, role, did 
                  FROM " . $this->table_name . " 
                  WHERE email = :email LIMIT 1";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":email", $email);
        $stmt->execute();

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($row && password_verify($password, $row["password_hash"])) {
            return $row;
        }

        return false;
    }
}
?>
