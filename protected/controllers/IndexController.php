<?php 
	class IndexController extends BaseController {
	
		/*function needsLogin(){
			return array(
				'indexAction','metricAction','addmeasurementsAction','getlastpriceAction'
			);
		}
		*/

		private $siteObj;
		private $metricObj;
		private $metricDataObj;
		private $metricFilterObj;
	
		function preAction(){
			$this->siteObj = new Site();
			$this->metricObj = new Metric();
			$this->metricDataObj = new Metricdata();
			$this->metricFilterObj = new Metricfilter();
			$this->metricDataObj->setMetricObj($this->metricObj);
			$this->metricObj->setMetricDataObj($this->metricDataObj);
			Application::$_js->setVariable(array('currentDateTime' => date('Y-m-d H:i:s')));
			$this->view->entities = $this->siteObj->getHomesByOwner(1);
			$home_id = $this->view->entities['rows'][0]['home_id'];
			if ($this->_params->home_id) {
				$home_id = $this->_params->home_id;
			}
			$this->view->home_id = $home_id;
			$this->view->homeMetrics = $this->metricObj->getHomeMetrics($home_id, ['add_last_value' => True]);
			Application::$_js->setVariable(array('metricUnits' => $this->siteObj->getMetricUnits()));
		}

		function indexAction(){
			Application::$_css->addCss(Application::$_config->get("PUBLICURL").'css/components.css');
			Application::$_js->addJs(Application::$_config->get("PUBLICURL").'js/libs/componentsbuilder.lib.js');
			Application::$_js->addJs(Application::$_config->get("PUBLICURL").'js/libs/field.lib.js');
			Application::$_js->addJs(Application::$_config->get("PUBLICURL").'js/libs/metric.lib.js');
			Application::$_js->addJs(Application::$_config->get("PUBLICURL").'js/libs/metricpreferences.lib.js');
			Application::$_js->addJs(Application::$_config->get("PUBLICURL").'js/libs/jq.refreshmeterbar.js');
			$this->view->render();
		}
		
		function cardviewAction(){
			Application::$_js->addJs(Application::$_config->get("PUBLICURL").'js/libs/jq.refreshmeterbar.js');
			$this->view->breadCrumbs = array(
				array(
					'title' => 'Списъци с отметки'
				)
			);
			$this->view->render();
		}
		
		function checklistAction(){
			$checkListObj = new Checklists();
			$this->view->breadCrumbs = $checkListObj->getBreadcrumbsById($this->_params->checklist_id);
			$checlist_info = $checkListObj->loadCheckListDetails($this->_params->checklist_id);
			Application::$_js->setVariable(array('checklist_id' => $this->_params->checklist_id));
			$this->view->render();
		}
		
		function createprofileAction(){
			if (!isset($_SESSION['formKey'])) {
				$_SESSION['formKey'] = md5(date('Y-m-d H:i:s').'homes');
			}
			Application::$_js->setVariable(array('formKey' => $_SESSION['formKey']));
			$this->view->render();
		}
		
		function chartAction(){
			Application::$_js->addJs(Application::$_config->get("PUBLICURL").'js/charts/Chart.bundle.min.js');
			Application::$_js->addJs(Application::$_config->get("PUBLICURL").'js/libs/charts.lib.js');
			Application::$_js->addJs(Application::$_config->get("PUBLICURL").'js/libs/cookie.lib.js');
			Application::$_js->addJs(Application::$_config->get("PUBLICURL").'js/charts/utils.js');
			$this->view->metricInfo = $this->metricObj->getMetricById($this->_params->metric_id);
			$this->view->custom_period = false;
			
			$options = [];
			if (!empty(isset($this->_params->period))) {
				$this->view->period = $this->_params->period;
				$options['period'] = $this->_params->period;
			} else {
				$this->view->period = 0;
			}

			$this->view->showNav = false;
			if (in_array($this->view->metricInfo['indictive_period_type'], ['currentweek', 'currentmonth', 'week', 'hour']))  {
				$this->view->showNav = true;
			}

			if (isset($_COOKIE['chart-period'])) {
				$custom_period = explode(',', $_COOKIE['chart-period']);
				$this->metricFilterObj->setCustomPeriod($custom_period[0], $custom_period[1]);
				$this->view->custom_period = true;
			}
			$this->view->defaultFilter = $this->metricFilterObj->getDefaultFilterPeriod($this->view->metricInfo, $options);
			$options = [
				'defaultFilter' => $this->view->defaultFilter
			];
			if ($this->view->metricInfo['price_applicable'] == 1) {
				$options['add_price'] = 1;
			}
			if ($this->view->metricInfo) {
				$this->view->homeInfo = $this->siteObj->getHomesById($this->view->metricInfo['home_id']);
				$this->view->chartData = $this->metricDataObj->prepareChartDataset($this->_params->metric_id, $this->siteObj->ALL, $options);
			}
			$this->view->render();
		}
		
		function listAction(){
			Application::$_js->addJs(Application::$_config->get("PUBLICURL").'js/libs/listmanager.lib.js?t=1');

			$metricRelations = new Metricsrelations($this->metricDataObj);
			
			$this->view->metric_id = $this->_params->metric_id;
			$this->view->metricInfo = $this->metricObj->getMetricById($this->_params->metric_id);
			$this->view->breadCrumbs = $this->metricObj->getBreadcrumbsByMetricId($this->view->metric_id);
			$this->view->metricRelation = $this->metricObj->getMetricsRelation($this->_params->metric_id);

			$metricRelations->setRelationData($this->view->metricRelation);
			$this->view->relations_results = $metricRelations->generateData();
			
			$this->view->grouping_options = array(
				'hour' => 'Час',
				'day' => 'Ден',
				'weekofyear' => 'Седмица',
				'month' => 'Месец',
				'year' => 'Година',
			);
			
			$this->view->grouping = $this->_params->grouping;
			//d($this->view->metricInfo);
			$this->view->render();
		}
	}
?>