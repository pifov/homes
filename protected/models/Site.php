<?php 

class Site {
	
	public $ALL = 0;
	public $DAY = 1;
	public $WEEK = 2;
	public $MONTH = 3;
	public $YEAR = 4;
	public $HOUR = 5;
	
	public function getHomesByOwner($owner_id){
		return DBrecord::model()
			->select()
			->from('homes')
			->add_condition('home_owner_id', $owner_id)
			->queryAll();
	}
	
	public function getHomesById($home_id){
		return DBrecord::model()
			->select()
			->from('homes')
			->add_condition('home_id', $home_id)
			->queryAll();
	}
	
	public function getMetricUnits(){
		$res = DBrecord::model()
				->select()
				->from('metric_units')
				->queryAll();
		$result = [];
		foreach($res['rows'] as $row) {
			$result[] = [
				'id' => $row['id'],
				'unit' => $row['metric_unit'],
				'unit_short' => $row['metric_unit_short']
			];
		}
		
		return $result;
	}
	
	
	
	/* public function getRawMetricDataById($metric_id){
		return DBrecord::model()
			->select()
			->from('metric_data')
			->add_condition('metric_id', $metric_id)
			->queryAll();
	}
	
	
	public function getDefaultFilterPeriod($metricInfo, array $options = []) {
		$result = [];
		switch($metricInfo['indictive_period_type']) {
			case 'currentmonth':
				$start_date = date('Y-m-01 00:00:00', time());
				if (isset($options['period']) && $options['period'] !== 0) {
					$start_date = date('Y-m-d H:i:s', strtotime(date('Y-m-01 00:00:00', time()) . ' '.$options['period'].' month '));
				}
				$result = [
					'start_date' => $start_date,
					'end_date' => date('Y-m-d H:i:s', strtotime($start_date . ' + 1 month '))
				];
			break;
			default:
				$result = [
					'start_date' => date('Y-m-d H:i:s', time() - $metricInfo['indictive_period'] * 3600),
					'end_date' => date('Y-m-d H:i:s')
				];
		}
		$result['diff_hours'] = strtotime($result['end_date']) - strtotime($result['start_date']);
		return $result;
	}
	*/
	
	
	
}

?>