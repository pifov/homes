<?php 
class ApplicationMessages {
	public $version = '1.0.000';
	
	private static $messages = array();
	public static $haveMessages = false;
	
	public static function addMessage($message){
		self::$messages[] = $message;
		self::$haveMessages = true;
	}
	
	public static function clearMessages($message){
		self::$messages = array();
		self::$haveMessages = false;
	}
	
	public static function showMessages(){
		if (self::$haveMessages) {
			d(self::$messages);
		}
	}
}
?>