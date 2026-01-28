<?php
require_once '../config/database.php';
require_once '../models/Batch.php';

class Division {
    private $conn;
    private $table_name = "divisions";

    public $did;
    public $division_name;
    public $department_id;
    public $created_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function read() {
        $query = "SELECT d.*, dept.d_name as department_name 
                 FROM " . $this->table_name . " d
                 LEFT JOIN departments dept ON d.department_id = dept.did
                 ORDER BY d.division_name ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table_name . " 
                 (division_name, department_id) 
                 VALUES (:division_name, :department_id)";
        
        $stmt = $this->conn->prepare($query);
        
        $this->division_name = htmlspecialchars(strip_tags($this->division_name));
        $this->department_id = (int)$this->department_id;
        
        $stmt->bindParam(":division_name", $this->division_name);
        $stmt->bindParam(":department_id", $this->department_id);
        
        if($stmt->execute()) {
            $this->did = $this->conn->lastInsertId();
            
            // Create a default batch for this division
            $batch = new Batch($this->conn);
            $batch->batch_name = 'A';
            $batch->division_id = $this->did;
            $batch->create();
            
            return $this->did;
        }
        
        return false;
    }

    public function readOne() {
        $query = "SELECT d.*, dept.d_name as department_name 
                 FROM " . $this->table_name . " d
                 LEFT JOIN departments dept ON d.department_id = dept.did
                 WHERE d.did = ? 
                 LIMIT 0,1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->did);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if($row) {
            $this->did = $row['did'];
            $this->division_name = $row['division_name'];
            $this->department_id = $row['department_id'];
            $this->created_at = $row['created_at'];
            $this->department_name = $row['department_name'];
            return true;
        }
        
        return false;
    }

    public function update() {
        $query = "UPDATE " . $this->table_name . " 
                 SET division_name = :division_name, 
                     department_id = :department_id
                 WHERE did = :did";
        
        $stmt = $this->conn->prepare($query);
        
        $this->did = (int)$this->did;
        $this->division_name = htmlspecialchars(strip_tags($this->division_name));
        $this->department_id = (int)$this->department_id;
        
        $stmt->bindParam(":did", $this->did);
        $stmt->bindParam(":division_name", $this->division_name);
        $stmt->bindParam(":department_id", $this->department_id);
        
        return $stmt->execute();
    }

    public function delete() {
        // First, delete all batches in this division
        $batch = new Batch($this->conn);
        $batch->deleteByDivision($this->did);
        
        // Then delete the division
        $query = "DELETE FROM " . $this->table_name . " WHERE did = ?";
        $stmt = $this->conn->prepare($query);
        $this->did = (int)$this->did;
        $stmt->bindParam(1, $this->did);
        
        return $stmt->execute();
    }
    
    public function deleteByDepartment($department_id) {
        // Get all divisions in this department
        $query = "SELECT did FROM " . $this->table_name . " WHERE department_id = ?";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $department_id);
        $stmt->execute();
        
        $divisions = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Delete all batches in each division
        $batch = new Batch($this->conn);
        foreach ($divisions as $div) {
            $batch->deleteByDivision($div['did']);
        }
        
        // Then delete all divisions in this department
        $query = "DELETE FROM " . $this->table_name . " WHERE department_id = ?";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $department_id);
        
        return $stmt->execute();
    }
    
    public function getByDepartment($department_id) {
        $query = "SELECT * FROM " . $this->table_name . " 
                 WHERE department_id = ? 
                 ORDER BY division_name ASC";
        
        $stmt = $this->conn->prepare($query);
        $department_id = (int)$department_id;
        $stmt->bindParam(1, $department_id);
        $stmt->execute();
        
        return $stmt;
    }
    
    public function existsInDepartment() {
        $query = "SELECT did FROM " . $this->table_name . " 
                 WHERE division_name = ? 
                 AND department_id = ?";
        
        if($this->did) {
            $query .= " AND did != ?";
        }
        
        $stmt = $this->conn->prepare($query);
        
        $this->division_name = htmlspecialchars(strip_tags($this->division_name));
        $this->department_id = (int)$this->department_id;
        
        $stmt->bindParam(1, $this->division_name);
        $stmt->bindParam(2, $this->department_id);
        
        if($this->did) {
            $stmt->bindParam(3, $this->did);
        }
        
        $stmt->execute();
        
        return $stmt->rowCount() > 0;
    }
    
    public function getBatches() {
        $batch = new Batch($this->conn);
        return $batch->getByDivision($this->did);
    }
}
?>
