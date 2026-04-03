<?php 
	class Breadcrumbs {
		public $version = '1.0.130720';
		public $parts = array();
		private static $instance = null;
		
		public static function model(){
			if (self::$instance === null) {
				self::$instance = new Breadcrumbs();
			}
			return self::$instance;
		}
		
		public function setCrumbs($links){
			if (!is_array($links)) return false;
			if (isset($links['name']))
				$this->parts[] = $links;
			else 	
				$this->parts = array_merge($this->parts, $links);
		}
		
		public function printCrumbs($separator = '/'){
			$html = '';
			if (empty($this->parts)) return;
			foreach($this->parts as $key => $val){
				if (isset($val['url']))
					$html .= '<a href="'.Application::$_config->ROOTURL.$val['url'].'">'.$val['name'].'</a>';
				else	
					$html .= '<span>'.$val['name'].'</span>';
				if ($key < (count($this->parts)-1)) $html .= ' '.$separator.' ';
			}
			return $html;
		}
	}
?>
