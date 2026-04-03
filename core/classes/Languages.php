<?php 
	class Languages {
		private static $objinstance;

		public $version = '1.1.160614';
		public $cLang;
		public $defLang;
		public $texts;

		public static function model($lang = false, $deflang = ''){
			if (!$lang) $lang = Application::$_params->_language;
			if (!self::$objinstance) {
				$c = __CLASS__;
				self::$objinstance = new $c($lang, $deflang);
			}
			return self::$objinstance;
		}

		function __construct($cLang = '', $defLang = '' ){
			if (!$this->checkParam($cLang)) return false;
			$this->cLang = $cLang;
			$this->defLang = $defLang;
			$this->texts = $this->loadTexts($cLang);
		}

		function getText($key, $group = 'main', $userrights = 0, $lang = ''){
			$lang = empty( $lang )?$this->cLang:$lang;
			if (isset($this->texts[$group][md5($key)]))
				return $this->texts[$group][md5($key)];
			else {
				DBrecord::model()
					->insert('site_texts')->set_values(
						array(
							'lang' => $this->defLang, 
							'key' => md5($key), 
							'alternative_key' => md5($key), 
							'site_text' => $key, 
							'group' => $group, 
							'user_rights' => $userrights?1:0
						)
					)->exec();
				return $key;
			}
		}

		function loadTexts($lang){
			$res = DBrecord::model()->select()->from('site_texts')
				->add_condition('`lang`', $lang)
				->queryAll();
			$texts = array();
			if ( $res['rows'] ) {
				foreach($res['rows'] as $txt) {
					$texts[$txt['group']][$txt['key']] = $txt['site_text'];
				}
			}
			return $texts;
		}

		function checkParam($lang) {
			if (!array_key_exists($lang, Application::$_config->get("LANGUAGES")) && $lang != Application::$_config->get("DEFAULTADMIN") ) {
				ApplicationErrors::addError('Undefined language');
				return false;
			}
			return true;
		}
	}
?>
