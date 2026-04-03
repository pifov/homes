<?php
class Sendmail {

	public static function secureText($s) {
			$from = array('<', '>', '\'', '"', '\\');
			$to = array('&lt;', '&gt;', '&#39;', '&quot;', '&#92;');
			return str_replace($from, $to, trim($s));
	}

	public static function secureMail($m) {
		$m = self::secureText($m);
		if (!preg_match("/^[_\.0-9a-zA-Z-]+@([0-9a-zA-Z][0-9a-zA-Z-]+\.)+[a-zA-Z]{2,6}$/i", $m)) {
			return false;
		}
		return strtolower($m);
	}
	
	public static function send($p) {
		if (!self::secureMail($p['to_mail'] = self::secureText(@$p['to_mail']))) {
			return false;
		}
		if (($p['from_name'] = self::secureText(@$p['from_name'])) == '') {
			return false;
		}
		if (($p['to_name'] = self::secureText(@$p['to_name'])) == '') {
			$p['to_name'] = 'user';
		}
		if (($p['subject'] = self::secureText(@$p['subject'])) == '') {
			return false;
		}
		if (($p['message'] = @$p['message']) == '') {
			return false;
		}
		if (($p['from_mail'] = self::secureText(@$p['from_mail'])) == '') {
			$p['from_mail'] = $p['to'];
		}
		
		if (isset($p['SMTP'])) {
			$smtpServer = (isset($p['SMTP']['smtpserver']))?$p['SMTP']['smtpserver']:"";   //ip address of the mail server.  This can also be the local domain name
			$port = "25";                                    // should be 25 by default, but needs to be whichever port the mail server will be using for smtp 
			$timeout = "45";                                 // typical timeout. try 45 for slow servers
			$username = (isset($p['SMTP']['username']))?$p['SMTP']['username']:""; // the login for your smtp
			$password = (isset($p['SMTP']['userpass']))?$p['SMTP']['userpass']:"";                   // the password for your smtp
			$localhost = "127.0.0.1";          // Defined for the web server.  Since this is where we are gathering the details for the email
			$newLine = "\r\n";                       // aka, carrage return line feed. var just for newlines in MS
			$secure = 0;                              // change to 1 if your server is running under SSL
	
			//connect to the host and port no-reply@actualno.com
			$smtpConnect = fsockopen($smtpServer, $port, $errno, $errstr, $timeout);
			$smtpResponse = fgets($smtpConnect, 4096);
			if(empty($smtpConnect)) {
			   return false;
			} else {
			   $logArray['connection'] = 'Connected to: '.$smtpResponse;
			}

			//you have to say HELO again after TLS is started
			fputs($smtpConnect, 'HELO ' . $localhost . $newLine);
			$smtpResponse = fgets($smtpConnect, 4096);
			$logArray['heloresponse2'] = $smtpResponse;

			//request for auth login
			fputs($smtpConnect, 'AUTH LOGIN' . $newLine);
			$smtpResponse = fgets($smtpConnect, 4096);
			$logArray['authrequest'] = $smtpResponse;

			//send the username
			fputs($smtpConnect, base64_encode($username) . $newLine);
			$smtpResponse = fgets($smtpConnect, 4096);
			$logArray['authusername'] = $smtpResponse;

			//send the password
			fputs($smtpConnect, base64_encode($password) . $newLine);
			$smtpResponse = fgets($smtpConnect, 4096);
			$logArray['authpassword'] = $smtpResponse;

			//email from
			fputs($smtpConnect, 'MAIL FROM: <' . $p['from_mail'] . '>' . $newLine);
			$smtpResponse = fgets($smtpConnect, 4096);
			$logArray['mailfromresponse'] = $smtpResponse;

			//email to
			fputs($smtpConnect, 'RCPT TO: <' . $p['to_mail'] . '>' . $newLine);
			$smtpResponse = fgets($smtpConnect, 4096);
			$logArray['mailtoresponse'] = $smtpResponse;

			//the email
			fputs($smtpConnect, 'DATA' . $newLine);
			$smtpResponse = fgets($smtpConnect, 4096);
			$logArray['data1response'] = $smtpResponse;

			//construct headers
			$headers = 'MIME-Version: 1.0'.$newLine;
			$headers .= 'Content-type: text/html; charset=utf-8'.$newLine;
			$headers .= 'To: "'."=?UTF-8?B?".base64_encode($p['to_name'])."?=" .'" <'.$p['to_mail'].'>'.$newLine;
			$headers .= 'From: "'."=?UTF-8?B?".base64_encode($p['from_name'])."?=".'" <'.$p['from_mail'].'>'.$newLine;
			$headers .= "Reply-To: ".$p['from_mail'].$newLine;

			//observe the . after the newline, it signals the end of message
			fputs($smtpConnect, "Subject: ".$p['subject']."\r\n".$headers."\r\n\r\n".$p['message']."\r\n.\r\n");
			$smtpResponse = fgets($smtpConnect, 4096);
			$logArray['data2response'] = $smtpResponse;

			// say goodbye
			fputs($smtpConnect, 'QUIT' . $newLine);
			$smtpResponse = fgets($smtpConnect, 4096);
			$logArray['quitresponse'] = $smtpResponse;
			$logArray['quitcode'] = substr($smtpResponse,0,3);
			fclose($smtpConnect);
			return $logArray;
		} else {
			$headers = "From: " . "=?UTF-8?B?".base64_encode($p['from_name'])."?=" . " <" . $p['from_mail'] . ">\r\n";
			$headers .= "MIME-Version: 1.0\r\n";
			$headers .= "Content-type: text/html; charset=utf-8\r\n";
			$headers .= "Content-Transfer-Encoding: 8bit\r\n";
			$headers .= "Reply-To: ".$p['from_mail']."\r\n";
			$headers .= "X-Mailer: PHP/".phpversion()."\r\n\r\n";
	//		$headers .= "To: <" . $p['to'] . ">\r\n";
			return @mail($p['to_mail'], $p['subject'], $p['message'], $headers);
		}
	}
}
?>