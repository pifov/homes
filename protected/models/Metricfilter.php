<?php 
	class Metricfilter {
		public $metric_id;
		public $slice;
		
		function __construct($metricId = null) {
			$this->metric_id = $metricId;
		}
		
		public function setPeriod($startDate, $endDate) {
		}
		
		public function setValue($valueName, $value){
			$this->$valueName = $value;
		}
		
		public function setCustomPeriod($start_time, $end_time){
			$this->custom_period_start = $start_time;
			$this->custom_period_end = $end_time;
			$this->indictive_period_type = 'customperiod';
		}
		
		public function getDefaultFilterPeriod($metricInfo, array $options = []) {
			$result = [];
			
			$indictive_period_type = isset($this->indictive_period_type)?$this->indictive_period_type:$metricInfo['indictive_period_type'];
			switch($indictive_period_type) {
				case 'currentmonth':
					$start_date = date('Y-m-01 00:00:00', time());
					if (isset($options['period']) && $options['period'] !== 0) {
						$start_date = date('Y-m-d H:i:s', strtotime(date('Y-m-01 00:00:00', time()) . ' '.$options['period'].' month '));
					}
					$result = [
						'start_date' => $start_date,
						'end_date' => date('Y-m-d H:i:s', strtotime(date('Y-m-d 23:59:59', strtotime($start_date . ' + 1 month ')) . ' - 1 day'))
					];
				break;
				case 'currentweek':
					$week_day_num = date('N');
					$start_date = date('Y-m-d H:i:s', strtotime(date('Y-m-d 00:00:00') . ' - '.($week_day_num - 1).' day '));
					if (isset($options['period']) && $options['period'] !== 0) {
						$start_date = date('Y-m-d H:i:s', strtotime($start_date . ' '.$options['period'].' week '));
					}
					$result = [
						'start_date' => $start_date,
						'end_date' => date('Y-m-d 23:59:59', strtotime($start_date . ' + 6 day '))
					];
				break;
				case 'customperiod':
					$start_date = $this->custom_period_start;
					$end_date = $this->custom_period_end;
					$time_diff = (strtotime($this->custom_period_end) - strtotime($this->custom_period_start));
					if ( $time_diff < 3600 ){
						$time_period  = 'minute';
						$offset = floor($time_diff / 60);
					} else if ( $time_diff < 86400 ){
						$time_period  = 'hour';
						$offset = floor($time_diff / 3600);
					} else {
						$time_period  = 'day';
						$offset = floor($time_diff / 86400);
					}
					if (isset($options['period']) && $options['period'] !== 0) {
						$start_date = date('Y-m-d H:i:s', strtotime($this->custom_period_start . ' - '. ($offset * abs($options['period'])) . ' ' . $time_period));
						$end_date = date('Y-m-d H:i:s', strtotime($this->custom_period_end. ' - ' . ($offset * abs($options['period'])) . ' ' . $time_period));
					}
					$result = [
						'start_date' => $start_date,
						'end_date' => $end_date
					];
				break;
				default:
					$offset = $metricInfo['indictive_period'];
					$end_date = date('Y-m-d H:i:s');
					if ( isset( $options['period'] ) ) {
						 $offset = $metricInfo['indictive_period'] * abs($options['period']);
						 $end_date = date('Y-m-d H:i:s', strtotime(date('Y-m-d H:i:s') . ' - '.$offset.' '.$indictive_period_type));
					}
					$result = [
						'start_date' => date('Y-m-d H:i:s', strtotime($end_date . ' -'.$metricInfo['indictive_period'].' '.$indictive_period_type)),
						'end_date' => $end_date
					];
			}
			$result['diff_hours'] = strtotime($result['end_date']) - strtotime($result['start_date']);
			return $result;
		}
	}
?>