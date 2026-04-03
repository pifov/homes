<?php 
class ApplicationErrors {
	public $version = '1.0.000';
	
	private static $errors = array();
	public static $hasErrors = false;
	
	public static function addError($message){
		self::$errors[] = $message;
		self::$hasErrors = true;
	}
	
	public static function clearErrors($message){
		self::$errors = array();
		self::$hasErrors = false;
	}
	
	public static function showErrors(){
		if (self::$hasErrors) {
			d(self::$errors);
		}
	}
}
?>