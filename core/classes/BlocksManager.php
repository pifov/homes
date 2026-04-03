<?php 
	class BlocksManager {
		public $version = '1.0.000';
		
		private static $blockConfig = array(); 
		private static $realpath = ''; 
		private static $realUrl = '';
		private static $blockKey = '';
		private static $texts;
		
		static function loadBlockConfig($path = ''){
			$blockKey = md5($path);
			if (isset(self::$blockConfig[$blockKey])) {
				return self::$blockConfig[$blockKey];
			}
			if (empty($path)) {
				ApplicationErrors::addError('Block path is not specified!');
				return false;
			}
			self::$realpath = Application::$_config->BLOCKS_DIR.'/'.str_replace('.', '/', $path).'/';
			self::$realUrl = Application::$_config->BLOCKSURL.str_replace('.', '/', $path).'/';
			if (!file_exists(self::$realpath.'cfg.php')){ 
				ApplicationErrors::addError('Block configuration file is missing ('.self::$realpath.'cfg.php)');
				return false;
			}
			require_once self::$realpath.'cfg.php';
			//$langObj = new Languages(Application::$_params->lang);
			//self::$texts = $langObj->loadBlockLanguage(self::$realpath);
			//d(self::$texts);
			self::$blockConfig[$blockKey] = $cfg;
			return $cfg; 
		}
		
		public static function renderBlock($blockPath = '', $optionsArr = array()){
			if (!$configArray = self::loadBlockConfig($blockPath)) {
				return false;
			}
			
			if (isset($configArray['cssFile'])) Application::$_css->addCss('siteblocks/'.str_replace('.', '/', $blockPath).'/'.$configArray['cssFile']);
			if (isset($configArray['jsFile']))
				foreach($configArray['jsFile'] as $js) 
					Application::$_js->addJs((strpos($js, 'http://') !== false)?$js:self::$realUrl.'js/'.$js);
			if (file_exists(self::$realpath.'languages/'.Application::$_params->_language.'/blocktexts.lng')) $blockTexts = include self::$realpath.'languages/'.Application::$_params->_language.'/blocktexts.lng';
			if (isset($configArray['jsTexts'])) {
				$blockTextsArray = array();
				foreach($configArray['jsTexts'] as $jsTexsts) {
					if (isset($blockTexts[$jsTexsts])) {
						$blockTextsArray[] = $blockTexts[$jsTexsts];
					}
				}
				Application::$_js->setVariable(array('blockTexts' => $blockTextsArray));
			}
					
			$configArray['blockUrl'] = self::$realUrl;
			ob_start();
			include self::$realpath.'/'.$configArray['blockfile'];
			$contents = ob_get_contents();
			ob_end_clean();			
			return $contents;	
		}
	}
?>