<?php
	namespace systemcheck;

	class ConfigFile extends Base {
		
		private $messages;
		
		public function check(){
			return $this->checkConfigFile();
		}
		
		public function getMessages() {
			return $this->messages;
		}
	
		private function checkConfigFile(){
			$constants = array(
				'VIEWS_DIR',
				'LAYOUT_DIR',
				'BLOCKS_DIR',
				'BLOCKSURL',
				'LANGUAGES_DIR',
				'UPLOAD_DIR',
				'CACHE_DIR',
				'DOMAIN',
				'ROOTURL',
				'PUBLICURL',
				'GALLERYURL',
				'CACHEURL',
				'SHAREDURL',
				'MULTILANGUAL',
				'DEFAULTLANGUAGE',
				'DEFAULTADMIN',
				'ADMINMENUSLANGUAGE',
				'LANGUAGES',
				'SALT',
				'PEPPER',
				'LOGIN',
				'BREAKONERROR',
				'PRINTAPPMESSAGESS',
				'PJSBASEPATH',
			);

			$missingConstants = array();
			$configConstantsArray = \Application::$_config->getConfigArray();
			foreach( $constants as $val ) {
				if ( !array_key_exists( $val, $configConstantsArray) ) {
					$missingConstants[] = $val;
				}
			}
			if ( count( $missingConstants ) > 0 ) {
				$this->messages[] = "Има липсващи константи в Config.php ( ".implode(', ', $missingConstants)." )";
			}
			return ( count( $missingConstants ) == 0 );
		}
	}
?>
