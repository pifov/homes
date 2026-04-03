<?php

namespace storage\fields;

use \DBrecord as DBrecord;

class Field {

	protected $value = null;
	private $lang = null;
	private $formFieldId = null;
	private $formFieldName = null;
	private $dbId = null;
	private $storageId = null;
	private $isDirty = false;

	public function setLanguage( $lang ){
		$this->lang = $lang;
	}

	public function setValue( $value ){
		if ( $this->value != $value ) {
			$this->isDirty = true;
		}
		$this->value = $value;
	}

	public function setFormFieldId( $value ) {
		$this->formFieldId = $value;
	}

	public function setFormFieldName( $value ) {
		$this->formFieldName = $value;
	}

	public function setDataBaseId( $value ) {
		$this->dbId = $value;
	}

	public function setStorageId( $value ) {
		$this->storageId = $value;
	}

	public function getDataBaseId() {
		return $this->dbId;
	}

	public function getFormFieldId() {
		return $this->formFieldId;
	}

	public function getLanguage(){
		return $this->lang;
	}

	public function getValue(){
		return $this->value;
	}

	public function getStorageId(){
		return $this->storageId;
	}

	public function getFormFieldName(){
		return $this->formFieldName;
	}

	public function setDirty( $state ){
		$this->isDirty = $state;
	}

	public function isDirty(){
		return $this->isDirty;
	}

	public function save(){
		$val = $this->getValue();
		$fieldArray = array(
			'form_field_name' => $this->getFormFieldName(),
			$this->colName => !empty( $val )?addslashes($val):'null'
		);
		if ( $this->formFieldId ) {
			$fieldArray['form_field_id'] = $this->formFieldId;
		}
		if ( $this->dbId ) {
			$queryOptions = array();
			if ( is_null( $this->getValue() ) ) {
				 $queryOptions['noquotes'] = array( $this->colName );
				 $fieldArray[ $this->colName ] = 'null';
			}
			$res = DBrecord::model()->update('adm_storage_details', $fieldArray, 'id = '.(int)$this->dbId, $queryOptions )->exec();
		} else {
			$fieldArray['lang'] = $this->getLanguage();
			$fieldArray['storage_id'] = $this->getStorageId();
			$res = DBrecord::model()->insert('adm_storage_details', $fieldArray)->exec();
		}
	}
}
?>