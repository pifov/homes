<?php 
	class TextTools {
		public $version = '1.0.000';
		
		private static $instance = false;

		function __construct(){
		}
		
		public static function model(){
			if (!self::$instance) self::$instance = new TextTools;
			return self::$instance;
		}
		
		public function cutString($str, $parameters = array()){
			$strlen = mb_strlen($str);
			if (isset($parameters['length'])) {
				if ($strlen <= $parameters['length']) return $str;
				$cutat = $parameters['length'];
			}			
			
			if (isset($parameters['percents'])) {
				$cutat = ($strlen*$parameters['percents'])/100;
			}
			$buf = mb_substr($str, 0, $cutat);
			if (isset($parameters['cutchar'])) $buf = mb_substr($buf, 0, mb_strripos($buf, $parameters['cutchar']));
			
			return $buf.((isset($parameters['addtoend']))?$parameters['addtoend']:'');
		}
		
	}
?>
