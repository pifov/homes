<?php 
	class LoggedUser {
		public $version = '1.0.000';
		public $type = 'guest';
		
		private $instance = false;
		public $userinfo = false;
		
		public function __construct($nameSpace){
		//	$this->checkFbLogin($nameSpace);
			if (isset($_SESSION[$nameSpace])) {
				$this->type = (isset($_SESSION[$nameSpace]['thirdparty']))?$_SESSION[$nameSpace]['thirdparty']:'registreduser';
				$this->userinfo = $_SESSION[$nameSpace];
			}
		}
		
		public function checkFbLogin($nameSpace){
			$config = array();
			$config['appId'] = '1376441052587531';
			$config['secret'] = 'f9efe64bbc2beea2d991585a49261700';
			$facebook = new Facebook($config);
			try {
				$user_profile = $facebook->api('/me','GET');
				$profileObj = new Profile();
				$res = $profileObj->saveFbUser($user_profile);
				$user_profile['id'] = $res['id'];
				$this->setUser($user_profile, 'facebook');
			} catch (Exception $e){
				if (isset($_SESSION[$nameSpace]['thirdparty']) && $_SESSION[$nameSpace]['thirdparty'] == 'registreduserFB') {
					$profileObj = new Profile();
					$profileObj->logOut();
				}	
			}
		}
		
		public function setUser($userdata, $thirdPary = false, $nameSpace = 'userinfo'){
			if (!$thirdPary) {
				$_SESSION[$nameSpace] = $userdata;
				$this->userinfo = $_SESSION[$nameSpace];
			} else {
				switch($thirdPary) {
					case 'facebook':
						$_SESSION[$nameSpace]['id'] = $userdata['id'];
						$_SESSION[$nameSpace]['more_info'] = array('profile_user_name' => $userdata['name']);
						$_SESSION[$nameSpace]['thirdparty'] = 'registreduserFB';
					break;
				}
			}			
		}
	}
?>