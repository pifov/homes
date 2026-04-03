<?php 
class DBrecord {
	public $version = '1.2.130731';

	private $sqlstring = '';
	private $dbq;
	private $db_errors = array();
	private $db_haserrors = false;
	private $queryparts = array();
	private $queryconditions = array();
	private $groupby = array();
	private $ordercols = array();
	private $queryjoin = array();
	private $limit = 0;
	private $offset = null;
	private $mode = '';
	private $itemsperpage = '';
	private $prepared = false;
	private $conditions_query_part = '';
	
	public $result = array();

	function __construct($database) {
		$this->dbq = new Mysql();
		$this->prepared = false;
		$this->db = $database;
		if ($this->dbq->getErrors()) {
			$this->db_haserrors = true;
			$db_errors['connection'] = $this->dbq->getErrors();
			return false;
		}
	}

	public static function model($database = ''){
		return new DBrecord($database);
	}
	
	public function checkTableExists($table){
		$query = "SHOW TABLES LIKE '".$table."'";
		$result = $this->dbq->db_query($query);
		return !empty($result['rows']);
	}
	
	public function getErrors(){
		return $this->db_errors;
	}

	public function checkStructure() {
		if (empty($this->queryparts['select'])&&empty($this->queryparts['count'])&&empty($this->queryparts['insert'])&&empty($this->queryparts['update'])&&empty($this->queryparts['delete'])) {
			
		}
		return true;
	}

	public function select($columns = '*'){
		$this->queryparts['select'] = $columns;
		return $this;
	}

	public function insert($table_name){
		$this->queryparts['insert'] = $table_name;
		return $this;
	}
	
	public function update($table_name){
		$this->queryparts['update'] = $table_name;
		return $this;
	}
	
	public function delete($table_name){
		$this->queryparts['delete'] = $table_name;
		return $this;
	}
	
	public function set_values(array $attributes){
		if ( isset( $this->queryparts['insert'] ) ) {
			$this->insertFields = implode("`,`", array_keys($attributes));
			$values = implode("','", $attributes);
			$this->insertValues = str_replace("'null'", 'null', $values);
		} else if( isset( $this->queryparts['update'] ) ) {
			$this->updateQueryParts = [];
			foreach($attributes as $key => $val) {
				$this->updateQueryParts[] = "`".$key."` = '".$val."'";
			}
		}
		return $this;
	}
	
	public function from($table_name){
		$this->queryparts['from'] = $table_name;
		return $this;
	}
	
	public function order(array $orderCols) {
		foreach( $orderCols as $colName => $orderType ) {
			$this->ordercols[] = $colName.' '.$orderType;
		}
		return $this;
	}
	
	public function offset($offset) {
		$this->offset = $offset;
		return $this;
	}
	
	public function limit($limit) {
		$this->limit = $limit;
		return $this;
	}
	
	public function add_condition($column, $value, $sign = '=', $relation = 'AND'){
		$quotes = !is_numeric($value)?"'":"";
		if ( $sign == 'IN' ) {
			if (!is_array($value)) {
				$value = [$value];
			}
			$this->queryconditions[$relation][] = $column.' IN ("'.implode('","', $value).'")';
		} else {
			$this->queryconditions[$relation][] = $column.' '.$sign.' '.$quotes.addslashes($value).$quotes;
		}
		return $this;
	}
	
	public function add_group_by($columns){
		$this->groupby += $columns;
		return $this;
	}
	
	public function add_join($table_name, array $conditions, $join_type = ''){
		$cond_buffer = array();
		foreach($conditions as $col => $column) {
			$cond_buffer[] = $table_name.'.'.$col . ' = ' . $column;
		}
		$this->queryjoin[] = $join_type.' JOIN '.$table_name.' ON '.implode(' AND ', $cond_buffer);
		return $this;
	}
	
	private function assembleWhereClause(){
		if ( empty( $this->queryconditions ) ) {
			return;
		}
		$query_part = array();
		$brackets = isset($this->queryconditions['OR']);
		foreach( $this->queryconditions as $rel => $conditions ) {
			$query_part[$rel] = ($brackets?'(':'').implode(' AND ', $conditions).($brackets?')':'');
		}
		$this->conditions_query_part = $query_part['AND'] . (isset($query_part['OR'])?' OR '.$query_part['OR']:'');
	}

	public function prepareQuery($counts = false){
		$the_query = '';

		if (isset($this->queryparts['insert'])) {
			/* INSERT QUERIES */
			$the_query = "INSERT INTO ".$this->queryparts['insert']." (`".$this->insertFields."`) VALUES ('".$this->insertValues."')";
			/* INSERT QUERIES */
		} else if (isset($this->queryparts['update'])){
			/* UPDATE QUERIES */
			$this->assembleWhereClause();
			$the_query = "UPDATE ".$this->queryparts['update']." SET ".implode(', ', $this->updateQueryParts). " WHERE " . $this->conditions_query_part;
			/* UPDATE QUERIES */
		} else if (isset($this->queryparts['delete'])) {
			/* DELETE QUERIES */
			$this->assembleWhereClause();
			$the_query = "DELETE FROM ".$this->queryparts['delete']. " WHERE " . $this->conditions_query_part;
			/* DELETE QUERIES */
		} else {
			$this->assembleWhereClause();
			if ( $counts ) {
				$this->queryparts['select'] = 'COUNT(1) as cnt';
			}
			foreach( $this->queryparts as $key => $val ) {
				$the_query .= $key . ' ' . $val.' ';
			}
			
			if ( !empty( $this->queryjoin ) ) {
				$the_query .= implode("\n", $this->queryjoin);
			}
			
			if ( !empty( $this->conditions_query_part ) ) {
				$the_query .= ' WHERE ' . $this->conditions_query_part;
			}
			if ( !empty( $this->groupby ) ) {
				$the_query .= ' GROUP BY ' . implode(', ', $this->groupby);
			}
			if ( !empty( $this->ordercols ) ) {
				$the_query .= ' ORDER BY ' . implode(', ', $this->ordercols);
			}
			if ( !empty( $this->limit ) ) {
				$the_query .= ' LIMIT ' . (int)$this->limit;
			}
			if ( !is_null( $this->offset ) ) {
				$the_query .= ' OFFSET ' . (int)$this->offset;
			}
		}

		if (!$this->checkStructure()) {
			return false;
		}
		$this->the_query = $the_query;
		
		return $the_query;
	}
	
	public function queryFirst($option = null){
		$this->limit(1);
		$result = $this->queryAll( is_bool($option) && $option );
		if (!$result) {
			return null;
		}
		
		$returnVal = is_string($option)?$result['rows'][0]['$option']:$result['rows'][0];
		
		return $returnVal;
	}
	
	public function queryAll($printQuery = false){
		$tableExists = $this->checkTableExists($this->queryparts['from']);
		if ( !$tableExists ) {
			$this->db_errors[] = "Table ".$this->queryparts['from']." doesn't exists";
		}
		if ( $this->prepareQuery() && $tableExists) {
			if ($printQuery) {
				echo $this->the_query."\n\n<br><br>";
			}
			if (!$this->result = $this->dbq->db_query($this->the_query)) {
				$this->db_errors['sql'] = $this->dbq->getErrors();
				return $this;
			} 
			if (isset($this->queryparts['paged'])) {
				$countRes = $this->dbq->db_query($this->prepareQuery(true));
				$this->result['pages'] = floor($countRes['rows'][0]['cnt']/$this->itemsperpage)+1;
			}
			if (isset($this->queryparts['count'])) {
				return $this->result['rows'][0]['cnt'];
			} else {
				return (empty($this->result['rows']))?null:$this->result;
			}	
		} else {
			$this->db_haserrors = true;
			return array('rows' => array(), 'errors' => $this->getErrors());
		}
	}
	
	public function exec(){
		if ($this->prepareQuery()) {
			if (!$this->result = $this->dbq->db_execquery($this->the_query, true)) {
				$this->db_errors['sql'] = $this->dbq->getErrors();
				return $this;
			}
		}
		
		return $this->result;
	}
	
	public function showSQL(){
		if ($query = $this->prepareQuery()) {
			echo $query."\r\n\r\n";
			return;
		} 
		return $this;
	}
}
?>