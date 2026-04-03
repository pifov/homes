<?php 
	class StyleManager {
		public $version = '1.0.000';
		
		private $cssFiles = array();
	
		function __construct(){
		}
		
		public function addCss($cssfiles) {
			if (is_array($cssfiles))
				$this->cssFiles = $this->cssFiles+$cssfiles;
			else
				$this->cssFiles[md5($cssfiles)] = $cssfiles;
		}
		
		public function clearCss() {
			$this->cssFiles = array();
		}
		
		private function isLocalFile($jsUrl){
			// return strpos($jsUrl, Application::$_config->ROOTURL) !== False;
			return true;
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
		
		public function cssHtml() {
			$html = '';
			foreach ($this->cssFiles as $css) {
				if ($this->isLocalFile($css)) {
					$fileSize = $this->getFileSize($css);
					$css = $this->addParameter($css, 'fsz', $fileSize);
				}
				$html .= '<link href="'.((strpos($css, 'http') === false)?Application::$_config->get("ROOTURL"):'').$css.'" rel="stylesheet" type="text/css" />'."\r\n";
			}
			return $html;
		}
	}
?>
