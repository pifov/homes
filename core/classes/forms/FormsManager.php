<?php 
namespace forms;

use \DBrecord as DBrecord;
use \Functions as Functions;

class FormsManager {

    protected $formsDataCacheByTreeId = [];

	public function getFormFieldById($form_field_id){
		$res = DBrecord::model()
			->select()
			->from('adm_form_fields')
			->add_condition('field_id', $form_field_id)
			->queryAll();
		return isset($res['rows'])?$res['rows'][0]:[];
	}
	
	public function getFromByTreeId($treeId){
		if (isset($this->formsDataCacheByTreeId[$treeId])) {
			$formsData = $this->formsDataCacheByTreeId[$treeId];
		} else {
			$branchesData = $this->loadFormsData();
			if (!empty( $branchesData[$treeId]['form_id'] )) {
				$formId = $branchesData[$treeId]['form_id'];
			} else {
				$formId = $this->findClosestForm( $branchesData, $branchesData[$treeId]['parent_id'] );
			}
			$formsData = [];
			if (!empty($formId)) {
				$formsData = $this->loadForms($formId);
			}
			$this->formsDataCacheByTreeId[$treeId] = $formsData;
		}

		return $formsData;
	}

	public function searchFormDataForFieldType( $formData, $fieldType ){
		foreach( $formData['fields'] as $field ) {
			if ( $field['field_type_id'] == $fieldType ) {
				return $field;
			}
		}
		return null;
	}

	public function getFormDataForTreeId( $treeId ){
		$treeFormsData = $this->loadTreeForms();
		return $this->loadForms( $treeFormsData[ $treeId ]['form_id'] );
	}

	public function saveForms($formsArray = array()){
		if (is_array($formsArray)) {
			foreach($formsArray as $formData) {
				if (isset($formData['form_id']) && $formData['form_id'] != 0) {
					if (isset($formData['deleted']) && $formData['deleted']) 
						DBrecord::model()->delete('adm_forms')->add_condition('form_id', $formData['form_id'])->exec();
					else
						DBrecord::model()->update('adm_forms')->set_values(array('form_name' => $formData['form_name']))->add_condition('form_id', (int)$formData['form_id'])->exec();
					$formID = (int)$formData['form_id'];
				} else {
					$res = DBrecord::model()->insert('adm_forms')->set_values(array('form_name' => $formData['form_name']))->exec();
					$formID = $res['id'];
				}
					
				if (isset($formData['fields']))	{
					foreach($formData['fields'] as $fldData) {
						if (isset($fldData['field_id']) && $fldData['field_id'] != 0) {
							if (isset($fldData['deleted']) && $fldData['deleted']){ 
								DBrecord::model()->delete('adm_form_fields')->add_condition('field_id', $fldData['field_id'])->exec();
								DBrecord::model()->delete('adm_storage_details')->add_condition('form_field_id', $fldData['field_id'])->exec();
							} else {
								DBrecord::model()->update('adm_form_fields')->set_values( 
									array(
										'field_name' => addslashes($fldData['field_name']), 
										'field_type_id' => $fldData['field_type_id'], 
										'field_option_id' =>  $fldData['field_option_id'], 
										'field_shown' => $fldData['field_shown'], 
										'field_mandatory' => $fldData['field_mandatory'], 
										'field_multiply' => $fldData['field_multiply'], 
										'field_search_indexed' => $fldData['field_search_indexed'], 
										'field_order' => $fldData['field_order'],
										'field_key' => addslashes($fldData['field_key']),
										'field_style' => '',
										'field_options' => $fldData['field_options']
									))->add_condition('field_id', (int)$fldData['field_id']
								)->exec();
							}
						} else {
							$res = DBrecord::model()->insert('adm_form_fields')->set_values(
								array(
									'field_name' => addslashes($fldData['field_name']), 
									'field_type_id' => $fldData['field_type_id'], 
									'field_option_id' =>  $fldData['field_option_id'], 
									'field_mandatory' => $fldData['field_mandatory'], 
									'field_multiply' => $fldData['field_multiply'], 
									'field_search_indexed' => $fldData['field_search_indexed'],
									'form_id' => $formID,
									'field_key' => addslashes($fldData['field_key']),
									'field_shown' => 0,
									'field_order' => 0,
									'field_style' => '',
									'field_options' => $fldData['field_options']
								)
							)->exec();
							$this->setInitialValues( $formID, $fldData['field_type_id'], $res['id'] );
						}
					}
				}
			}
		}

		return array('res' => 'ok');
	}

	public function loadForms( $formId = 0 ){
		$formsQuery = DBrecord::model()
					->select()
					->from('adm_forms');
		if ( $formId > 0 ) {
			$formsQuery->add_condition('form_id', $formId);
		}
		$forms = $formsQuery->queryAll();
		if (empty($forms)) return array();
		$formFieldsQuery = DBrecord::model()
			->select('adm_form_fields.*, adm_form_fields_type.php_object_name, adm_form_fields_type.php_storage_object, adm_form_fields_type.js_object_name, adm_form_fields_type.storage_column_name')
			->from('adm_form_fields')
			->add_join('adm_form_fields_type', 
				array(
					'id' => 'adm_form_fields.field_type_id'
				)
			);
			
		if ( !empty( $formId ) ) {
			$formFieldsQuery->add_condition('adm_form_fields.form_id', $formId);
		}

		$form_fields = $formFieldsQuery
			->order(['field_group' => 'ASC', 'field_order' => 'ASC'])
			->queryAll();
		$fields = Functions::groupArrayData($form_fields['rows'], array('form_id'));
		foreach($forms['rows'] as $key => $frm) {
			$frmFields = array();
			$lastGroupID = 0;
			if ( isset( $fields[$frm['form_id']] ) ) {
				foreach($fields[$frm['form_id']] as $k => $v) {
					if ($v['field_group'] != 0 && $lastGroupID != $v['field_group']) {
						$lastGroupID = $v['field_group'];
						$v['groupStart'] = true;
					}
					if (($lastGroupID != 0 && $lastGroupID != $v['field_group']) || ($lastGroupID != 0 && $k == count($fields[$frm['form_id']]) - 1)) $v['groupEnd'] = true;
					$frmFields[$k] = $v;
				}
			}
			$frm['fields'] = $frmFields;
			if ( $formId > 0 ) {
				$result = $frm;
			} else {
				$result[] = $frm;
			}
		}

		if ( isset( $result['fields'] ) ) {
			foreach($result['fields'] as $key => $frmf) {
				switch($frmf['field_type_id']) {
					case '6':
					case '15':
						$imgSizes = DBrecord::model()->select()->from('adm_image_sizes')->add_condition('is_set_id', $frmf['field_option_id'])->queryAll();
						if ( $imgSizes ) {
							$result['fields'][$key]['imgsizes'] = $imgSizes['rows'];
						}
					break;
					case '13':
						$dropLists = DBrecord::model()->select()->from('adm_dropdown_details')->add_condition('list_id', $frmf['field_option_id'])->queryAll();
						if ($dropLists) {
							$result['fields'][$key]['dropdownlist'] = $dropLists['rows'];
						}
					break;
				}
			}
		}

		return $result;
	}

	private function setInitialValues( $formId, $fieldTypeId, $fieldId ){
		switch( $fieldTypeId ) {
			case 16:
				$this->setSortingFields( $formId, $fieldTypeId, $fieldId );
			break;
		}
	}

	private function findClosestForm( $branchesData, $treeId ) {
		if ( !isset( $branchesData[ $treeId ]['form_id'] ) ) {
			return 0;
		}
		if ( empty( $branchesData[ $treeId ]['form_id'] ) ) {
			$formId = $this->findClosestForm( $branchesData, $branchesData[ $treeId ]['parent_id'] );
		} else {
			$formId = $branchesData[ $treeId ]['form_id'];
		}
		return $formId;
	}
	
	private function loadFormsData() {
		$treeBranches = DBrecord::model()
			->select('tree_table.*, adm_tree_settings.form_id, (select count(*) from adm_storage where adm_storage.tree_id = tree_table.id ) as items_cnt')
			->from('tree_table')
			->add_join('adm_tree_settings', 
				array(
					'tree_id' => 'tree_table.id'
				)
			)->add_condition('tree_type', 'main_tree')
			->queryAll();
		$treeBranchesById = [];
		if ($treeBranches) {
			foreach( $treeBranches['rows'] as $branch ) {
				$treeBranchesById[ $branch['id'] ] = array(
					'tree_id' => $branch['id'],
					'form_id' => is_null( $branch['form_id'] )?0:$branch['form_id'],
					'parent_id' => $branch['parent_id'],
					'items_cnt' => $branch['items_cnt']
				);
			}
		}
		return $treeBranchesById;
	}

	private function loadTreeForms(){
		$branchesData = $this->loadFormsData();
		$treeBranchesById = array();
		if ($branchesData) {
			foreach( $branchesData as $key => $branch ) {
				if ( empty( $branch['form_id'] ) ) {
					$branchesData[$key]['form_id'] = $this->findClosestForm( $branchesData, $branch['parent_id'] );
				}
			}
		}
		return $branchesData;
	}

	private function setSortingFields( $formId, $fieldTypeId, $fieldId ) {
		$treeBranchesById = $this->loadTreeForms( $formId );
		foreach( $treeBranchesById as $key => $branchId ) {
			if ( $treeBranchesById[$key]['form_id'] != $formId || $treeBranchesById[$key]['items_cnt'] == 0 ) {
				unset( $treeBranchesById[$key] );
			}
		}
		$colName = DBrecord::model()
			->select()
			->from('adm_form_fields_type')
			->add_condition('id', $fieldTypeId)
			->queryValue('storage_column_name');

		foreach( $treeBranchesById as $branch ) {
			foreach( \Application::$_config->LANGUAGES as $lang => $val ) {
				$sql = "INSERT INTO adm_storage_details (storage_id, form_field_id, lang, ".$colName." )
					SELECT id, ".$fieldId.", '".$lang."', @order := @order + 1 FROM
					(SELECT id FROM adm_storage WHERE tree_id = ".$branch['tree_id'].") q1, (SELECT @order := 0) q2";
				$res = DBrecord::model()->setSql( $sql )->exec();
			}
		}
	}
}
?>