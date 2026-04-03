<?php 
	class Links {
		public $version = '1.0.130613';

		public static function model(){
			return new Links;
		}

		public function makeLangLink($lang){
			$link = Application::$_config->ROOTURL.$lang;
			if ( count( Application::$_params->getParamsArray() ) > 0 || Application::$_params->_action != 'index' ) {
				$link .= '/'.Application::$_params->_controller.'/'.Application::$_params->_action;
			} else if ( Application::$_params->_action == 'index' && Application::$_params->_controller != 'index' ) {
				$link .= '/'.Application::$_params->_controller;
			}

			foreach(Application::$_params->getParamsArray() as $key => $val) $link .= '/'.$key.'/'.$val;
			return $link;
		}

		public function makePageLink($params = '', $controller = '', $action = ''){
			$link = Application::$baseUrl;
			if (!is_array($params)) return $link.((!empty($params))?$params:'');
			$link .= ((!empty($controller))?$controller:Application::$_params->_controller).'/'.((!empty($action))?$action:Application::$_params->_action);
			if (is_array($params)) foreach($params as $key => $val) $link .= '/'.$key.'/'.$val;
			return $link;
		}

		public function cyr2latin($str){
			$cyrilic = array(
				',','а','б','в','г','д','е','ж','з','и','й','йo','к','л','м','н','о','п','р','с','т','у','ф','х','ц','ч','ш','щ','ъ','ь','ьо','ю','я',
				'А','Б','В','Г','Д','Е','Ж','З','И','Й','Йо','К','Л','М','Н','О','П','Р','С','Т','У','Ф','Х','Ц','Ч','Ш','Щ','Ъ','Ь','Ьо','Ю','Я'
			);
			$latin = array(
				'-','a','b','v','g','d','e','zh','z','i','ii','yo','k','l','m','n','o','p','r','s','t','y','f','h','tz','ch','sh','sht','u','y','yo','yu','ya',
				'a','b','v','g','d','e','zh','z','i','ii','yo','k','l','m','n','o','p','r','s','t','u','f','h','tz','ch','sh','sht','u','y','yo','yu','ya'
			);

			$buf = str_replace($cyrilic, $latin, $str);

			$buf = preg_replace("/[^a-zA-Z0-9-\s]/", "", $buf);
			$buf = str_replace(' ', '-', strtolower(trim($buf)));
			$buf = str_replace('--', '-', strtolower(trim($buf)));

			return $buf;
		}
	}
?>