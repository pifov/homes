<?php 
	class Session {
		public $version = '1.0.000';
		
		public $session_id;
		private $instance = false;
		private $namespace = 'defaultfm';
		private $started = false;
		
		function __construct($namespace){
			/*if (!$this->instance) {
				if (!empty($namespace)) $this->namespace = $namespace;
				
				$this->init();
				$this->session_id = session_id();
			}*/
			$this->start();
		}
		
		public static function model($namespace = ''){
			return new Session($namespace);
		}
		
		public function start(){
			if(session_id() == '') {
				session_start();
			}
		}
		
		function init(){
			foreach($_SESSION[$this->namespace] as $key => $val) {
				$this->$key = $val;
			}
		}
		
		public function __get($name){
			return (isset($_SESSION[$this->namespace][$name]))?$_SESSION[$this->namespace][$name]:'NOTSET';
		}
		
		public function add($name, $value){
			$this->$name = $value;
		}
		
		public function __set($name, $value){	
			$this->$name = $value;
			$_SESSION[$this->namespace][$name] = $this->$name;		
		}
		
		public function destroy(){
			session_destroy();
		}
	}
?>
