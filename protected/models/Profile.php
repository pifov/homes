<?php 
class Profile {
	public $version = '1.0.000';
	
	public function logOut($arr = array()) {
		unset($_SESSION['userinfo']);
	}
	
	function generateRandomPassword($length = 8) {
		$chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
		$count = mb_strlen($chars);

		for ($i = 0, $result = ''; $i < $length; $i++) {
			$index = rand(0, $count - 1);
			$result .= mb_substr($chars, $index, 1);
		}

		return $result;
	}

	public function recoverPassword($email){
		$account = DBrecord::model()->select()->from('user_profiles')->where("username = '".addslashes($email)."'")->queryAll();
		if (!$account) {
			return array('result' => 'error', 'message' => 'Не съществува профил с посочения E-mail');
		}
		$moreInfo = unserialize($account['rows'][0]['more_info']);
		$newPass = $this->generateRandomPassword();
		$chPassKey = md5($newPass.date('YmdHis'));
		$res = DBrecord::model()->update('user_profiles',
				array('hashkey' => $chPassKey),
				"username = '".$account['rows'][0]['username']."'"
			)->exec();
			
		$html = '<html>
							<head></head>
							<body>
								Здравейте '.$moreInfo['profile_user_name'].', <br />
								Вие получавате това съобщение поради получена заявка за промяна на пролата Ви в shop.vmb.bg<br />
								За да смените паролата си, моля кликнете на линка по-долу.<br />
								<a href="'.Application::$_config->ROOTURL.'profile/changepass/key/'.$chPassKey.'">'.Application::$_config->ROOTURL.'profile/changepass/key/'.$chPassKey.'</a>
							</body>
						</html>';
						
		
		$mail = new PHPMailer();
		$mail->IsSMTP();
		$mail->SMTPDebug = 0;
		// $mail->Debugoutput = 'html';
		$mail->CharSet="UTF-8";
		$mail->SMTPSecure = 'ssl';
		$mail->Host = 'smtp.gmail.com';
		$mail->Port = 465;
		$mail->Username = 'internet.page.forms@gmail.com';
		$mail->Password = '20zaFormite16';
		$mail->SMTPAuth = true;
		$mail->IsHTML(true);
		
		$body = str_replace("\\",'',$html);
	
		$mail->Subject = 'Промяна на парола за shop.vmb.bg';
		$mail->AltBody = "To view the message, please use an HTML compatible email viewer!";
		
		$mail->AddAddress($account['rows'][0]['username'],  $account['rows'][0]['username']);

		$mail->MsgHTML($body);
		$res = $mail->Send();
		$response = array('result' => ($res == 1)?'ok':'error');
		if ($res == 0) {
			$response['message'] = 'Възникна грешка. Моля опитайте по-късно!';
		}

		return $response;
	}

	public function passwordChange($postData, $key){
		if (md5($postData['password']) != md5($postData['password1'])) return 1;
		$count = DBrecord::model()->count()->from('user_profiles')->where("hashkey = '".addslashes($key)."'")->queryAll();
		if ( $count > 0 ){
			$passHash = Functions::makePasswordHash(
				array(
					'password' => $postData['password'],
					'salt' => Application::$_config->SALT,
					'pepper' => Application::$_config->PEPPER,
					'makeSHA1' => true
				)
			);
			$res = DBrecord::model()->update('user_profiles',
					array('userpass' => $passHash, 'hashkey' => ''),
					"hashkey = '".$key."'"
			)->exec();
			$result = array('result' => ($res['res'])?'ok':'error', 'message' => ($res['res'])?'':'Грешка при промяна на паролата.');	
		} else {
			$result = array('result' => 'error', 'message' => 'Ключа за смяна на паролата е изтекъл моля изпратете нова заявка за промяна на парола.');	
		}
		return $result;
	}
	
	public function checkUname($uname) {
		$res = DBrecord::model()->count()->from('user_profiles')->where("username = '".addslashes($uname)."'")->queryAll();
		return DBrecord::model()->count()->from('user_profiles')->where("username = '".addslashes($uname)."'")->queryAll();
	}
	
	public function checkUnameSymbols($uname) {
		return preg_match('/[^A-z0-9\_\-\.]/', $uname);
	}
	
	public function checkValidEmail($email) {
		return filter_var($email, FILTER_VALIDATE_EMAIL);
	}
	
	public function tryLogin($arr = array()) {
		$res = DBrecord::model()->select()->from('user_profiles')->where("username = '".addslashes($arr['username'])."'")->queryAll();
		$passHash = Functions::makePasswordHash(
			array(
				'password' => $arr['password'],
				'salt' => Application::$_config->SALT,
				'pepper' => Application::$_config->PEPPER,
				'makeSHA1' => true
			)
		);
		
		if (isset($res['rows'][0])){
			if ($res['rows'][0]['active'] == 0) return  array('errors' => array('Профилът не е активен'));
			if ($passHash == $res['rows'][0]['userpass']) {
				$buf = array(
					'id' =>  $res['rows'][0]['id'],
				);
				$additional_info = unserialize($res['rows'][0]['additional_info']);
				foreach($additional_info as $key => $val) {
					$buf[$key] = $val;
				}
				return array(
					'result' => 'ok', 'user_info' => $buf
				);
			} else return array('error' => 4, 'errors' => array('Грешно име или парола'));
		} else return array('error' => 4, 'errors' => array('Грешно име или парола'));
	}
	
	public function activateProfile($key = '') {
		if (empty($key)&&strlen($key) != 32) ApplicationMessages::addMessage('Невалиден ключ за активиране.');
		$count = DBrecord::model()->count()->from('user_profiles')->where("hashkey = '".$key."'")->queryAll();
		if ($count == 0) ApplicationMessages::addMessage('Невалиден ключ за активиране.'); 
		if (!ApplicationMessages::$haveMessages) {
			$res = DBrecord::model()->update('user_profiles',
				array('active' => 1, 'hashkey' => ''),
				"hashkey = '".$key."'"
			)->exec();
			if ($res) return true;
		}
		return false;
	}	
	
	public function updateProfile($profileData, $profile_id) {
		$count = DBrecord::model()->count()->from('user_profiles')->where("id = '".$profile_id."'")->queryAll();
		if ($count == 0) {
			$result = array('result' => 'error', 'message' => 'Несъществуващ профил.');
		} else {
			$res = DBrecord::model()->update('user_profiles',
				array(
					'additional_info' => serialize($profileData)
				),
				"id = '".$profile_id."'"
			)->exec();
			$result = array('result' => ($res['res'])?'ok':'error', 'message' => ($res['res'])?'':'Грешка при записването на информацията.');
		}
		return $result;
	}
	
	public function getProfileById($profile_id){
		$profile_data = DBrecord::model()->select()->from('user_profiles')->where("id = '".$profile_id."'")->queryAll();
		$buf = array(
			'id' =>  $profile_data['rows'][0]['id'],
		);
		$additional_info = unserialize($profile_data['rows'][0]['additional_info']);
		foreach($additional_info as $key => $val) {
			$buf[$key] = $val;
		}
		return $buf;
	}
	
	public function deleteProfileById($profile_id){
		$res = DBrecord::model()->delete('user_profiles', "id = '".(int)$profile_id."'")->exec();
		return $res;
	}
	
	public function createProfile($parameters = array()) {
		if ($parameters['profile_login'] != $parameters['profile_login']) 
			ApplicationMessages::addMessage('Въведените електронни адреси не съвпадат.');
		if (sha1($parameters['password1']) != sha1($parameters['password2'])) 
			ApplicationMessages::addMessage('Въведените пароли не съвпадат.');
		$count = DBrecord::model()->count()->from('user_profiles')->where("username = '".$parameters['profile_login']."'")->queryAll();
		if ($count > 0) {
			ApplicationMessages::addMessage('Съществува регистрация с въведения Email.');
		}
		$passHash = Functions::makePasswordHash(
			array(
				'password' => $parameters['password1'],
				'salt' => Application::$_config->SALT,
				'pepper' => Application::$_config->PEPPER,
				'makeSHA1' => true
			)
		);
		if (!ApplicationMessages::$haveMessages) {
			$hashkey = md5($parameters['profile_login'].date('YmdHis'));
			
			$moreData = $parameters;
			
			unset($moreData['profile_login']);
			unset($moreData['profile_login1']);
			unset($moreData['password1']);
			unset($moreData['password1']);
			
			DBrecord::model()->insert('user_profiles', 
				array(
					'username' => $parameters['profile_login'],
					'userpass' => $passHash,
					'additional_info' => serialize($parameters['additional_info']),
					'gdpr_agreements' => serialize($parameters['gdpr_agreements']),
					'hashkey' => $hashkey
				)
			)->exec();
			
			$html = '<html>
					<head></head>
					<body>
						Вие успешно се регистрирахте в shop.vmb.bg<br />
						За да активирате акаунта си, моля кликнете на линка по-долу.<br />
						<a href="'.Application::$_config->ROOTURL.'profile/activate/key/'.$hashkey.'">'.Application::$_config->ROOTURL.'profile/activate/key/'.$hashkey.'</a>
					</body>
				</html>
			';
			
			$mail = new PHPMailer();
			$mail->IsSMTP();
			$mail->SMTPDebug = 0;
			//$mail->Debugoutput = 'html';
			$mail->CharSet="UTF-8";
			$mail->SMTPSecure = 'ssl';
			$mail->Host = 'smtp.gmail.com';
			$mail->Port = 465;
			$mail->Username = 'internet.page.forms@gmail.com';
			$mail->Password = '20zaFormite16';
			$mail->SMTPAuth = true;
			$mail->IsHTML(true);

			$body = str_replace("\\",'',$html);
		
			$mail->Subject = 'Регистрация в shop.vmb.bg';
			$mail->AltBody = "To view the message, please use an HTML compatible email viewer!";
			
			$mail->SetFrom('office@vmb.bg', 'shop.vmb.bg');
			$mail->AddReplyTo('office@vmb.bg', 'shop.vmb.bg');
			$mail->AddAddress($parameters['profile_login'],  $parameters['additional_info']['name']);
			
			$mail->MsgHTML($body);
			$res = $mail->Send();
			return array('result' => 'ok');
		} else return false;
	}
}

?>