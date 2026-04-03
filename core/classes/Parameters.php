<?php 
	class Parameters {
		public $version = '1.3.20130830';
		private $params = array();
		public $currentUrl = "";
		public $_controller = "index";
		public $_action = "index";
		
		function __construct() {
			$rHostArr = explode('.', $_SERVER['HTTP_HOST']);
			if ($rHostArr[0] != 'www' && count($rHostArr) == 2) {
				header("HTTP/1.1 301 Moved Permanently");
				header("Location: http://www.".$_SERVER['HTTP_HOST'].$_SERVER['REQUEST_URI']); 
				die();
			}
			if (!$this->rewritedAddres()) $this->parseParams();
		}

		function __set(string $name, mixed $value){
			$this->params[$name] = $value;
		}
		
		public function __get($name){
			return array_key_exists($name, $this->params)?$this->params[$name]:null;
		}
		
		public function rewritedAddres(){
			$serverName = $_SERVER['HTTP_HOST'];
			
			$uri = $_SERVER['REQUEST_URI'];
			if (strpos($uri, '?') !== False) {
				$explodedUri = explode('?', $uri);
				$requestURI = $explodedUri[0];
				parse_str($explodedUri[1], $otherParams);
				foreach($otherParams as $key => $val) {
					$this->$key = $val;
				}
			} else {
				$requestURI = $uri;
			}
			
			$this->currentUrl = rtrim(Application::$_config->get("ROOTURL"), '/').$requestURI;
			$res =  preg_match('/(^[a-z]{2}_[A-Z]{2})\/?/', $requestURI, $matches);
			if($res){
				foreach(Application::$_config->get("LANGUAGES") as $key => $val) {
					if (strpos($key, $matches[1])  !== false) $this->_language = $key;
				}
			}
			if (is_null($this->_language)) {
				$this->_language = Application::$_config->get("DEFAULTLANGUAGE");
			}
			$res = preg_match('/(home)\-([0-9]+)\/(chart|list)\-([0-9]+).html$/u', $requestURI, $matches);
			if (!$res) $res = preg_match('/(home)\-([0-9]+).html/u', $requestURI, $matches);
			if (!$res) $res = preg_match('/(checklist)\/[a-z-0-9]+\-([0-9]+).html/u', $requestURI, $matches);
			if (!$res) $res = preg_match('/(adddata)\/([a-z0-9]+)\/value\/([0-9\.\-]+)/u', $requestURI, $matches);
			if (!$res) $res = preg_match('/([A-z\-]+).html/u', $requestURI, $matches);
			//d($matches);
			//die();
			if ($res) {
				if (isset($matches[1])) {
					switch($matches[1]){
						case 'checklists':
							$this->_controller = 'index';
							$this->_action = 'cardview';
							return true;
						break;	
						case 'checklist':
							$this->_controller = 'index';
							$this->_action = 'checklist';
							$this->checklist_id = $matches[2];
							return true;
						break;
						case 'createprofile':
							$this->_controller = 'index';
							$this->_action = 'createprofile';
							return true;
						break;
						case 'adddata':
							$this->_controller = 'api';
							$this->_action = 'adddata';
							$this->apiKey = $matches[2];
							$this->metricValue = $matches[3];
							return true;
						break;
						case 'home':
							$this->_controller = 'index';
							$this->_action = 'index';
							if (isset($matches[3]) && $matches[3] == 'chart') {
								$this->_action = 'chart';
								$this->metric_id = $matches[4];
							} else if (isset($matches[3]) && $matches[3] == 'list') {
								$this->_action = 'list';
								$this->metric_id = $matches[4];
							} else if (isset($matches[2])) {
								$this->home_id = $matches[2];
							}
							return true;
						break;
						case 'login':
							$this->_controller = 'index';
							$this->_action = 'login';
							return true;
						break;
						default:
							$this->_controller = 'index';
							$this->_action = 'index';
					}
				}
			}
			
			return false;
		}
		
		function parseParams(){
			$uriString = trim($_SERVER['REQUEST_URI'], '/');
			$uri = explode('/', trim($_SERVER['REQUEST_URI'], '/'));
		
			$cnt = 0;
			if (Application::$_config->get("MULTILANGUAL")) {
				$this->_language = isset($uri[$cnt])&&!empty($uri[$cnt])?$uri[$cnt]:Application::$_config->get("DEFAULTLANGUAGE");
			}
			if (!array_key_exists($this->_language, Application::$_config->get("LANGUAGES"))) {
				$this->_language = Application::$_config->get("DEFAULTLANGUAGE");
			} else {
				unset($uri[$cnt]);
				$cnt++;
			}
			
			if (isset($uri[$cnt])) {
				$uri[$cnt] = $this->checkForRegularParams($uri[$cnt]);
				$this->_controller = preg_replace("/[^a-z]/i", '', mb_strtolower(isset($uri[$cnt])&&!empty($uri[$cnt])?$uri[$cnt]:'index'));
				unset($uri[$cnt]);
				$cnt++;
			} else $this->_controller = 'index';
			if (isset($uri[$cnt])) {
				$uri[$cnt] = $this->checkForRegularParams($uri[$cnt]);
				$this->_action = preg_replace("/[^a-z]/i", '', mb_strtolower(isset($uri[$cnt])&&!empty($uri[$cnt])?$uri[$cnt]:'index'));
				unset($uri[$cnt]);
				$cnt++;
			} else $this->_action = 'index';

			if (isset($uri[$cnt+1])) {
				while (count($uri)) {
					$key = preg_replace("/[^A-z]/i", '', $uri[$cnt]);
					if (isset($uri[$cnt+1])){
						$this->$key = preg_replace("/[^A-z0-9\%\+\-]/i", '', $uri[$cnt+1]);
						$this->params[$key] = preg_replace("/[^A-z0-9\%\+\-]/i", '', $uri[$cnt+1]);
					}	
					unset($uri[$cnt]);
					unset($uri[$cnt+1]);
					$cnt = $cnt + 2;
				}
			}
		}
		
		function checkForRegularParams($uriPart){
			if (strpos($uriPart, '?') > 0){
				$vars = substr($uriPart, strpos($uriPart, '?')+1);
				parse_str($vars, $otherParams);
				foreach($otherParams as $key => $val) $this->$key = $val;
				return substr($uriPart, 0, strpos($uriPart, '?'));
			} else return $uriPart;
		}
		
		function isPost(){
			return (isset($_POST)&&!empty($_POST));
		}
		
		function getPost($postKey = ''){
			return (empty($postKey))?$_POST:(isset($_POST[$postKey])?$_POST[$postKey]:'');
		}
		
		function getParamsArray(){
			return $this->params;
		}
	}
?>
