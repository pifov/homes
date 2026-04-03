<?php 
	class Access {
		public function issueApiKey($metric_id){
			$metricData = DBrecord::model()
			->select("metric_types.metric_id, homes.home_id, home_owners.owner_id, metric_types.metric_key")
			->from('metric_types')
			->add_join('homes', array('home_id' => 'metric_types.home_id'))
			->add_join('home_owners', array('owner_id' => 'homes.home_owner_id'))
			->add_condition('metric_id', $metric_id)
			->queryFirst();
			
			$answer = [];
			if (!$metricData) {
				$answer = array(
					'result' => 'error',
					'message' => Application::$_languages->getText('Несъществуваща метрика', 'AccessObj', 0, 'bg_BG')
				);
			} else {
				if ( empty( $metricData['metric_key'] ) ) {
					$apiKey = sha1(date('Y-m-dHis').$metricData['metric_id'].$metricData['home_id'].$metricData['owner_id']);
					$result = DBrecord::model()
						->update('metric_types')
						->set_values( array( 'metric_key' => $apiKey ) )
						->add_condition('metric_id', $metricData['metric_id'])
						->exec();
				} else {
					$apiKey = $metricData['metric_key'];
				}
				
				$answer = array(
					'result' => 'ok',
					'api_key' => $apiKey
				);
			}
			return $answer;
		}
	}
?>