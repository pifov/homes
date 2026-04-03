<?php
class Fileupload {

	public static $version = '1.0.110402';
	public static $maxfilesize = 10485760;
	//public static $maxfilesize = 1048576;
	public static $allowedpictypes = array();

	public static $filetypes = array(
			'image/jpeg' => 'jpg',
			'image/pjpeg' => 'jpg',
			'image/gif' => 'gif',
			'image/bmp' => 'bmp',
			'image/png' => 'png',
			'application/x-shockwave-flash' => 'swf',
			'application/vnd.ms-excel' => 'xls',
			'application/msword' => 'doc',
			'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
			'application/binary' => 'pdf',
			'application/pdf' => 'pdf'
	);

	private static $errormsg = array(
		1 => 'Файла е по-голям от допустимия размер /php.ini/',
		2 => 'Файла е по-голям от допустимия размер /html form/',
		3 => 'Файла не беше напълно качен',
		4 => 'Файла не беше качен',
		6 => 'Грешка при качването /Missing a temporary directory/',
		7 => 'Грешка при записа на файла /Failed to write file to disk/',
		8 => 'Грешка при качването /File upload stopped by extension/',
		9 => 'Файла е по-голям от допустимия размер /user defined if not 5242880/',
		10 => 'Файла който се опитвате да качите е от непозволен тип', 
		11 => 'Грешка при създаването на директория: '
	);
	

/*
	function uploadfile - качва файл на посоченото място
	input array (
		'file' => $_FILES,
		'destination' => пътя където ще бъде уплоаднат файла,
		'createdestination' => true, <- създава директориите ако няма такива
		'filename' =>	име на уплоаднатия файл, 
						- ако е = '' името е като на входния файл,
						- ако не е сетнато името е md5 от ткущотото време и името на файла
		'allowed_types' => array ('jpg', 'gif', 'bmp') разрешени за качване файлове 
	)

	output array(
			'error_code' => код на грешката
			'error_msg' => текст на грешката, ако е 1000 неясна грешка
			'filename' => име на уплоаднатия файл
		)

*/
	private static function cyr2latin($str){
		$cyrilic = array(
			',','а','б','в','г','д','е','ж','з','и','й','йo','к','л','м','н','о','п','р','с','т','у','ф','х','ц','ч','ш','щ','ъ','ь','ьо','ю','я',
			'А','Б','В','Г','Д','Е','Ж','З','И','Й','Йо','К','Л','М','Н','О','П','Р','С','Т','У','Ф','Х','Ц','Ч','Ш','Щ','Ъ','Ь','Ьо','Ю','Я'
		);
		$latin = array(
			'-','a','b','v','g','d','e','zh','z','i','ii','yo','k','l','m','n','o','p','r','s','t','y','f','h','tz','ch','sh','sht','u','y','yo','yu','ya',
			'a','b','v','g','d','e','zh','z','i','ii','yo','k','l','m','n','o','p','r','s','t','y','f','h','tz','ch','sh','sht','u','y','yo','yu','ya'
		);

		$buf = str_replace($cyrilic, $latin, $str);

		$buf = preg_replace("/[^a-zA-Z0-9-\s\.\_]/", "", $buf);
		$buf = str_replace(' ', '-', strtolower(trim($buf)));
		$buf = str_replace('--', '-', strtolower(trim($buf)));

		return $buf;
	}

	private static function checkForExisitngFile( $filePath ){
		$fileNum = 0;
		while( file_exists( $filePath ) ) {
			$fileInfo = pathinfo( $filePath );
			preg_match("/([a-zA-Z0-9-]+)\_?([0-9]+)?/", $fileInfo['filename'], $matches);
			$fileName = $matches[1];
			$fileNum++;
			$filePath = $fileInfo['dirname'].'/'.$fileName.'_'.$fileNum.'.'.$fileInfo['extension'];
		}
		return $filePath;
	}

	public static function uploadfile($arr = array())
	{
		$res['error_code'] = 0;
		if (!isset($arr['createdestination'])) $arr['createdestination'] = false;
		if ($arr['file']['error'] != 0) {
			$res['error_code'] = $arr['file']['error'];
			$res['error_msg'] = self::$errormsg[$arr['file']['error']];
		}

		if (self::$maxfilesize < $arr['file']['size']) {
			$res['error_code'] = 9;
			$res['error_msg'] = self::$errormsg[$res['error_code']];
		}

		if (isset($arr['allowed_types'])) {
			$altype = array_intersect(self::$filetypes, $arr['allowed_types']);
			if (!array_key_exists($arr['file']['type'], $altype)) {
				$res['error_code'] = 10;
				$res['error_msg'] = self::$errormsg[$res['error_code']];
			}
		} else {
			if (!array_key_exists($arr['file']['type'], self::$filetypes)){
				$res['error_code'] = 10;
				$res['error_msg'] = self::$errormsg[$res['error_code']];
				if (isset($arr['debug'])) {
					$res['error_msg'] = $arr['file']['type'];
				}
			}
		}

		$dotpos = strrpos($arr['file']['name'], '.');
		$cutpos = (strlen($arr['file']['name']) - ($dotpos+1))*-1;
		if (isset($arr['filename'])) {
			if ($arr['filename'] != ''){
				$fname = self::cyr2latin( $arr['filename'] );
			} else {
				$fname = str_replace(' ', '_', self::cyr2latin( $arr['file']['name'] ) );
			}
		} else {
			$fname = md5($arr['file']['name'].date('Y-m-dH:i:s')).'.'.substr($arr['file']['name'], $cutpos);
		}
		if (!isset($arr['destination'])) $arr['destination'] = $arr['uploadDir'].date('Y').'/'.date('m').'/'.date('d');
		
		$path = $arr['destination'].'/'.$fname;
		$path = self::checkForExisitngFile( $path );
		$fileInfo = pathinfo( $path );
		$fname = $fileInfo['basename'];

		if (!is_dir($arr['destination'])&&$arr['createdestination']){
			$dirarr = explode('/', $arr['destination']);
			$cpath = '';
			foreach ($dirarr as $dir) {
				$cpath .= $dir.'/';
				if (!is_dir($cpath)) {
					if (!mkdir($cpath, 0775)){
						$res['error_code'] = 11;
						$res['error_msg'] = self::$errormsg[$res['error_code']].$cpath;
					}
				}
			}
			$path = $cpath.$fname;
		}

		if ($res['error_code'] == 0) {
			if (move_uploaded_file($arr['file']['tmp_name'], $path)){
				$res['destination'] = $arr['destination'];
				$res['filename'] = $fname;
			} else {
				$res['error_code'] = 1000;
			}
		} else {
			if ( file_exists( $arr['file']['tmp_name'] ) ) {
				unlink($arr['file']['tmp_name']);
			}
		}
		return $res;
	}
}
?>
