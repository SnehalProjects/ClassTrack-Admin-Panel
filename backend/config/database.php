<?php
// Disable error reporting for production/API
ini_set('display_errors', 0);
error_reporting(E_ALL);

class Database {
    private $host = '127.0.0.1';
    private $port = '3306';
    private $db_name = 'smart_attendance';
    private $username = 'root';
    private $password = '';
    private $conn;

    public function getConnection() {
        $this->conn = null;
        
        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";port=" . $this->port . ";dbname=" . $this->db_name,
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch(PDOException $exception) {
            // echo "Connection error: " . $exception->getMessage();
            // Don't echo error, just return null so API can handle it gracefully
            error_log("Connection error: " . $exception->getMessage());
        }
        
        return $this->conn;
    }
}
?>
