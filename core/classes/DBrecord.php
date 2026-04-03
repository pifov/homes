<?php
class DBrecord {
	public $version = '1.2.130731';

	private $sqlstring = '';
	private $pdo_conn;
	private $dbq;
	private $db_errors = array();
	private $db_haserrors = false;
	private $queryparts = array();
	private $queryconditions = array();
	private $groupby = array();
	private $ordercols = array();
	private $queryjoin = array();
	private $insertFields = array();
	private $insertValues = array();
	private $limit = 0;
	private $offset = null;
	private $mode = '';
	private $itemsperpage = '';
	private $prepared = false;
	private $skip_checks = false;
	private $conditions_query_part = '';
	private $the_query = '';
	private $updateQueryParts = '';
	
	public $result = array();

	function __construct() {
		$this->pdo_conn = Application::$db_con;
		//$this->dbq = new Mysql();
		$this->prepared = false;
		// $this->db = $database;
		// if ($this->dbq->getErrors()) {
		// 	$this->db_haserrors = true;
		// 	$db_errors['connection'] = $this->dbq->getErrors();
		// 	return false;
		// }
	}

	public static function model(){
		return new DBrecord();
	}
	
	private function extractTableName(){
		$tableArray = explode(' ', $this->queryparts['from']);
		return $tableArray[0];
	}
	
	public function checkTableExists($table){
		if ($this->skip_checks) {
			return true;
		}
		
		$table_name = $this->extractTableName($table);
		$query = "SHOW TABLES LIKE '".$table_name."'";
		$result = $this->pdo_conn->db_query($query);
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

	public function count(){
		$this->queryparts['select'] = 'COUNT(1) as cnt';
		return $this;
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
	
	public function order(array $orderCols, $backwards_compat = false) {
		foreach( $orderCols as $colName => $orderType ) {
			$this->ordercols[] = ($backwards_compat)?'ANY_VALUE('.$colName.') '.$orderType:$colName.' '.$orderType;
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
		if ( $sign == 'IN' || $sign == 'NOT IN' ) {
			if (!is_array($value)) {
				$value = [$value];
			}
			$this->queryconditions[$relation][] = $column.' IN ("'.implode('","', $value).'")';
		} else if ($sign == 'IS') {
			$this->queryconditions[$relation][] = $column.' '.$sign.' '.addslashes($value);
		} else {
			$this->queryconditions[$relation][] = $column.' '.$sign.' '.$quotes.addslashes($value).$quotes;
		}
		return $this;
	}
	
	public function add_condition_sql($sql, $relation = 'AND') {
		$this->queryconditions[$relation][] = $sql;
	}
	
	public function add_group_by($columns){
		$this->groupby += $columns;
		return $this;
	}
	
	public function add_join($table_name, array $conditions, $join_type = ''){
		$use_table_or_alias = $table_name;

		$table_name_parts = explode("as", $table_name);
		if (count($table_name_parts) > 1){
			$use_table_or_alias = trim($table_name_parts[1]);
		}
		$cond_buffer = array();
		foreach($conditions as $col => $column) {
			$cond_buffer[] = $use_table_or_alias.'.'.$col . ' = ' . $column;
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
		if ($this->skip_checks) {
			return true;
		}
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
		
		$returnVal = is_string($option)?$result['rows'][0][$option]:$result['rows'][0];
		
		return $returnVal;
	}
	
	public function setSql($sql){
		$this->the_query = $sql;
		$this->skip_checks = true;
		return $this;
	}
	
	public function queryAll($printQuery = false){
		if (!$this->skip_checks) {
			$tableExists = $this->checkTableExists($this->queryparts['from']);
			if ( !$tableExists ) {
				$this->db_errors[] = "Table ".$this->queryparts['from']." doesn't exists";
			}
		} else {
			$tableExists = true;
		}
		if ( $this->prepareQuery() && $tableExists) {
			if ($printQuery) {
				echo $this->the_query."\n\n<br><br>";
			}
			if (!$this->result = $this->pdo_conn->db_query($this->the_query)) {
				$this->db_errors['sql'] = $this->db_query->getErrors();
				return $this;
			} 
			if (isset($this->queryparts['paged'])) {
				$countRes = $this->pdo_conn->db_query($this->prepareQuery(true));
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
	
	public function queryValue($field_key, $printQuery = false) {
		$result = $this->queryAll($printQuery);
		return $this->result['rows'][0][$field_key];
	}
	
	public function exec(){
		if ($this->prepareQuery()) {
			if (!$this->result = $this->pdo_conn->db_execquery($this->the_query, true)) {
				$this->db_errors['sql'] = $this->pdo_conn->getErrors();
				return $this;
			}
		}
		
		return $this->result;
	}
	
	public function getCount(){
		$result = $this->queryAll();
		return $result['rows'][0]['cnt'];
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