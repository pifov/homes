<?php 
	class ConfigBase {
		public static $objinstance;
		public $config_values = [];

		function _getConfigArray() {
			$protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] == 'on'?'https':'http';
			return array(
				'VIEWS_DIR' => realpath(dirname(__FILE__).'/../../protected/views/'),
				'LAYOUT_DIR' => realpath(dirname(__FILE__).'/../../protected/layouts/'),
				'BLOCKS_DIR' => realpath(dirname(__FILE__).'/../../siteblocks/'),
				'BLOCKSURL' => $protocol.'://'.$_SERVER['HTTP_HOST'].'/siteblocks/',
				'LANGUAGES_DIR' => realpath(dirname(__FILE__).'/../../protected/languages/'),
				'UPLOAD_DIR' => realpath(dirname(__FILE__).'/../../public/uploads/'),
				'CACHE_DIR' => realpath(dirname(__FILE__).'/../../cache/'),
				'ROOT_DIR' => realpath(dirname(__FILE__).'/../../'),
				'DOMAIN' => $_SERVER['HTTP_HOST'].'/',
				'ROOTURL' => $protocol.'://'.$_SERVER['HTTP_HOST'].'/',
				'PUBLICURL' => $protocol.'://'.$_SERVER['HTTP_HOST'].'/public/',
				'PJSBASEPATH' => $protocol.'://'.$_SERVER['HTTP_HOST'].'/public/admin/js',
				'GALLERYURL' => $protocol.'://'.$_SERVER['HTTP_HOST'].'/public/uploads',
				'CACHEURL' => $protocol.'://'.$_SERVER['HTTP_HOST'].'/cache/',
				'SHAREDURL' => $protocol.'://shared.pagebg.com/',
				'MULTILANGUAL' => true,
				'DEFAULTLANGUAGE' => 'bg_BG',
				'ADMINMENUSLANGUAGE' => 'bg_BG',
				'DEFAULTADMIN' => 'bg_BG',
				'LANGUAGES' => array(
					'bg_BG' => 'BG'
				),
				'SALT' => 'b727046a9e3b',
				'PEPPER' => 'b7db57bd8d6e',
				'LOGIN' => array('Profile', 'login'),
				'BREAKONERROR' => false,
				'PRINTAPPMESSAGESS' => false
			);
		}
		
		function defineConstants() {
			foreach($this->getConstantsArray() as $key => $val) {
				define($key, $val);
			}
		}

		public function get($key) {
			return isset($this->config_values[$key])?$this->config_values[$key]:NULL;
		}
	}
?>