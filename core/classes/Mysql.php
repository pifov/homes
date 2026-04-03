<?php

if (!defined('DEBUG')) { define('DEBUG', false); }
if (!defined('DB_HOST')) { define('DB_HOST', 'localhost'); }
if (!defined('DB_USER')) { define('DB_USER', false); }
if (!defined('DB_PASS')) { define('DB_PASS', false); }
if (!defined('DB_NAME')) { define('DB_NAME', false); }
if (!defined('DB_PORT')) { define('DB_PORT', '3306'); }
if (!defined('DB_PREFIX')) { define('DB_PREFIX', ''); }
if (!defined('DB_ENCODING')) { define('DB_ENCODING', 'UTF8'); }
if (!defined('MEMCACHE_HOST')) { define('MEMCACHE_HOST', 'localhost'); }
if (!defined('MEMCACHE_PORT')) { define('MEMCACHE_PORT', '11211'); }
if (!defined('USE_MEMCACHE')) { define('USE_MEMCACHE', false); }
 
class Mysql {

	protected $db_connection = false;
	protected $db_cache_connection;
	protected $db_cache_error = false;
	private $db_errors = array();

	function __construct() {
		$this->db_connect();
	}
	
	function getErrors() {
		if (empty($this->db_errors)) {
			return false;
		}
		return $this->db_errors;
	}
	
	function checkConnectionData() {
		$this->db_errors = array();
		if (!DB_USER) $this->db_errors['connection'][] = 'MYSQL User name not set!';
		if (!DB_PASS) $this->db_errors['connection'][] = 'MYSQL User password not set!';
		if (!DB_NAME) $this->db_errors['connection'][] = 'MYSQL Data base is not selected!';
		return empty($this->db_errors);
	}
	
	function db_connect() {
		if ( !$this->checkConnectionData() || $this->db_connection ) {
			return false;
		}
		$this->db_connection = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
		if ($this->db_connection->connect_error && DEBUG) {
			echo printf("Error: %s", mysqli_connect_error());
			die();
		}
		$this->db_connection->set_charset(DB_ENCODING);
	}

	function db_cache_connect() {
		if (!is_object($this->db_cache_connection)) {
			$this->db_cache_connection = @memcache_connect(MEMCACHE_HOST, MEMCACHE_PORT);
			if (!$this->db_cache_connection) {
				$this->db_cache_error = true;
				return false;
			}
		}
		return $this->db_cache_connection;
	}

	function db_query($query, $affected = false, $affectedOnly = false, $insertId = false) {
		$result['rows'] = array();
		if (!$this->db_connection) {
			return $result;
		}
		
		$res = $this->db_connection->query($query);
		if ($res = $this->db_connection->query($query)) {
			if ($affected) { $result['affected'] = $this->db_connection->affected_rows; }
			if ($insertId) { $result['id'] = $this->db_connection->insert_id; }
			if (!$affectedOnly) {
				while ($row = $res->fetch_array(MYSQLI_ASSOC)) {
					$result['rows'][] = $row;
				}
			}
			if (is_resource($res)) {
				$res->close();
			}
		} else {
			$this->db_errors['query']['string'] = $query;
			$this->db_errors['query']['error'] = $this->db_connection->error;
			$result = null;
		}
		return $result;
	}

	function db_execquery($query, $insertId = false, $affected = false, $affectedOnly = false) {
		$this->db_connect();
		if (!is_object($this->db_connection)) return false;
		if ($res = $this->db_connection->query($query)) {
			$result = $res;
			if ($affected||$insertId){
				$result = array();
				$result['res'] = $res;
			}
			if ($affected) {$result['affected'] = $this->db_connection->affected_rows;}
			if ($insertId) {$result['id'] = $this->db_connection->insert_id;}
			if (is_resource($res)) {
				$res->close();
			}
		} else {
			echo printf("Error: %s\r\nQuery: %s", $this->db_connection->error, $query);
			die();
		}
		return $result;
	}

	function db_cache_query($query, $time = 1) {
		if (!USE_MEMCACHE){
			return $this->db_query($query);
		}
		$this->db_cache_connect();
		
		$key = md5($query);
		if (($this->db_cache_error) || (!$result = memcache_get($this->db_cache_connection, $key))) {
			$result = $this->db_query('/*CACHED*/'.$query);
			if (!$this->db_cache_error) {
				memcache_add($this->db_cache_connection, $key, $result, false, (($time)?$time*60:0));
			}
		}
		return $result;
	}
	
	function db_affected($query) {
		$rows = $this->db_query($query, true, true);
		return $rows['affected'];
	}

	function db_paged($query, $rows = 100, $page = 1, $cache = false) {
		$page = ($this->secureInt($page) == 0) ? 1 : $page;
		
		if (is_array($query)) {
			$query = $this->db_select($query['table'], $query['what'], @$query['where'], @$query['order'], @$query['limit'], true);
		}
		
		$allPages = $this->db_affected($query);
		$query .= ' LIMIT ' . (($page - 1) * $rows) . ',' . $this->secureInt($rows);
		
		if ($cache) {
		   $result = $this->db_cache_query($query, $cache);
		} else {
		   $result = $this->db_query($query);
        }
		$result['pages'] = (($allPages == 0) ? 1 : ceil($allPages / $rows));
		if (!isset($result['rows'])) {
			$result['rows'] = array();
		}
		return $result;
	}

	static function db_format_paging($pages, $cfg, $current = 1, $limit = 10) {
		$pagingConfig = array(
			'format' => '', 
			'pause' => '<span>...</span>', 
			'btn_prev' => '&laquo;', 
			'btn_next' => '&raquo;',
			'current' => '<p class="%s">%d</p>');
		if (!is_array($cfg)) {
			$pagingConfig['format'] = $cfg;
		} else {
			$pagingConfig['pause'] = isset($cfg['pause'])?$cfg['pause']:$pagingConfig['pause'];
			$pagingConfig['btn_prev'] = isset($cfg['btn_prev'])?$cfg['btn_prev']:$pagingConfig['btn_prev'];
			$pagingConfig['btn_next'] = isset($cfg['btn_next'])?$cfg['btn_next']:$pagingConfig['btn_next'];
			$pagingConfig['current'] = isset($cfg['current'])?$cfg['current']:$pagingConfig['current'];
			$pagingConfig['format'] = isset($cfg['format'])?$cfg['format']:$pagingConfig['format'];
		}
		$result = '';
		if ($pages == 1) {
			return $result;
		}
		$current = (($this->secureInt($current)) ? $this->secureInt($current) : 1);
		$range_lower = 1;
		$range_higher = $pages;
		if ($pages > $limit) {
			$range_lower = ($current - floor($limit/2));
			$range_higher = ($current + floor($limit/2));
			if (($range_lower >= 1) && ($range_higher <= $pages))  {
				$range = range($range_lower, $range_higher);
				if ($range_lower > 1) { array_unshift($range, '...'); }
				if ($range_higher < $pages) { array_push($range, '...'); }
			} elseif ($range_lower == 0) {
				$range = range(1, $range_higher + 1);
				array_push($range, '...');
			} elseif ($range_higher == ($pages+1)) {
				$range = range($range_lower-1, $pages);
				array_unshift($range, '...');
			} elseif ($range_lower < 0) {
				$range = range(1, $range_higher + (1 - $range_lower));
				array_push($range, '...');
			} elseif ($range_higher > $pages) {
				$range = range(($range_lower - ($range_higher - $pages)), $pages);
				array_unshift($range, '...');
			}
		} else {
			$range = range($range_lower, $range_higher);
		}
		if ($current > 1) { array_unshift($range, '<'); }
		if ($current < $pages) { array_push($range, '>'); }
		foreach($range as $i) {
			if ($i == '<') {
				$result .= sprintf($pagingConfig['format'], ($current-1), 'prevPage', $pagingConfig['btn_prev']);
			} elseif ($i == '>') {
				$result .= sprintf($pagingConfig['format'], ($current+1), 'nextPage', $pagingConfig['btn_next']);
			} elseif ($i == '...') {
				$result .= $pagingConfig['pause'];
			} else {
				if ($i == $current) {
					$result .= sprintf($pagingConfig['current'], 'currentPage', $i);
				} else {
					$result .= sprintf($pagingConfig['format'], $i,'linkPage', $i);
				}
			}
		}
		return $result;
	}
	
}
?>