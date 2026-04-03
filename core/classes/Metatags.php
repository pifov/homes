<?php 
	class Metatags {
		public $version = '1.0.260513';
		
		private $metatags = array();
		
		public function addTags($arr = array()){
			foreach($arr as $val) {
				if (is_array($val) && !empty($val)) {
					$keyArray = $val; 
					unset($keyArray['content']);
					$key = md5(serialize($keyArray));
					$this->metatags[$key] = $val;
				} else {
					$keyArray = $arr;
					unset($keyArray['content']);
					$key = md5(serialize($keyArray));
					$this->metatags[$key] = $arr;
					break;
				}	
			}
		}
		
		public function printTags(){
			$html = '';
			if (empty($this->metatags)) return;
			foreach($this->metatags as $meta) {
				if (is_array($meta) && !empty($meta)) {
					$html .= '<meta';
					foreach($meta as $key => $val) {
						if ($key == 'name' && $val=='Title') $html = '<title>'.$meta['content'].'</title>'.$html;
						$html .= ' '.$key.'="'.$val.'"';
					}	
					$html .= ' />'."\r\n";
				}	
			}
			return $html;
		}
	}
?>
