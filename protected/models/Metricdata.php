<?php 
	class Metricdata {
		
		private $metricObj = null;
		private $filterObj = null;
	
		private function getMetricByKey($apiKey) {
			return DBrecord::model()
			->select("metric_types.*, (SELECT multiplier_value FROM metric_mulltiplier_history WHERE metric_mulltiplier_history.metric_id = metric_types.metric_id ORDER BY id DESC LIMIT 1) as multiplier_value")
			->from('metric_types')
			->add_condition('metric_key', $apiKey)
			->queryFirst();
		}
		
		public function setMetricObj(Metric $metricObj){
			$this->metricObj = $metricObj;
		}
		
		public function setFilter(Metricfilter $filter){
			$this->filterObj = $filter;
		}
		
		public function getLastMetricPrice($metric_id){
			$result = DBrecord::model()
				->select()
				->from('metric_data')
				->add_condition('metric_id', $metric_id)
				->add_condition('archive', 0)
				->order(array('metric_stamp' => 'DESC'))
				->queryFirst();
			
			return ($result)?$result['price_per_unit']:0;
		}
		
		public function addMeasurement($apiKey, $value, $desc){
			$metricResult = $this->getMetricByKey($apiKey);
			d($metricResult);
			$price = $this->getLastMetricPrice($metricResult['metric_id']);
			if ( $metricResult ) {
				$resultData = DBrecord::model()
				->insert('metric_data')
				->set_values(
					array(
						'metric_id' => $metricResult['metric_id'],
						'metric_stamp' => date('Y-m-d H:i:s'),
						'metric_value' => $value,
						'metric_multiplier' => $metricResult['multiplier_value'],
						'price_per_unit' => $price,
						'description' => $desc
					)
				)
				->exec();
				$answer = array(
					'result' => 'ok',
					'data' => $resultData
				);
			} else {
				$answer = array(
					'result' => 'error',
					'message' => Application::$_languages->getText('Несъществуващ Ключ', 'Metricdata', 0, 'bg_BG')
				);
			}
			return $answer;
		}
		
		public function getLastMetricValue($metric_id){
			$result = DBrecord::model()
				->select('metric_data.*, metric_units.metric_unit, metric_units.metric_unit_short, metric_data.metric_multiplier')
				->from('metric_data')
				->add_join('metric_types', 
					array(
						'metric_id' => 'metric_data.metric_id'
					)
				)
				->add_join('metric_units', 
					array(
						'id' => 'metric_types.metric_unit_id'
					)
				)
				->add_condition('metric_data.metric_id', $metric_id)
				->add_condition('metric_data.archive', 0)
				->order(
					array(
						'metric_stamp' => 'DESC'
					)
				)
				->queryFirst();
			if ($result) {
				$result['metric_value'] = $result['metric_value'] * $result['metric_multiplier'];
			}
			
			return $result;
		}
		
		public function getMetricData($itemsPerPage, $rowid = 0, $grouping = ''){
			$time_groups = array(
				'year',
				'month',
				'weekofyear',
				'day',
				'hour'
			);
			
			$time_formatings = array(
				'year' => 'DATE_FORMAT(metric_data.metric_stamp, "%Y")',
				'month' => 'DATE_FORMAT(metric_data.metric_stamp, "%Y-%m")',
				'weekofyear' => 'CONCAT(DATE(metric_data.metric_stamp)," седмица ", ((WEEKOFYEAR(metric_data.metric_stamp)) + 1) - WEEKOFYEAR(DATE_FORMAT(metric_data.metric_stamp, "%Y-%m-1")))',
				'day' => 'DATE(metric_data.metric_stamp)',
				'hour' => 'DATE_FORMAT(metric_data.metric_stamp, "%Y-%m-%d %H:00")'
			);
			
			$mDataObj = DBrecord::model();
			if (!empty($grouping)) {
				$mDataObj->select("
				    ANY_VALUE(".$time_formatings[$grouping].") as metric_stamp,
					sum(metric_data.metric_value) as metric_value,
					avg(metric_data.metric_multiplier) as metric_multiplier,
					sum(metric_data.metric_value * metric_data.metric_multiplier * metric_data.price_per_unit) as price_per_unit,
					ANY_VALUE(date(metric_data.metric_stamp)) as description,
					metric_units.metric_unit_short,
					1 as grouped
				");
				$prepared_grouping = array();
				foreach($time_groups as $group) {
					$prepared_grouping[] = $group.'(metric_data.metric_stamp)';
					if ($group == $grouping) {
						break;
					}
				}

				$mDataObj->add_group_by($prepared_grouping);
				
			} else {
				$mDataObj->select("metric_data.*, metric_units.metric_unit_short");
			}
			
			$mDataObj->from('metric_data')
				->add_join('metric_types', 
					array(
						'metric_id' => 'metric_data.metric_id'
					)
				)
				->add_join('metric_units', 
					array(
						'id' => 'metric_types.metric_unit_id'
					)
				);

			if ($this->filterObj){
				$filterParams = get_object_vars($this->filterObj);
				foreach($filterParams as $key => $value) {
					switch($key) {
						case 'slice':
							$mDataObj->limit($itemsPerPage)->offset($value);
						break;
						default:
							$mDataObj->add_condition('metric_data.'.$key, $value);
					}
				}
			}

			if ( $rowid > 0 ) {
				$mDataObj->add_condition('metric_data.id', $rowid);
			}
			$mDataObj->add_condition('metric_data.archive', 0);
			$result = $mDataObj->order(array('metric_stamp' => 'DESC'))
				->queryAll();
			
			return $result['rows'];
		}
		
		public function getAgregatedMetricDataById($metric_id, $period, $options = []){
			$cols = ['metric_data.metric_stamp', 'metric_data.metric_value aggregated_values', 'metric_types.metric_multiplier'];
			if (isset($options['add_price'])) {
				$cols[] = 'metric_data.price_per_unit';
			}

			switch($period) {
				case 0:
					$queryObj = DBrecord::model()
					->select(implode(', ', $cols))
					->from('metric_data')
					->add_join('metric_types', 
						array(
							'metric_id' => 'metric_data.metric_id'
						)
					)
					->add_condition('metric_data.metric_id', $metric_id)
					->add_condition('metric_data.archive', 0);
					if ($options['defaultFilter']['diff_hours'] > 0) {
						$queryObj->add_condition('metric_data.metric_stamp', $options['defaultFilter']['start_date'], '>=')
								->add_condition('metric_data.metric_stamp', $options['defaultFilter']['end_date'], '<=');
					}
					$result = $queryObj->queryAll();
				break;
				case 1:
					$cols[1] = 'SUM(metric_data.metric_value) aggregated_values';
					$queryObj = DBrecord::model()
					->select(implode(', ', $cols))
					->from('metric_data')
					->add_join('metric_types', 
						array(
							'metric_id' => 'metric_data.metric_id'
						)
					)
					->add_condition('metric_data.metric_id', $metric_id);
					if ($options['defaultFilter']['diff_hours'] > 0) {
						$queryObj->add_condition('metric_data.metric_stamp', $options['defaultFilter']['start_date'], '>=')
								->add_condition('metric_data.metric_stamp', $options['defaultFilter']['end_date'], '<=');
					}
					$result = $queryObj->add_group_by(array('TO_DAYS(metric_data.metric_stamp)'))->queryAll();
				break;
				case 2:
					$cols[1] = 'SUM(metric_data.metric_value) aggregated_values';
					$queryObj = DBrecord::model()
					->select(implode(', ', $cols))
					->from('metric_data')
					->add_join('metric_types', 
						array(
							'metric_id' => 'metric_data.metric_id'
						)
					)
					->add_condition('metric_data.metric_id', $metric_id)
					->add_condition('metric_data.archive', 0);
					if ($options['defaultFilter']['diff_hours'] > 0) {
						$queryObj->add_condition('metric_data.metric_stamp', $options['defaultFilter']['start_date'], '>=')
								->add_condition('metric_data.metric_stamp', $options['defaultFilter']['end_date'], '<=');
					}
					$result = $queryObj->add_group_by(array('YEAR(metric_data.metric_stamp) * 52 + WEEKOFYEAR(metric_data.metric_stamp)'))->queryAll();
				break;
			}

			return $result;
		}
		
		public function prepareChartDataset($metric_id, $preparation_type, $options){
			$metricData = $this->getAgregatedMetricDataById($metric_id, $preparation_type, $options);
			$result = array(
				'labels' => array(),
				'values' => array(),
				'prices' => array(),
				'total' => 0
			);
			if ( $metricData ) {
				foreach($metricData['rows'] as $row){
					$result['labels'][] = ( $preparation_type == 0 )?date('Y-m-d H:i:s', strtotime($row['metric_stamp'])):date('Y-m-d', strtotime($row['metric_stamp']));
					$result['values'][] = $row['aggregated_values'] * $row['metric_multiplier'];
					if (isset($row['price_per_unit'])) {
						$result['prices'][] = $row['price_per_unit'];
					}
					$result['total'] += $row['aggregated_values'] * $row['metric_multiplier'];
				}
			}
			return $result;
		}
		
		public function addMetricMeasurement($metric_id, $stamp, $value, $price, $desc){
			$metric = new Metric();
			$metricInfo = $metric->getMetricById($metric_id);
			$resId = DBrecord::model()
				->insert('metric_data')
				->set_values(
					array(
						'metric_id' => $metric_id,
						'metric_stamp' => $stamp,
						'metric_value' => $value,
						'metric_multiplier' => $metricInfo['multiplier_value'],
						'price_per_unit' => $price,
						'description' => $desc
					)
				)
				->exec();
			$result = array(
				'id' => $resId['id'],
				'metric_id' => $metric_id,
				'metric_stamp' => $stamp,
				'metric_value' => $value,
				'price_per_unit' => $price,
				'description' => $desc,
				'metric_unit_short' => $metricInfo['metric_unit_short'],
				'metric_multiplier' => $metricInfo['metric_multiplier']
			);
			return $result;
		}
		
		public function updateMetricMeasurement($rowid, $metric_id, $stamp, $value, $price, $desc){
			$metric = new Metric();
			$metricInfo = $metric->getMetricById($metric_id);
			$resId = DBrecord::model()
				->update('metric_data')
				->set_values(
					array(
						'metric_id' => $metric_id,
						'metric_stamp' => $stamp,
						'metric_value' => $value,
						'metric_multiplier' => $metricInfo['multiplier_value'],
						'price_per_unit' => $price,
						'description' => $desc
					)
				)
				->add_condition('id', $rowid)
				->exec();
			$result = array(
				'id' => $rowid,
				'metric_id' => $metric_id,
				'metric_stamp' => $stamp,
				'metric_value' => $value,
				'price_per_unit' => $price,
				'description' => $desc,
				'metric_unit_short' => $metricInfo['metric_unit_short'],
				'metric_multiplier' => $metricInfo['metric_multiplier']
			);
			return $result;
		}
		
		public function deleteMeasurement($rowid){
			DBrecord::model()
				->delete('metric_data')
				->add_condition('id', $rowid, 'IN')
				->exec();
		}

		public function getSumaForPeriod($metric_id, $form_date, $to_date){
			$result = DBrecord::model()
				->select('sum(price_per_unit) as sum')
				->from('metric_data')
				->add_condition('metric_id', $metric_id)
				->add_condition('archive', 0)
				->add_condition('metric_stamp', $form_date, ">")
				->add_condition('metric_stamp', $to_date, "<")
				->order(array('metric_stamp' => 'DESC'))
				->queryValue('sum');

			return $result;
		}
	}
?>