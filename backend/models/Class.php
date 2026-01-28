<?php
require_once '../config/database.php';

class ClassModel {
    private $conn;
    private $table_name = "classes";

    public $cid;
    public $division;
    public $did;
    public $semid;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create Class
    public function create() {
        $query = "INSERT INTO " . $this->table_name . " (division, did, semid) VALUES (:division, :did, :semid)";
        
        $stmt = $this->conn->prepare($query);

        $this->division = htmlspecialchars(strip_tags($this->division));
        $this->did = htmlspecialchars(strip_tags($this->did));
        $this->semid = !empty($this->semid) ? htmlspecialchars(strip_tags($this->semid)) : null;
        
        $stmt->bindParam(":division", $this->division);
        $stmt->bindParam(":did", $this->did);
        $stmt->bindParam(":semid", $this->semid);
        
        return $stmt->execute();
    }

    // Read Classes with Department Names and Semester Info
    public function read() {
        $query = "SELECT c.cid, c.division, c.did, c.semid, d.d_name as department_name, s.semester_number, s.year 
                  FROM " . $this->table_name . " c 
                  LEFT JOIN departments d ON c.did = d.did 
                  LEFT JOIN semesters s ON c.semid = s.semid
                  ORDER BY d.d_name ASC, c.division ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt;
    }

    // Read Single Class
    public function readOne() {
        $query = "SELECT c.cid, c.division, c.did, c.semid, d.d_name as department_name, s.semester_number, s.year 
                  FROM " . $this->table_name . " c 
                  LEFT JOIN departments d ON c.did = d.did 
                  LEFT JOIN semesters s ON c.semid = s.semid
                  WHERE c.cid = :cid LIMIT 0,1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':cid', $this->cid);
        $stmt->execute();
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Update Class
    public function update() {
        $query = "UPDATE " . $this->table_name . " SET division = :division, did = :did, semid = :semid WHERE cid = :cid";
        
        $stmt = $this->conn->prepare($query);

        $this->division = htmlspecialchars(strip_tags($this->division));
        $this->did = htmlspecialchars(strip_tags($this->did));
        $this->semid = !empty($this->semid) ? htmlspecialchars(strip_tags($this->semid)) : null;
        $this->cid = htmlspecialchars(strip_tags($this->cid));
        
        $stmt->bindParam(':division', $this->division);
        $stmt->bindParam(':did', $this->did);
        $stmt->bindParam(':semid', $this->semid);
        $stmt->bindParam(':cid', $this->cid);
        
        return $stmt->execute();
    }

    // Delete Class
    public function delete() {
        $query = "DELETE FROM " . $this->table_name . " WHERE cid = :cid";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':cid', $this->cid);
        
        return $stmt->execute();
    }

    // Check if class exists in department
    public function exists() {
        $query = "SELECT cid FROM " . $this->table_name . " WHERE division = :division AND did = :did AND semid = :semid";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':division', $this->division);
        $stmt->bindParam(':did', $this->did);
        $stmt->bindParam(':semid', $this->semid);
        $stmt->execute();
        
        return $stmt->rowCount() > 0;
    }

    // Get Classes by Department
    public function getByDepartment($did) {
        $query = "SELECT c.cid, c.division, c.did, c.semid, d.d_name as department_name, s.semester_number 
                  FROM " . $this->table_name . " c 
                  LEFT JOIN departments d ON c.did = d.did 
                  LEFT JOIN semesters s ON c.semid = s.semid
                  WHERE c.did = :did 
                  ORDER BY c.division ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':did', $did);
        $stmt->execute();
        
        return $stmt;
    }

    // Count classes
    public function count() {
        $query = "SELECT COUNT(*) as total FROM " . $this->table_name;
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row['total'];
    }

    // Count classes by department
    public function countByDepartment($did) {
        $query = "SELECT COUNT(*) as total FROM " . $this->table_name . " WHERE did = :did";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':did', $did);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row['total'];
    }
}
?>
