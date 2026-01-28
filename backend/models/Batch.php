<?php
require_once '../config/database.php';

class Batch {
    private $conn;
    private $table_name = "batches";

    public $bid;
    public $batch_name;
    public $class_id;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create Batch
    public function create() {
        $query = "INSERT INTO " . $this->table_name . " (batch_name, class_id) VALUES (:batch_name, :class_id)";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize
        $this->batch_name = htmlspecialchars(strip_tags($this->batch_name));
        $this->class_id = htmlspecialchars(strip_tags($this->class_id));
        
        // Bind values
        $stmt->bindParam(":batch_name", $this->batch_name);
        $stmt->bindParam(":class_id", $this->class_id);
        
        return $stmt->execute();
    }

    // Get batches by class
    public function getByClass($class_id) {
        $query = "SELECT * FROM " . $this->table_name . " WHERE class_id = :class_id ORDER BY batch_name ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':class_id', $class_id);
        $stmt->execute();
        
        return $stmt;
    }

    // Read Single Batch
    public function readOne() {
        $query = "SELECT * FROM " . $this->table_name . " WHERE bid = :bid LIMIT 0,1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':bid', $this->bid);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($row) {
            $this->batch_name = $row['batch_name'];
            $this->class_id = $row['class_id'];
            return true;
        }
        return false;
    }

    // Update Batch
    public function update() {
        $query = "UPDATE " . $this->table_name . " SET batch_name = :batch_name, class_id = :class_id WHERE bid = :bid";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize
        $this->batch_name = htmlspecialchars(strip_tags($this->batch_name));
        $this->class_id = htmlspecialchars(strip_tags($this->class_id));
        $this->bid = htmlspecialchars(strip_tags($this->bid));
        
        // Bind values
        $stmt->bindParam(':batch_name', $this->batch_name);
        $stmt->bindParam(':class_id', $this->class_id);
        $stmt->bindParam(':bid', $this->bid);
        
        return $stmt->execute();
    }

    // Delete Batch
    public function delete() {
        $query = "DELETE FROM " . $this->table_name . " WHERE bid = :bid";
        
        $stmt = $this->conn->prepare($query);
        
        $this->bid = htmlspecialchars(strip_tags($this->bid));
        $stmt->bindParam(':bid', $this->bid);
        
        return $stmt->execute();
    }

    // Check if batch exists in class
    public function existsInClass() {
        $query = "SELECT bid FROM " . $this->table_name . " WHERE batch_name = :batch_name AND class_id = :class_id";
        
        if ($this->bid) {
            $query .= " AND bid != :bid";
        }
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(":batch_name", $this->batch_name);
        $stmt->bindParam(":class_id", $this->class_id);
        
        if ($this->bid) {
            $stmt->bindParam(":bid", $this->bid);
        }
        
        $stmt->execute();
        
        return $stmt->rowCount() > 0;
    }
}
?>
