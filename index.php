<?php 
	//die("NO");
	define('DEBUG', 1);
	error_reporting(E_ALL);
	ini_set('display_errors', 1);
	
	function d($obj) {
		echo '<pre style="color:#999;">';
		print_r($obj);
		echo '</pre>';
	}

	session_start();
	include 'core/Application.php';
	Application::run(array('rootPath' => dirname(__FILE__)));
?>