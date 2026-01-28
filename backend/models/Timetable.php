<?php
require_once '../config/database.php';

class Timetable {
    private $conn;
    private $table_name = "timetable";

    public $tid;
    public $semid;
    public $cid;
    public $sid;
    public $batch;
    public $day_of_week;
    public $time_start;
    public $time_end;
    public $created_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Read Timetable
    public function read() {
        $query = "SELECT t.tid, t.semid, t.cid, t.sid, t.batch, t.day_of_week, t.time_start, t.time_end, t.created_at,
                         s.semester_number, s.year,
                         c.division, d.d_name as department_name,
                         sub.s_name as subject_name
                  FROM " . $this->table_name . " t
                  LEFT JOIN semesters s ON t.semid = s.semid
                  LEFT JOIN classes c ON t.cid = c.cid
                  LEFT JOIN departments d ON c.did = d.did
                  LEFT JOIN subjects sub ON t.sid = sub.sid
                  ORDER BY t.day_of_week, t.time_start";

        $stmt = $this->conn->prepare($query);
        if (!$stmt->execute()) {
            $error = $stmt->errorInfo();
            throw new Exception("Timetable read query failed: " . $error[2]);
        }

        return $stmt;
    }

    // Read One Timetable Entry
    public function readOne() {
        $query = "SELECT t.tid, t.semid, t.cid, t.sid, t.batch, t.day_of_week, t.time_start, t.time_end, t.created_at,
                         s.semester_number, s.year,
                         c.division, d.d_name as department_name,
                         sub.s_name as subject_name
                  FROM " . $this->table_name . " t
                  LEFT JOIN semesters s ON t.semid = s.semid
                  LEFT JOIN classes c ON t.cid = c.cid
                  LEFT JOIN departments d ON c.did = d.did
                  LEFT JOIN subjects sub ON t.sid = sub.sid
                  WHERE t.tid = ?
                  LIMIT 0,1";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->tid);
        if (!$stmt->execute()) {
            $error = $stmt->errorInfo();
            throw new Exception("Timetable readOne query failed: " . $error[2]);
        }

        return $stmt;
    }

    // Create Timetable Entry
    public function create() {
        $query = "INSERT INTO " . $this->table_name . "
                (semid, cid, sid, batch, day_of_week, time_start, time_end)
                VALUES
                (:semid, :cid, :sid, :batch, :day_of_week, :time_start, :time_end)";

        $stmt = $this->conn->prepare($query);

        // Sanitize
        $this->semid = htmlspecialchars(strip_tags($this->semid));
        $this->cid = htmlspecialchars(strip_tags($this->cid));
        $this->sid = htmlspecialchars(strip_tags($this->sid));
        $this->batch = htmlspecialchars(strip_tags($this->batch));
        $this->day_of_week = htmlspecialchars(strip_tags($this->day_of_week));
        $this->time_start = htmlspecialchars(strip_tags($this->time_start));
        $this->time_end = htmlspecialchars(strip_tags($this->time_end));

        // Bind
        $stmt->bindParam(":semid", $this->semid);
        $stmt->bindParam(":cid", $this->cid);
        $stmt->bindParam(":sid", $this->sid);
        $stmt->bindParam(":batch", $this->batch);
        $stmt->bindParam(":day_of_week", $this->day_of_week);
        $stmt->bindParam(":time_start", $this->time_start);
        $stmt->bindParam(":time_end", $this->time_end);

        if($stmt->execute()) {
            $this->tid = $this->conn->lastInsertId();
            return true;
        }
        
        return false;

        return false;
    }

    // Update Timetable Entry
    public function update() {
        $query = "UPDATE " . $this->table_name . "
                SET
                    semid = :semid,
                    cid = :cid,
                    sid = :sid,
                    batch = :batch,
                    day_of_week = :day_of_week,
                    time_start = :time_start,
                    time_end = :time_end
                WHERE
                    tid = :tid";

        $stmt = $this->conn->prepare($query);

        // Sanitize
        $this->semid = htmlspecialchars(strip_tags($this->semid));
        $this->cid = htmlspecialchars(strip_tags($this->cid));
        $this->sid = htmlspecialchars(strip_tags($this->sid));
        $this->batch = htmlspecialchars(strip_tags($this->batch));
        $this->day_of_week = htmlspecialchars(strip_tags($this->day_of_week));
        $this->time_start = htmlspecialchars(strip_tags($this->time_start));
        $this->time_end = htmlspecialchars(strip_tags($this->time_end));
        $this->tid = htmlspecialchars(strip_tags($this->tid));

        // Bind
        $stmt->bindParam(":semid", $this->semid);
        $stmt->bindParam(":cid", $this->cid);
        $stmt->bindParam(":sid", $this->sid);
        $stmt->bindParam(":batch", $this->batch);
        $stmt->bindParam(":day_of_week", $this->day_of_week);
        $stmt->bindParam(":time_start", $this->time_start);
        $stmt->bindParam(":time_end", $this->time_end);
        $stmt->bindParam(":tid", $this->tid);

        if($stmt->execute()) {
            return true;
        }

        return false;
    }

    // Delete Timetable Entry
    public function delete() {
        $query = "DELETE FROM " . $this->table_name . " WHERE tid = ?";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->tid);

        if($stmt->execute()) {
            return true;
        }

        return false;
    }
}
?>
