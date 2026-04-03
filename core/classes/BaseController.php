<?php
class BaseController {
	public $version = '1.0.000';
	
	public $_request;
	public $_viewname;
	public $view;
	public $deflang;
	public $_params;

	function __construct(){
		$this->_request = Application::$_params;
		$this->deflang = (Application::$_config->get("MULTILANGUAL"))?Application::$_params->_language:Application::$_config->get("DEFAULTLANGUAGE");
		Application::$_languages = new Languages($this->deflang);
	}
	
	function redirect($uri, $params = array()) {
		$params = '';
		foreach ($params as $key => $val){
			$params = $key.'/'.$val;
		}

		header("Location: ".Application::$_config->ROOTURL.$uri.'/'.$params);
	}
	
	function redirect_to($uri, $lang = "") {
		$lang = empty($lang)?$this->deflang:$lang;
		header("Location: ".Application::$_config->ROOTURL.$lang.'/'.$uri);
	}
}
?>