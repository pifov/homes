<?php
	class SiteConfigs {

		private $value_keys = [
			"config_title", 
			"config_desc", 
			"config_threshold", 
			"config_expiry",  
			"config_int", 
			"config_float", 
			"config_shorttext", 
			"config_longtext"
		];
		
		function __construct($lang, $tree_id){
			$this->lang = $lang;
			$configs = Items::model($this->lang)
				->itemByTreeId($tree_id)
				->withSubfolders()
				->findBy('config_active', 36)
				->getItems()
				->getResult();

			$this->conf = [];
			foreach($configs as $conf) {
				//if ( $_SERVER['REMOTE_ADDR'] == '85.187.10.222' ){
				//	d($conf);
				//}
				$conf_key = $conf->getProperty("config_key")->getValue();
				$this->conf[$conf_key] = $this->getValues($conf);
			}
		}

		private function getValues($conf){
			$output = [];
			foreach( $this->value_keys as $key ) {
				if ($conf->getProperty($key)->hasValue()) {
					$output[$key] = $conf->getProperty($key)->getValue();
				}
			}

			return $output;
		}

		public function getOption($option_key){
			$this->choosed_option = $option_key;
			return $this;
		}

		public function hasOption($option_key){
			return isset($this->conf[$option_key]);
		}

		public function getOptionValue($value_key){
			$option_key = $this->choosed_option;
			$output = False;
			if (isset($this->conf[$option_key])) {
				//d($this->$option_key["config_int"]);

				if (isset($this->conf[$option_key][$value_key])) {
					$output = $this->conf[$option_key][$value_key];
				}
			}

			return $output;
		}
    }
?>