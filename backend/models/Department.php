<?php
require_once '../config/database.php';
require_once '../models/Division.php';
require_once '../models/Batch.php';

class Department {
    private $conn;
    private $table_name = "departments";

    public $did;
    public $d_name;
    public $has_divisions;
    public $created_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create Department
    public function create() {
        $query = "INSERT INTO " . $this->table_name . " (d_name, has_divisions) VALUES (:d_name, :has_divisions)";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize
        $this->d_name = htmlspecialchars(strip_tags($this->d_name));
        $this->has_divisions = isset($this->has_divisions) ? (bool)$this->has_divisions : true;
        
        // Bind values
        $stmt->bindParam(":d_name", $this->d_name);
        $stmt->bindParam(":has_divisions", $this->has_divisions, PDO::PARAM_BOOL);
        
        if($stmt->execute()) {
            $this->did = $this->conn->lastInsertId();
            
            // If department doesn't have divisions, create a default division
            if (!$this->has_divisions) {
                $this->createDefaultDivision();
            }
            
            return $this->did;
        }
        
        return false;
    }
    
    private function createDefaultDivision() {
        $division = new Division($this->conn);
        $division->division_name = 'Default';
        $division->department_id = $this->did;
        
        if ($division_id = $division->create()) {
            // Create a default batch for this division
            $batch = new Batch($this->conn);
            $batch->batch_name = 'A';
            $batch->division_id = $division_id;
            $batch->create();
            
            return true;
        }
        
        return false;
    }

    // Read Departments
    public function read() {
        $query = "SELECT d.*, 
                    (SELECT COUNT(*) FROM divisions WHERE department_id = d.did) as division_count
                  FROM " . $this->table_name . " d 
                  ORDER BY d.d_name ASC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }

    // Read Single Department
    public function readOne() {
        $query = "SELECT * FROM " . $this->table_name . " WHERE did = ? LIMIT 0,1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->did);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if($row) {
            $this->did = $row['did'];
            $this->d_name = $row['d_name'];
            $this->has_divisions = (bool)$row['has_divisions'];
            $this->created_at = $row['created_at'];
            return true;
        }
        
        return false;
    }

    // Update Department
    public function update() {
        $query = "UPDATE " . $this->table_name . " 
                 SET d_name = :d_name, 
                     has_divisions = :has_divisions
                 WHERE did = :did";
        
        $stmt = $this->conn->prepare($query);
        
        $this->did = htmlspecialchars(strip_tags($this->did));
        $this->d_name = htmlspecialchars(strip_tags($this->d_name));
        $this->has_divisions = isset($this->has_divisions) ? (bool)$this->has_divisions : true;
        
        $stmt->bindParam(":did", $this->did);
        $stmt->bindParam(":d_name", $this->d_name);
        $stmt->bindParam(":has_divisions", $this->has_divisions, PDO::PARAM_BOOL);
        
        if($stmt->execute()) {
            // If changing from having divisions to not having divisions, create default division if none exists
            if (!$this->has_divisions) {
                $division = new Division($this->conn);
                $division->department_id = $this->did;
                $divisions = $division->getByDepartment($this->did)->fetchAll(PDO::FETCH_ASSOC);
                
                if (empty($divisions)) {
                    $this->createDefaultDivision();
                }
            }
            
            return true;
        }
        
        return false;
    }

    // Delete Department
    public function delete() {
        // First, delete all batches in all divisions of this department
        $batch = new Batch($this->conn);
        $division = new Division($this->conn);
        
        // Get all divisions in this department
        $divisions = $division->getByDepartment($this->did)->fetchAll(PDO::FETCH_ASSOC);
        
        // Delete all batches in each division
        foreach ($divisions as $div) {
            $batch->deleteByDivision($div['did']);
        }
        
        // Then delete all divisions in this department
        $division->deleteByDepartment($this->did);
        
        // Finally, delete the department
        $query = "DELETE FROM " . $this->table_name . " WHERE did = ?";
        $stmt = $this->conn->prepare($query);
        $this->did = htmlspecialchars(strip_tags($this->did));
        $stmt->bindParam(1, $this->did);
        
        if($stmt->execute()) {
            return true;
        }
        
        return false;
    }

    // Check if department exists
    public function exists() {
        $query = "SELECT did FROM " . $this->table_name . " WHERE d_name = ?";
        $stmt = $this->conn->prepare($query);
        $this->d_name = htmlspecialchars(strip_tags($this->d_name));
        $stmt->bindParam(1, $this->d_name);
        $stmt->execute();
        
        if($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            $this->did = $row['did'];
            return true;
        }
        
        return false;
    }

    // Count departments
    public function count() {
        $query = "SELECT COUNT(*) as total FROM " . $this->table_name;
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row['total'];
    }
}
?>
