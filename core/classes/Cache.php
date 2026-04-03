<?php 
	class Cache {
		private static $objinstance;
	
		public $version = '1.0.000000';
		
		public static function model(){
			if (!self::$objinstance) {
				$c = __CLASS__;
				self::$objinstance = new $c();
			}
			return self::$objinstance;
		}
		
		function isWritable($fdir) {
			return is_writable($fdir);
		}
		
		function saveToFile($contents, $filename = ''){
			if (empty($filename)) $filename = md5($contents);
			if ($this->isWritable(Application::$_config->get("CACHE_DIR"))) {
				file_put_contents(Application::$_config->get("CACHE_DIR").'/'.$filename, $contents);
			} else ApplicationErrors::addError('Can not write to: '.Application::$_config->get("CACHE_DIR").'/'.$filename);
		}
	}

?>