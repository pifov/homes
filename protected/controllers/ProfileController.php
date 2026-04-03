<?php 
	class ProfileController extends BaseController {
			function needsLogin(){
				return array(
					'indexAction','metricAction','addmeasurementsAction','getlastpriceAction'
				);
			}

			function preAction(){
				$this->siteObj = new Site();
				$this->metricObj = new Metric();
				$this->metricDataObj = new Metricdata();
				$this->metricFilterObj = new Metricfilter();
				$this->metricDataObj->setMetricObj($this->metricObj);
				$this->metricObj->setMetricDataObj($this->metricDataObj);
				Application::$_js->setVariable(array('currentDateTime' => date('Y-m-d H:i:s')));
				$this->view->locations = $this->siteObj->getHomesByOwner(1);
				$home_id = $this->view->locations['rows'][0]['home_id'];
				if (isset($this->_params->home_id)) {
					$home_id = $this->_params->home_id;
				}
				$this->view->home_id = $home_id;
				$this->view->homeMetrics = $this->metricObj->getHomeMetrics($home_id, ['add_last_value' => True]);
			}

		function indexAction(){
			$this->view->render();
		}
		
		function loginAction(){
			$postData = $this->_params->getPost();
			d($postData);
		}
	} 
?>