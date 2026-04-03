<?php

namespace storage\fields;

use \DBrecord as DBrecord;

class FloatList extends Field {
	protected $colName = 'value2';
	protected $oldValue;
	
	public function setValue( $value ){
		parent::setValue( $value );
		$this->oldValue = $this->getValue();
		$this->value = $value;
	}

	private function removeListItems(){
		if ( is_array($this->oldValue) ) {
			$numbersToRemove = array_diff( $this->oldValue, $this->value );
			$dbIds = $this->getDataBaseId();
			if ( !empty( $numbersToRemove ) ){
				$rowIds = [];
				foreach( $numbersToRemove as $itemNum ) {
					$rowIds[] = $dbIds[ $itemNum ];
				}
				DBrecord::model()->delete('adm_storage_details', 'id IN ('.implode(',', $rowIds).')' )->exec();
			}
		}
	}
	
	public function save(){
		$this->removeListItems();
		$fieldArray = array(
			'form_field_name' => $this->getFormFieldName(),
			'lang' => $this->getLanguage(),
			'storage_id' => $this->getStorageId()
		);
		if ( $this->getFormFieldId() ) {
			$fieldArray['form_field_id'] = $this->getFormFieldId();
		}
		$valuesList = $this->getValue();
		if ( is_array($this->oldValue) && parent::isDirty() ) {
			$newNumbers = array_diff( $valuesList, $this->oldValue );
		} else {
			$newNumbers = $valuesList;
		}
		foreach( $newNumbers as $itemNumber ) {
			$fieldArray[ $this->colName ] = $itemNumber;
			$res = DBrecord::model()->insert('adm_storage_details', $fieldArray)->exec();
		}
	}
}

?>