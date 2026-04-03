<?php 
	class View {
		public $version = '1.0.000';
	
		public $layout = 'default';
		public $viewname = 'index';
		public $controllername;
		public $_request;
		private $data = [];
		public $lang;

		function __set(string $name, mixed $val ){
			$this->data[$name] = $val;
		}

		function __get(string $name){
			if (array_key_exists($name, $this->data)) {
				return $this->data[$name];
			}

			return null;
		}

		function renderPartial($file){
			ob_start();
			if ( file_exists( Application::$_config->get("VIEWS_DIR").'/'.$file ) ) {
				include Application::$_config->get("VIEWS_DIR").'/'.$file;
			}
			ob_end_flush();
		}

		function renderFromCache(){
			$fileKey = date('YmdH').'-'.md5($_SERVER['HTTP_HOST'].$_SERVER['REQUEST_URI']);
			$fileName = Application::$_config->get("CACHE_DIR").'/'.$fileKey.'.incl';
			if ( file_exists( $fileName ) ) {
				ob_start();
				include $fileName;
				ob_end_flush();
				exit;
			}
		}

		function render($viewname = '', $cached = false){
			$deflang = (Application::$_config->get("MULTILANGUAL"))?Application::$_params->_language:Application::$_config->get("DEFAULTLANGUAGE");
			if (!empty($viewname)) $this->viewname = $viewname;
			ob_start();
			if ( file_exists( Application::$_config->get("VIEWS_DIR").'/'.$this->controllername.'/'.$this->viewname.'.htm' ) ) {
				include Application::$_config->get("VIEWS_DIR").'/'.$this->controllername.'/'.$this->viewname.'.htm';
			} else {
				ob_end_clean();
				header("HTTP/1.0 404 Not Found");
				exit;
			}
			$this->contents = ob_get_contents();
			ob_end_clean();
			ob_start();
			include Application::$_config->get("LAYOUT_DIR").'/'.$this->layout.'.htm';
			if ( $cached ) {
				$fileKey = date('YmdH').'-'.md5($_SERVER['HTTP_HOST'].$_SERVER['REQUEST_URI']);
				$fileName = Application::$_config->get("CACHE_DIR").'/'.$fileKey.'.incl';
				file_put_contents( $fileName,  ob_get_contents() );
			}
			ob_end_flush();
		}
	}
?>