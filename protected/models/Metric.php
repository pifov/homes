<?php 
	class Metric {
		
		private $metricDataObj = null;
		
		public function setMetricDataObj($metricDataObj){
			$this->metricDataObj = $metricDataObj;
		}
		
		public function getHomeMetrics($home_id, $options = []){
			$queryObj = DBrecord::model()
				->select()
				->from('metric_types')
				->add_condition('home_id', $home_id);
			
			if ( isset( $options['metric_id'] ) ) {
				$queryObj->add_condition('metric_id', $metric_id);
			}
			$queryObj->order(["metric_order" => "ASC"]);
			$res = $queryObj->queryAll();
			if (empty($res)) {
				return [];
			}
			$result = [];
			if ( isset($options['add_last_value']) && $options['add_last_value'] === True ) {
				foreach( $res['rows'] as $row ) {
					$lmvRes = $this->metricDataObj->getLastMetricValue($row['metric_id']);
					if ($lmvRes){
						$row['last_value'] = $lmvRes;
						$timeDiffSeconds = time() - strtotime($lmvRes['metric_stamp']);
						$missedPostInterval = ($row['metric_post_period'] * 60) + (($row['metric_post_period'] * 60) * 50) / 100;
						$row['missed_post'] = $missedPostInterval - $timeDiffSeconds;
					}
					$result[$row['home_id']][] = $row;
				}
			}
			return $result;
		}
		
		public function getBreadcrumbsByMetricId($metric_id){
			$metricData = $this->getMetricById($metric_id);
			$result = array(
				array(
					'title' => $metricData['home_name'],
					'url' => Application::$baseUrl.'home-'.$metricData['home_id'].'.html'
				),
				array(
					'title' => $metricData['metric_name']
				)
			);
			return $result;
		}
		
		public function getMetricById($metric_id, $options = []){
			$res = DBrecord::model()
				->select("metric_types.*, metric_units.metric_unit, metric_units.metric_unit_short, homes.home_name,
				 coalesce((SELECT multiplier_value FROM metric_mulltiplier_history WHERE metric_mulltiplier_history.metric_id = metric_types.metric_id ORDER BY id DESC LIMIT 1), metric_types.metric_multiplier) as multiplier_value")
				->from('metric_types')
				->add_join('metric_units', 
					array(
						'id' => 'metric_types.metric_unit_id'
					)
				)
				->add_join('homes', 
					array(
						'home_id' => 'metric_types.home_id'
					)
				)
				->add_condition('metric_id', $metric_id)
				->queryFirst();
			
			$result = ($res)?$res:[];
			if ( $res && isset($options['add_last_value']) && $options['add_last_value'] === True ) {
				$lmvRes = $this->metricDataObj->getLastMetricValue($result['metric_id']);
				$result['last_value'] = $lmvRes;
				$timeDiffSeconds = time() - strtotime($lmvRes['metric_stamp']);
				$missedPostInterval = ($result['metric_post_period'] * 60) + (($result['metric_post_period'] * 60) * 50) / 100;
				$result['missed_post'] = $missedPostInterval - $timeDiffSeconds;
			}
			return $result;
		}

		public function getMetricsRelation($metric_id){
			$res = DBrecord::model()
				->select('metrics_realtions.id, metrics_realtions.relation_desc, metrics_realtions.metric_a, metrics_realtions.metric_b, metrics_realtions.relation_type, mr_a.relation_name as rel_a, mr_a.relation_func as func_a, mr_b.relation_name as rel_b, mr_b.relation_func as func_b, metrics_realtions.chained')
				->from('metrics_realtions')
				->add_join('metrics_realtions_types as mr_a', 
					array(
						'id' => 'metric_a_function_id'
					),
					'left'
				)
				->add_join('metrics_realtions_types as mr_b', 
					array(
						'id' => 'metric_b_function_id'
					),
					'left'
				)
				->add_condition('metric_b', $metric_id)
				->queryAll();

			return ($res)?$res['rows']:Null;
		}
	}
?>