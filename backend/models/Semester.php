<?php
require_once '../config/database.php';

class Semester {
    private $conn;
    private $table_name = "semesters";

    public $semid;
    public $semester_number;
    public $year;
    public $active_status;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create Semester
    public function create() {
        $query = "INSERT INTO " . $this->table_name . " (semester_number, year, active_status) VALUES (:semester_number, :year, :active_status)";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize
        $this->semester_number = htmlspecialchars(strip_tags($this->semester_number));
        $this->year = htmlspecialchars(strip_tags($this->year));
        $this->active_status = $this->active_status ? 1 : 0;
        
        // Bind values
        $stmt->bindParam(":semester_number", $this->semester_number);
        $stmt->bindParam(":year", $this->year);
        $stmt->bindParam(":active_status", $this->active_status);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Read Semesters
    public function read() {
        $query = "SELECT semid, semester_number, year, active_status FROM " . $this->table_name . " ORDER BY year DESC, semester_number ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt;
    }

    // Read Single Semester
    public function readOne() {
        $query = "SELECT semid, semester_number, year, active_status FROM " . $this->table_name . " WHERE semid = :semid LIMIT 0,1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':semid', $this->semid);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if($row) {
            $this->semester_number = $row['semester_number'];
            $this->year = $row['year'];
            $this->active_status = $row['active_status'];
            return true;
        }
        return false;
    }

    // Update Semester
    public function update() {
        $query = "UPDATE " . $this->table_name . " SET semester_number = :semester_number, year = :year, active_status = :active_status WHERE semid = :semid";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize
        $this->semester_number = htmlspecialchars(strip_tags($this->semester_number));
        $this->year = htmlspecialchars(strip_tags($this->year));
        $this->active_status = $this->active_status ? 1 : 0;
        $this->semid = htmlspecialchars(strip_tags($this->semid));
        
        // Bind values
        $stmt->bindParam(':semester_number', $this->semester_number);
        $stmt->bindParam(':year', $this->year);
        $stmt->bindParam(':active_status', $this->active_status);
        $stmt->bindParam(':semid', $this->semid);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Delete Semester
    public function delete() {
        $query = "DELETE FROM " . $this->table_name . " WHERE semid = :semid";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize
        $this->semid = htmlspecialchars(strip_tags($this->semid));
        
        // Bind values
        $stmt->bindParam(':semid', $this->semid);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Set Active Semester (deactivate others)
    public function setActive() {
        try {
            // Start transaction
            $this->conn->beginTransaction();
            
            // Deactivate all semesters
            $query1 = "UPDATE " . $this->table_name . " SET active_status = 0";
            $stmt1 = $this->conn->prepare($query1);
            $stmt1->execute();
            
            // Activate current semester
            $query2 = "UPDATE " . $this->table_name . " SET active_status = 1 WHERE semid = :semid";
            $stmt2 = $this->conn->prepare($query2);
            $stmt2->bindParam(':semid', $this->semid);
            $stmt2->execute();
            
            // Commit transaction
            $this->conn->commit();
            return true;
        } catch (Exception $e) {
            // Rollback transaction
            $this->conn->rollback();
            return false;
        }
    }

    // Check if semester exists
    public function exists() {
        $query = "SELECT semid FROM " . $this->table_name . " WHERE semester_number = :semester_number AND year = :year";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':semester_number', $this->semester_number);
        $stmt->bindParam(':year', $this->year);
        $stmt->execute();
        
        if($stmt->rowCount() > 0) {
            return true;
        }
        return false;
    }

    // Get Active Semester
    public function getActive() {
        $query = "SELECT semid, semester_number, year, active_status FROM " . $this->table_name . " WHERE active_status = 1 LIMIT 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Count semesters
    public function count() {
        $query = "SELECT COUNT(*) as total FROM " . $this->table_name;
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row['total'];
    }
}
?>
