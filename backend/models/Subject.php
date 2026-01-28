<?php
require_once '../config/database.php';

class Subject {
    private $conn;
    private $table_name = "subjects";

    public $sid;
    public $s_name;
    public $subject_code;
    public $did;
    public $semid;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create Subject
    public function create() {
        $query = "INSERT INTO " . $this->table_name . " (s_name, subject_code, did, semid) VALUES (:s_name, :subject_code, :did, :semid)";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize
        $this->s_name = htmlspecialchars(strip_tags($this->s_name));
        $this->subject_code = htmlspecialchars(strip_tags($this->subject_code));
        $this->did = htmlspecialchars(strip_tags($this->did));
        $this->semid = !empty($this->semid) ? htmlspecialchars(strip_tags($this->semid)) : null;
        
        // Bind values
        $stmt->bindParam(":s_name", $this->s_name);
        $stmt->bindParam(":subject_code", $this->subject_code);
        $stmt->bindParam(":did", $this->did);
        $stmt->bindParam(":semid", $this->semid);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Read Subjects
    public function read() {
        $query = "SELECT s.sid, s.s_name, s.subject_code, s.did, s.semid, d.d_name as department_name, sem.semester_number, sem.year 
                  FROM " . $this->table_name . " s 
                  LEFT JOIN departments d ON s.did = d.did 
                  LEFT JOIN semesters sem ON s.semid = sem.semid
                  ORDER BY s.s_name ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt;
    }

    // Read Single Subject
    public function readOne() {
        $query = "SELECT s.sid, s.s_name, s.subject_code, s.did, s.semid, d.d_name as department_name, sem.semester_number, sem.year 
                  FROM " . $this->table_name . " s 
                  LEFT JOIN departments d ON s.did = d.did 
                  LEFT JOIN semesters sem ON s.semid = sem.semid
                  WHERE s.sid = :sid LIMIT 0,1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':sid', $this->sid);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if($row) {
            $this->s_name = $row['s_name'];
            $this->subject_code = $row['subject_code'];
            $this->did = $row['did'];
            $this->semid = $row['semid'];
            return true;
        }
        return false;
    }

    // Update Subject
    public function update() {
        $query = "UPDATE " . $this->table_name . " SET s_name = :s_name, subject_code = :subject_code, did = :did, semid = :semid WHERE sid = :sid";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize
        $this->s_name = htmlspecialchars(strip_tags($this->s_name));
        $this->subject_code = htmlspecialchars(strip_tags($this->subject_code));
        $this->did = htmlspecialchars(strip_tags($this->did));
        $this->semid = !empty($this->semid) ? htmlspecialchars(strip_tags($this->semid)) : null;
        $this->sid = htmlspecialchars(strip_tags($this->sid));
        
        // Bind values
        $stmt->bindParam(':s_name', $this->s_name);
        $stmt->bindParam(':subject_code', $this->subject_code);
        $stmt->bindParam(':did', $this->did);
        $stmt->bindParam(':semid', $this->semid);
        $stmt->bindParam(':sid', $this->sid);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Delete Subject
    public function delete() {
        $query = "DELETE FROM " . $this->table_name . " WHERE sid = :sid";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize
        $this->sid = htmlspecialchars(strip_tags($this->sid));
        
        // Bind values
        $stmt->bindParam(':sid', $this->sid);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Check if subject exists
    public function exists() {
        $query = "SELECT sid FROM " . $this->table_name . " WHERE subject_code = :subject_code OR (s_name = :s_name AND did = :did AND semid = :semid)";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':subject_code', $this->subject_code);
        $stmt->bindParam(':s_name', $this->s_name);
        $stmt->bindParam(':did', $this->did);
        $stmt->bindParam(':semid', $this->semid);
        $stmt->execute();
        
        if($stmt->rowCount() > 0) {
            return true;
        }
        return false;
    }

    // Search subjects
    public function search($search_term) {
        $query = "SELECT s.sid, s.s_name, s.subject_code, s.did, s.semid, d.d_name as department_name, sem.semester_number 
                  FROM " . $this->table_name . " s 
                  LEFT JOIN departments d ON s.did = d.did 
                  LEFT JOIN semesters sem ON s.semid = sem.semid
                  WHERE s.s_name LIKE :search_term OR s.subject_code LIKE :search_term 
                  ORDER BY s.s_name ASC";
        
        $stmt = $this->conn->prepare($query);
        $search_term = "%" . $search_term . "%";
        $stmt->bindParam(':search_term', $search_term);
        $stmt->execute();
        
        return $stmt;
    }

    // Count subjects
    public function count() {
        $query = "SELECT COUNT(*) as total FROM " . $this->table_name;
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row['total'];
    }
}
?>
