<?php 
namespace storage;

use \DBrecord as DBrecord;

class Storage {

	public function add( StorageRecord $record, $formData ) {
		
	}

	public function getItemData( $storeId = '', $lang = '' ) {
		$resultObj = DBrecord::model()
			->select('asd.*, ads.cstamp, ads.user_id, ads.tree_id, aff.field_type_id, aff.field_id, aff.form_id, aff.field_key, afft.storage_column_name')
			->from('adm_storage_details asd')
			->leftjoin('adm_storage ads', 'ads.id = asd.storage_id')
			->leftjoin('adm_form_fields aff', 'aff.field_id = asd.form_field_id')
			->leftjoin('adm_form_fields_type afft', 'afft.id = aff.field_type_id')
			->where('asd.storage_id = '.$storeId);
			
		if ( !empty( $lang ) ) {
			$resultObj->where("asd.lang = '".$lang."'");
		}			
			
		$result = $resultObj->queryAll();
		
		$itemData = array();
		foreach( $result['rows'] as $field ) {
			if ( !isset( $itemData[$field['storage_id']] ) ) {
				$itemData[$field['storage_id']] = array(
					'storage_id' => $field['storage_id'],
					'cstamp' => $field['cstamp'],
					'user_id' => $field['user_id'],
					'tree_id' => $field['tree_id']
				);
			}
			if ( !isset( $itemData[$field['storage_id']]['fields'][$field['field_key']] ) ) {
				$itemData[$field['storage_id']]['fields'][$field['field_key']] = array(
					'fieldId' => $field['field_id'],
					'fieldTypeId' => $field['field_type_id'],
					'storage_column_name' => $field['storage_column_name']
				);
			}

			$itemData[$field['storage_id']]['fields'][$field['field_key']]['value'][$field['lang']] = $field[ $field['storage_column_name'] ];
		}
		$result = array_values( $itemData );
		return empty( $storeId )?$result:$result[0];
	}

	public function updateItemValue( $storeId, $fieldInfo, $value, $lang ){
		DBrecord::model()->update('adm_storage_details',
			array(
				$fieldInfo['storage_column_name'] => $value
			),
			'lang = "'.$lang.'" AND storage_id = '.$storeId.' AND form_field_id = '.(int)$fieldInfo['field_id']
		)->exec();
	}

	public function loadFieldInfo( $fieldId ){
		$formField = DBrecord::model()
			->select()
			->from('adm_form_fields aff')
			->leftjoin('adm_form_fields_type afft', 'afft.id = aff.field_type_id')
			->where( 'field_id = '.$fieldId )
			->queryAll();

		return $formField['rows'][0];	
	}

	public function loadMaxSortValue( $treeId, $fieldId, $lang ){
		$formField = $this->loadFieldInfo( $fieldId );
		
		$maxVal = DBrecord::model()
			->select('max('.$formField['storage_column_name'].') as maxVal')
			->from('adm_storage_details adsd')
			->leftjoin('adm_storage ads', 'ads.id = adsd.storage_id')
			->where("ads.tree_id = ".$treeId." AND lang = '".$lang."'")
			->queryValue('maxVal');
		
		return empty($maxVal)?0:$maxVal;
	}

	public function setItemOrder( $storeId, $fieldInfo, $newOrderValue, $oldOrderValue, $treeId, $lang ) {
		if ( $oldOrderValue ) {
			if ( $oldOrderValue > $newOrderValue ) {
				DBrecord::model()->update('adm_storage_details',
					array(
						$fieldInfo['storage_column_name'] => $fieldInfo['storage_column_name'] .' + 1'
					),
					'lang = "'.$lang.'" AND storage_id IN (SELECT id FROM adm_storage WHERE tree_id = '.$treeId.' )
										AND form_field_id = '.(int)$fieldInfo['field_id'].'
										AND '.$fieldInfo['storage_column_name'].' >= '.$newOrderValue.' AND '.$fieldInfo['storage_column_name'].' < '.$oldOrderValue,
					array(
						'noquotes' => array( $fieldInfo['storage_column_name'])
					)
				)->exec();
			} else if ( $oldOrderValue < $newOrderValue ) {
				DBrecord::model()->update('adm_storage_details',
					array(
						$fieldInfo['storage_column_name'] => $fieldInfo['storage_column_name'] .' - 1'
					),
					'lang = "'.$lang.'" AND storage_id IN (SELECT id FROM adm_storage WHERE tree_id = '.$treeId.' )
										AND form_field_id = '.(int)$fieldInfo['field_id'].'
										AND '.$fieldInfo['storage_column_name'].' > '.$oldOrderValue.' AND '.$fieldInfo['storage_column_name'].' <= '.$newOrderValue,
					array(
						'noquotes' => array( $fieldInfo['storage_column_name'])
					)
				)->exec();
			}
		} else {
			DBrecord::model()->update('adm_storage_details',
					array(
						$fieldInfo['storage_column_name'] => $fieldInfo['storage_column_name'] .' + 1'
					),
					'lang = "'.$lang.'" AND storage_id IN (SELECT id FROM adm_storage WHERE tree_id = '.$treeId.' ) AND form_field_id = '.(int)$fieldInfo['field_id'].' AND '.$fieldInfo['storage_column_name'].' >= '.$newOrderValue,
					array(
						'noquotes' => array( $fieldInfo['storage_column_name'])
					)
			)->exec();
		}
	}
	
	public function deleteEntity( $storeId ){
		$itemData = $this->getItemData( $storeId );
		$haveOrderCol = false;
		foreach( $itemData['fields'] as $field ) {
			if ( $field['fieldTypeId'] == 16 ) {
				$haveOrderCol = true;
				$colData = $field;
			}
		}
		if ( $haveOrderCol ) {
			foreach( $colData['value'] as $lang => $val ){
				DBrecord::model()->update('adm_storage_details', 
					array(
						$colData['storage_column_name'] => $colData['storage_column_name'] .' - 1' 
					),	
					'lang = "'.$lang.'" AND storage_id IN (SELECT id FROM adm_storage WHERE tree_id = '.$itemData['tree_id'].' ) AND form_field_id = '.(int)$colData['fieldId'].' AND '.$colData['storage_column_name'].' > '.$val,
					array( 
						'noquotes' => array( $colData['storage_column_name']) 
					)
				)->exec();
			}	
		}
		return DBrecord::model()->delete('adm_storage', 'id = '.$storeId)->exec();
	}
	
	public function getFieldValue( $storeId, $fieldId ){
		$result = DBrecord::model()
			->select('asd.*, aff.field_type_id, aff.field_id, aff.form_id')
			->from('adm_storage_details asd')
			->leftjoin('adm_form_fields aff', 'aff.field_id = asd.form_field_id')
			->leftjoin('adm_form_fields_type afft', 'afft.id = aff.field_type_id')
			->where('asd.storage_id = '.$storeId.' AND asd.form_field_id = '.$fieldId)
			->queryAll();

		d($result);
	}

	public function fixSortOrders( $treeId ) {
		$result = DBrecord::model()
			->select('asd.id, asd.value1' )
			->from('adm_storage_details asd')
			->leftjoin('adm_storage ass', 'ass.id = asd.storage_id')
			->leftjoin('adm_form_fields aff', 'aff.field_id = asd.form_field_id')
			->where('ass.tree_id = '.$treeId.' AND aff.field_type_id = 16')
			->order('asd.value1')
			->queryAll();

		foreach( $result['rows'] as $key => $val ){
			DBrecord::model()->update('adm_storage_details',  array( "value1" => $key + 1 ), 'id = '.$val['id'])->exec();
		}
	}
}
?>