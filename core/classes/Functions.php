<?php 
	class Functions {
		public $version = '1.1.20130929';
		public static $months = array('януари','февруари','март','април','май','юни','юли','август','септември','октомври','ноември','декември');
		public static $weekdays = array('неделя','понеделник','вторник','сряда','четвъртък','петък','събота');
	
		public static function makePasswordHash($parameters = array()){
			$passwordHash = isset($parameters['makeSHA1'])?sha1($parameters['password']):$parameters['password'];
			return $parameters['salt'].$passwordHash.$parameters['pepper'];
		}
		
		public static function groupArrayData($arr = array(), $groopby = array(), $agregate = true){
			$result = array();
			foreach($arr as $val) {
				foreach($groopby as $key) 
					if ($agregate)
						$result[$val[$key]][] = $val;
					else
						$result[$val[$key]] = $val;
			}
			return $result;
		}
		
		public static function makeReadableDate($date){
			$date = getdate(strtotime($date));
			return $date['mday'].' '.self::$months[$date['mon']-1].' '.$date['year'];
		}
		
		public static function makeReadableDateWday($date, $withYear = true){
			$date = getdate(strtotime($date));
			return self::$weekdays[$date['wday']].', '.$date['mday'].' '.self::$months[$date['mon']-1].(($withYear)?' '.$date['year']:'');
		}
		
		public static function daysToDate($endDate, $returnFormat = 'dhm'){
			$timeLeft = $timeDiff = strtotime($endDate) - time();
			$result = array();
			foreach(str_split($returnFormat) as $val) {
				switch($val){
					case 'd':
						$result[$val] = floor($timeLeft/86400);
						$timeLeft = $timeLeft - ($result[$val]*86400);
					break;
					case 'h':
						$result[$val] = floor($timeLeft/3600);
						$timeLeft = $timeLeft - ($result[$val]*3600);
					break;
					case 'm':
						$result[$val] = floor($timeLeft/60);
						$timeLeft = $timeLeft - ($result[$val]*60);
					break;
					
				}
			}
			return $result;
		}
	}
?>
