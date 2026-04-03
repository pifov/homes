<?php 
	class Checklists {

		private function getCheckListDBModel(){
			return DBrecord::model()
				->select('cl.*, (SELECT count(1) FROM checklist_details WHERE checklist_id = cl.checklist_id AND checklist_done = 1) as completed_items_count, (SELECT count(1) FROM checklist_details WHERE checklist_id = cl.checklist_id) as items_count')
				->from('check_lists cl');
		}

		public function loadCheckListsByOwner($user_id){
			$chModel = $this->getCheckListDBModel();
			$chModel->add_condition('owner_id', $user_id)->order(['checklist_id' => 'DESC']);
			$result = $chModel->queryAll();
			return $result;
		}
		
		public function loadCheckListsById($id){
			$chModel = $this->getCheckListDBModel();
			$chModel->add_condition('checklist_id', $id);
			$result = $chModel->queryAll();
			return $result['rows'][0];
		}
		
		public function loadCheckListDetails($check_list_id){
			$checklist_data = $this->loadCheckListsById($check_list_id);
			$checklist_details = DBrecord::model()
				->select()
				->from('checklist_details')
				->add_condition('checklist_id', $check_list_id)
				->order(['id' => 'DESC'])
				->queryAll();
			$checklist_data['items'] = $checklist_details['rows'];
			return $checklist_data;
		}
		
		public function loadCheckListItemById($checklist_item_id){
			$checklistItem = DBrecord::model()
				->select()
				->from('checklist_details')
				->add_condition('id', $checklist_item_id)
				->queryAll();
			return isset($checklistItem['rows'])?$checklistItem['rows'][0]:false;
		}
		
		public function saveListItem($list_item_data){
			if (isset($list_item_data['id']) && $list_item_data['id'] > 0) {
				$resId = DBrecord::model()
					->update('checklist_details')
					->set_values($list_item_data)
					->add_condition('id', $list_item_data['id'])
					->exec();
			} else {
				$itemsCount = DBrecord::model()->count()
					->from('checklist_details')
					->add_condition("checklist_id", $list_item_data['checklist_id'])
					->queryValue('cnt');
					
				$list_item_data['checklist_order'] = $itemsCount + 1;
				$resId = DBrecord::model()
					->insert('checklist_details')
					->set_values($list_item_data)
					->exec();
				$list_item_data['id'] = $resId['id'];
			}
			return $list_item_data;
		}
		
		public function changeItemState($item_id){
			$row = $this->loadCheckListItemById($item_id);
			if ( $row = $this->loadCheckListItemById($item_id) ) {
				$state = ($row['checklist_done'] == 0)?1:0;
				$resId = DBrecord::model()
					->update('checklist_details')
					->set_values(
						array(
							'checklist_done' => $state,
						)
					)
					->add_condition('id', $row['id'])
					->exec();
				return ['state' => $state];
			} else {
				return false;
			}
		}
		
		public function getBreadcrumbsById($id) {
			$checklistData = $this->loadCheckListsById($id);
			$result = array(
				array(
					'title' => 'Списъци с отметки',
					'url' => Application::$baseUrl.'checklists.html'
				),
				array(
					'title' => $checklistData['checklist_name']
				)
			);
			return $result;
		}
		
		public function setMetricDataObj($metricDataObj){
			$this->metricDataObj = $metricDataObj;
		}
		
		public function addChecklist($owner_id = 1){
			$ch_count = DBrecord::model()
				->count()
				->from('check_lists')
				->add_condition("owner_id", $owner_id)
				->queryValue('cnt');
			$resId = DBrecord::model()
				->insert('check_lists')
				->set_values(
					array(
						'checklist_name' => 'Списък '.($ch_count + 1),
						'owner_id' => $owner_id
					)
				)
				->exec();
				
			return $resId['id'];
		}
	}
?>