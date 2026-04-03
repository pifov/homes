<?php
    class MysqlPDO {
        private string $host;
        private string $user;
        private string $pass;
        private string $db_name;
        private string $charset;
        private array $options;
        private mixed $connection;

        function __construct($host, $user, $pass, $db_name, $charset = 'utf8mb4') {
            $this->host = $host;
            $this->user = $user;
            $this->pass = $pass;
            $this->db_name = $db_name;
            $this->charset = $charset;

            $this->options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // Handle errors as exceptions
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,        // Fetch results as associative arrays
                PDO::ATTR_EMULATE_PREPARES   => false,                   // Use native prepared statements
                PDO::MYSQL_ATTR_FOUND_ROWS => true
            ];

            
        }

        function connect(){
            $dsn = "mysql:host=$this->host;dbname=$this->db_name;charset=$this->charset";
            $this->connection = new PDO($dsn, $this->user, $this->pass, $this->options);
        }

        function db_query($query){
            $result['rows'] = [];
            try {
                $this->connect();
                $statement = $this->connection->prepare($query);
                $statement->execute();
                $result['rows'] = $statement->fetchAll();
            } catch (PDOException $e) {
                $result['error'] = $e->getMessage();
            }
            return $result;
        }

        function db_execquery($query, $insertId = false, $affected = false, $affectedOnly = false) {
            $result = [];

            try {
                $this->connect();
                $statement = $this->connection->prepare($query);
                $statement->execute();

                if ($insertId) {
                    $result['id'] = $this->connection->lastInsertId();
                }

                if ($affected) {
                    $result['affected'] = $statement->rowCount();
                }
            } catch (PDOException $e) {    
                $result['error'] = $e->getMessage();
            }

            return $result;
        }

    }
?>