<?php 
	class ApiController extends BaseController {
		
		/*function needsLogin(){
			return array(
				'gettokenAction','getmetrickeyAction','adddataAction'
			);
		}*/
		
		function preAction(){
		}

		function gettokenAction(){
			if ($this->_params->isPost()) {
				$postData = $this->_params->getPost();
			}
		}
		
		function getmetrickeyAction(){
			if ($this->_params->isPost()) {
				$postData = $this->_params->getPost();
				$accessObj = new Access();
				$keyResults = $accessObj->issueApiKey($postData['metric_id']);
				echo json_encode($keyResults);
			} else {
				$keyResults = array(
					'result' => 'error',
					'message' => Application::$_languages->getText('Липсващи POST параметри', 'ApiController', 0, 'bg_BG')
				);
				echo json_encode($keyResults);
			}
		}
		
		function adddataAction(){
			if (isset($this->_params->apiKey) && isset($this->_params->metricValue)) {
				$postData = $this->_params->getPost();
				$matricObj = new Metricdata();
				$keyResults = $matricObj->addMeasurement($this->_params->apiKey, $this->_params->metricValue, $this->_params->metric_desc );
			} else {
				$keyResults = array(
					'result' => 'error',
					'message' => Application::$_languages->getText('Липсващи параметри', 'ApiController', 0, 'bg_BG')
				);
			}
			echo json_encode($keyResults);
		}
		
		function getmetricsAction(){
			$metric = new Metric();
			$metricInfo = $metric->getMetricById($this->_params->metricid);
			echo json_encode($metricInfo);
		}
		
		function savemetricAction(){
			d($this->_params->getPost());
		}
		
		function getlastmetricvalueAction(){
			$last_metric_value = [];
			$result = 'missing parameter';
			if (!empty($this->_params->metricid)) {
				$result = 'ok';
				$metricDataObj = new Metricdata();
				$matricObj = new Metric();
				$matricObj->setMetricDataObj($metricDataObj);
				$last_metric_value = $matricObj->getMetricById($this->_params->metricid, ['add_last_value' => True]);
				if ( empty( $last_metric_value  ) ) {
					$result = 'metric not found';
				}
			}
			echo json_encode(['result' => $result, 'data' => $last_metric_value]);
		}
		
		function getmetricdataAction(){
			$matricDataObj = new Metricdata();
			if (is_null($this->_params->slice)){
				$slice = 1;
			} else {
				$slice = $this->_params->slice;
			}
			
			if (is_null($this->_params->rowid)){
				$rowid = 0;
			} else {
				$rowid = $this->_params->rowid;
			}
			
			if (is_null($this->_params->grouped)){
				$grouped = '';
			} else {
				$grouped = $this->_params->grouped;
			}

			$metric = new Metric();
			$metricInfo = $metric->getMetricById($this->_params->metricid);
			
			$filter = new Metricfilter($this->_params->metricid);
			$filter->setValue('slice', $slice);
			$matricDataObj->setFilter($filter);
			$metricData = $matricDataObj->getMetricData(800, $rowid, $grouped);

			$response = array(
				'metric_data' => $metricData
			);
			
			if ( $rowid == 0 ){
				$response['metric_info'] = $metricInfo;
			}

			echo json_encode($response);
		}
		
		function getlastpriceAction(){
			if ($this->_params->metricid != '') {
				$metricObjs = new Metricdata();
				$last_price = $metricObjs->getLastMetricPrice($this->_params->metricid);
				echo json_encode(array('price' => $last_price));
			} else {
				echo json_encode(array('price' => ''));
			}
		}
		
		function removemeasurementsAction(){
			$metricObjs = new Metricdata();
			$metricObjs->deleteMeasurement($this->_params->getPost('rowids'));
			echo json_encode(array('res' => 'OK'));
		}
		
		function savemeasurementsAction(){
			if ($this->_params->isPost()) {
				$postData = $this->_params->getPost();
				$metricObjs = new Metricdata();
				$metric = new Metric();
				$metricInfo = $metric->getMetricById($postData['metric_id']);
				if (isset($postData['row_id']) && !empty($postData['row_id'])) {
					$result = $metricObjs->updateMetricMeasurement($postData['row_id'], $postData['metric_id'], $postData['timestamp'], $postData['metric_amount'], $postData['metric_price'], $postData['metric_desc']);
				} else {
					$result = $metricObjs->addMetricMeasurement($postData['metric_id'], $postData['timestamp'], $postData['metric_amount'], $postData['metric_price'], $postData['metric_desc']);
				}
				echo json_encode(
					array('res' => 'ok', 'data' => array(
							'metric_data' => $result,
							'metric_info' => $metricInfo
						)
					)
				);
			} else {
				echo json_encode(array('res' => 'false'));
			}
		}
		
		function loadchecklistsAction(){
			$chObj = new Checklists();
			$checklists = $chObj->loadCheckListsByOwner(1);
			echo json_encode(
				array('res' => 'ok', 'data' => $checklists['rows'])
			);
		}
		
		function loadchecklistAction(){
			$chObj = new Checklists();
			$checklistdata = $chObj->loadCheckListDetails($this->_params->checklistid);
			echo json_encode(
				array('res' => 'ok', 'data' => $checklistdata)
			);
		}
		
		function savelistitemAction(){
			if ($this->_params->isPost()) {
				$chObj = new Checklists();
				$item_data = $chObj->saveListItem($this->_params->getPost());
				echo json_encode(
					array('res' => $item_data?'ok':'error', 'data' => $item_data)
				);
			} else {
				echo json_encode(
					array('res' => 'error')
				);
			}
		}
		
		function checklistitemstateAction(){
			if ($this->_params->isPost()) {
				$chObj = new Checklists();
				$new_state = $chObj->changeItemState($this->_params->getPost('itemid'));
				echo json_encode(
					array('res' => $new_state?'ok':'error', 'data' => $new_state)
				);
			} else {
				echo json_encode(
					array('res' => 'error')
				);
			}
		}
		
		function addchecklistAction(){
			$chObj = new Checklists();
			$id = $chObj->addChecklist();
			echo json_encode(
				array('res' => 'ok', 'data' => $id)
			);
		}

        function getMetricGropus(){
            echo json_encode(
				array('res' => 'ok', 'data' => $id)
			);
        }
	}
?>