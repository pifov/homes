<?php 
	class JsManager {
		public $version = '1.0.000000';
		
		private $jsVariables = array();
		private $jsScripts = array(
			'top' => array(),
			'bottom' => array()
		);
	
		function __construct($arr = array(), $position = 'top' ){
			foreach ($arr as $defaultjs) {
				$this->jsScripts[ $position ][md5($defaultjs)] = $defaultjs;
			}
		}
		
		public function setVariable($varArray = array()){
			$this->jsVariables = $this->jsVariables + $varArray;
		}
		
		public function addJs($jsfile, $addfirst = false, $position = 'top') {
			if (is_array($jsfile)) {
				if ( $addfirst ){
					$this->jsScripts[$position] = $jsfile + $this->jsScripts[$position];
				} else {
					$this->jsScripts[$position] = $this->jsScripts[$position]+$jsfile;
				}
			} else {
				if ( $addfirst ) {
					$this->jsScripts[$position] = array(md5($jsfile) => $jsfile) + $this->jsScripts[$position];
				} else {
					$this->jsScripts[$position][md5($jsfile)] = $jsfile;
				}
			}	
		}
		
		public function removeJs($jsfile) {
			unset($this->jsScripts['top'][md5($jsfile)]);
			unset($this->jsScripts['bottom'][md5($jsfile)]);
		}
		
		public function printVariables() {
			$html = 'var jsVars = '.json_encode($this->jsVariables).';';
			Cache::model()->saveToFile($html, 'variables.js');
			$this->addJs(Application::$_config->get("CACHEURL").'variables.js?t='.time(), true);
		}
		
		public function loadLocalization($lang){
			$result = DBrecord::model()->select()->from('site_texts')
				->add_condition('`group`', "adminJsText")
				->add_condition('`lang`', $lang)
				->queryAll();
			$texts = array();
			if ($result) {
				foreach($result['rows'] as $t){
					$texts[$t['key']] = $t['site_text'];
				}
			} else ApplicationErrors::addError('There is no text marked to be available in the JavaScript');
			return 'var jsTexts = '.json_encode($texts).';';
		}
		
		private function isLocalFile($jsUrl){
			return strpos($jsUrl, Application::$_config->get("ROOTURL")) !== False;
		}
		
		private function getFileSize($jsUrl){
			$relativePath = str_replace(Application::$_config->get("ROOTURL"), '', $jsUrl);
			$filePath = Application::$_config->get("ROOT_DIR").'/'.$relativePath;
			if (file_exists($filePath)) {
				return filesize($filePath);
			}
			return 0;
		}
		
		private function addParameter($jsUrl, $name, $value){
			if (strpos($jsUrl, '?') !== False) {
				return $jsUrl .= '&' . $name . '=' . $value;
			} else {
				return $jsUrl .= '?' . $name . '=' . $value;
			}
		}
		
		public function jsHtml( $position = 'top' ) {
			$this->printVariables();
			$html = '';
			foreach ($this->jsScripts[ $position ] as $js) {
				if ($this->isLocalFile($js)) {
					$fileSize = $this->getFileSize($js);
					$js = $this->addParameter($js, 'fsz', $fileSize);
				}
				$html .= '<script src="'.$js.'" type="text/javascript"></script>'."\r\n";
			}
			return $html;
		}
	}
?>
