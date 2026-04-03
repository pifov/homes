<?php 
	include 'classes/ClassAutoloader.php';
	
	class Application {
		
		public static $_params;
		public static $_config;
		public static $_css;
		public static $_meta;
		public static $_js;
		public static $_loggeduser;
		public static $_languages;
		public static $baseUrl;
        public static $confOptions;
		public $template;
		public static $db_con;
	
			
		public static function run($arr = array()){
			$autoloader = new ClassAutoloader();
			require_once $arr['rootPath'].'/protected/config/Config.php';
			set_include_path(get_include_path() . PATH_SEPARATOR . $arr['rootPath'].'/protected/config/');
			set_include_path(get_include_path() . PATH_SEPARATOR . $arr['rootPath'].'/protected/controllers/');
			set_include_path(get_include_path() . PATH_SEPARATOR . $arr['rootPath'].'/protected/models/');
			
			self::$_config = new Config();
			
			foreach(self::$_config->thirdPartyClasses() as $path) {
				set_include_path(get_include_path() . PATH_SEPARATOR . $arr['rootPath'].'/core/thirdparty/'.$path.'/');
			}
			
			self::$db_con = new \MysqlPDO("mysql-server", DB_USER, DB_PASS, DB_NAME);
			
			Session::model()->start();
			
			self::$_params = new Parameters();
			
			self::$baseUrl = self::$_config->get("ROOTURL").self::$_params->_language.'/';
            self::$baseUrl = self::$_config->get("ROOTURL");
			if (count(self::$_config->get("LANGUAGES")) > 1) {
				self::$baseUrl .= self::$_params->_lang_key.'/';
			}

			//self::$confOptions = new SiteConfigs(self::$_params->_language, 94);
			
			self::$_css = new StyleManager();
			self::$_meta = new Metatags();
			self::$_meta->addTags(self::$_config->getDefaultMetas());
			self::$_css->addCss(self::$_config->getDefaultCss());
			self::$_js = new JsManager(self::$_config->getDefaultJs('top'), 'top');
			self::$_js->addJs(self::$_config->getDefaultJs('bottom'), false, 'bottom');
			$lang_part = !is_null(self::$_config->get("MULTILANGUAL") && self::$_params->_lang_key !="" )?self::$_params->_lang_key.'/':'';
			self::$_js->setVariable(array('rootUrl' => self::$_config->get("ROOTURL").$lang_part));
			self::$_js->setVariable(array('rootUrlFiles' => self::$_config->get("ROOTURL")));
			self::$_js->setVariable(array('galleryUrl' => self::$_config->get("GALLERYURL")));
			self::$_js->setVariable(array('publicUrl' => self::$_config->get("PUBLICURL")));
			self::$_js->setVariable(array('currentLang' => self::$_params->_language));
			self::$_js->setVariable(array('adminLang' => self::$_config->get("DEFAULTADMIN")));
			self::$_js->setVariable(array('currentUrl' => self::$_params->currentUrl));

			if (self::$_params->_controller == 'addlocalstring') {
				if (isset($_POST['text']) && !empty($_POST['text'])) {
					Languages::model(isset( $_POST['lang'] )?$_POST['lang']:self::$_config->get("DEFAULTLANGUAGE"), $_config->get("DEFAULTLANGUAGE"))->getText($_POST['text'], $_POST['textKey']);
				}
				die('done.');
			}

			if (file_exists($arr['rootPath'].'/protected/controllers/'.mb_convert_case(self::$_params->_controller, MB_CASE_TITLE, "UTF-8").'Controller.php')) {
				$controller = mb_convert_case(self::$_params->_controller, MB_CASE_TITLE, "UTF-8").'Controller';
				$action = mb_convert_case(self::$_params->_action, MB_CASE_LOWER, "UTF-8").'Action';
			} else {
				if (file_exists($arr['rootPath'].'/protected/controllers/ErrorController.php')) {
					$controller = 'ErrorController';
					$action = 'indexAction';
				} else {
					header("HTTP/1.0 404 Not Found");
					die();
					//ApplicationErrors::addError('Missing controller file.');
				}				
			}

			self::$_loggeduser = new LoggedUser(($controller == 'AdminController')?'adminUser':'userinfo');
			if ( $controller == 'AdminController' ){
				$lang = self::$_config->get("ADMINMENUSLANGUAGE");
				$localeFileName = 'locales_admin_'.$lang.'.js';
			} else {
				$localeFileName = 'locales_'.self::$_params->_language.'.js';
				$lang = self::$_params->_language;
			}

			Cache::model()->saveToFile( self::$_js->loadLocalization( $lang ), $localeFileName );
			self::$_js->addJs(self::$_config->get("CACHEURL").$localeFileName);

			if (isset($controller) && !(ApplicationErrors::$hasErrors && self::$_config->get("BREAKONERROR"))) {
				$ctrl = new $controller();
				if (!isset(self::$_loggeduser->type)) self::$_loggeduser->type = 'guest';
				if (method_exists($ctrl, 'needsLogin')&&in_array($action, $ctrl->needsLogin())&&self::$_loggeduser->type == 'guest') {
					$controller = (!isset($ctrl->LOGIN)?self::$_config->LOGIN[0]:$ctrl->LOGIN[0]).'Controller';
					$action = (!isset($ctrl->LOGIN)?self::$_config->LOGIN[1]:$ctrl->LOGIN[1]).'Action';
					self::$_params->_controller = mb_strtolower(!isset($ctrl->LOGIN)?self::$_config->LOGIN[0]:$ctrl->LOGIN[0]);
					self::$_params->_action = mb_strtolower(!isset($ctrl->LOGIN)?self::$_config->LOGIN[1]:$ctrl->LOGIN[1]);
					$ctrl = new $controller();
				}

				$view = new View();
				$view->controllername = self::$_params->_controller;
				$view->viewname = self::$_params->_action;
				if ( $controller == 'AdminController' ) {
					$cLang = self::$_config->get("ADMINMENUSLANGUAGE");
					$defLang = self::$_config->get("ADMINMENUSLANGUAGE");
				} else {
					$cLang = !empty(self::$_params->_language)?self::$_params->_language:self::$_config->get("DEFAULTLANGUAGE");
					$defLang = self::$_config->get("DEFAULTLANGUAGE");
				}
				$view->lang = Application::$_languages = new Languages( $cLang, $defLang );
				$ctrl->_params = self::$_params;
				$ctrl->view = $view;
				
				if (method_exists($ctrl, 'preAction')) $ctrl->preAction();
				if (method_exists($ctrl, $action)){
					$ctrl->$action();
				} else {
					header("HTTP/1.0 404 Not Found");
					die();
				//	ApplicationErrors::addError('Missing controller: '.self::$_params->_controller.', action: '.self::$_params->_action);
				}	
			}

			if (ApplicationErrors::$hasErrors && Application::$_config->get("PRINTAPPMESSAGESS")) ApplicationErrors::showErrors();			
		}
	}
?>
