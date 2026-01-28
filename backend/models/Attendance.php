<?php
require_once '../config/database.php';

class Attendance {
    private $conn;
    private $table_name = "attendance";

    public $aid;
    public $uid;
    public $cid;
    public $sid;
    public $date;
    public $batch;
    public $day_of_week;
    public $time_start;
    public $time_end;
    public $present_count;
    public $percentage;
    public $summary;
    public $created_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Read Attendance Records
    public function read() {
        $query = "SELECT a.aid, a.uid, a.cid, a.sid, a.date, a.batch, a.day_of_week, 
                         a.time_start, a.time_end, a.present_count, a.percentage, a.summary, a.created_at,
                         u.name as faculty_name,
                         c.division, d.d_name as department_name,
                         s.s_name as subject_name
                  FROM " . $this->table_name . " a
                  LEFT JOIN users u ON a.uid = u.uid
                  LEFT JOIN classes c ON a.cid = c.cid
                  LEFT JOIN departments d ON c.did = d.did
                  LEFT JOIN subjects s ON a.sid = s.sid
                  ORDER BY a.date DESC, a.time_start ASC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt;
    }

    // Create Attendance Record
    public function create() {
        $query = "INSERT INTO " . $this->table_name . "
                (uid, cid, sid, date, batch, day_of_week, time_start, time_end, present_count, percentage, summary, created_at)
                VALUES
                (:uid, :cid, :sid, :date, :batch, :day_of_week, :time_start, :time_end, :present_count, :percentage, :summary, :created_at)";

        $stmt = $this->conn->prepare($query);

        // Sanitize
        $this->uid = htmlspecialchars(strip_tags($this->uid));
        $this->cid = htmlspecialchars(strip_tags($this->cid));
        $this->sid = htmlspecialchars(strip_tags($this->sid));
        $this->date = htmlspecialchars(strip_tags($this->date));
        $this->batch = htmlspecialchars(strip_tags($this->batch));
        $this->day_of_week = htmlspecialchars(strip_tags($this->day_of_week));
        $this->time_start = htmlspecialchars(strip_tags($this->time_start));
        $this->time_end = htmlspecialchars(strip_tags($this->time_end));
        $this->present_count = htmlspecialchars(strip_tags($this->present_count));
        $this->percentage = htmlspecialchars(strip_tags($this->percentage));
        $this->summary = htmlspecialchars(strip_tags($this->summary));
        $this->created_at = htmlspecialchars(strip_tags($this->created_at));

        // Bind
        $stmt->bindParam(":uid", $this->uid);
        $stmt->bindParam(":cid", $this->cid);
        $stmt->bindParam(":sid", $this->sid);
        $stmt->bindParam(":date", $this->date);
        $stmt->bindParam(":batch", $this->batch);
        $stmt->bindParam(":day_of_week", $this->day_of_week);
        $stmt->bindParam(":time_start", $this->time_start);
        $stmt->bindParam(":time_end", $this->time_end);
        $stmt->bindParam(":present_count", $this->present_count);
        $stmt->bindParam(":percentage", $this->percentage);
        $stmt->bindParam(":summary", $this->summary);
        $stmt->bindParam(":created_at", $this->created_at);

        if($stmt->execute()) {
            $this->aid = $this->conn->lastInsertId();
            return true;
        }

        return false;
    }
}
?>
