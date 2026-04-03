<?php 
namespace storage;

use \DBrecord as DBrecord;
use forms\FormsManager as FormsManager;

class Record {

	private $fields = array();
	private $formFields = array();
	private $formFieldsKeys = array();
	private $storageId = null;
	private $treeId = 0;
	private $userId = 0;
	private $mode = 'create';
	private $arrayFieldTypes = array(17);

	public function __construct( $userId = 0, $storageId = null, $treeId = null ){
		$this->userId = $userId;
		$this->treeId = $treeId;
		$this->storageId = $storageId;
	}

	public function setStorageId( $storageId ) {
		$this->storageId = $storageId;
		if ( !$this->getExistingStorage() ){
			throw new \exceptions\CustomException("Storage with id #{$storageId} can not be found.");
		}
	}

	public function getStorageId(){
		return $this->storageId;
	}

	public function setFormData( array $formData ){
		if ( isset( $formData['fields'] ) ) {
			foreach( $formData['fields'] as $field ) {
				$this->formFields[ $field['field_id'] ] = $field;
				$this->formFieldsKeys[ $field['field_id'] ] = $field['field_key'];
			}
		}
	}

	public function setFormById( $formId ){
		$formsManager = new FormsManager();
		$formsData = $formsManager->loadForms( $formId );
		if ( !empty( $formsData ) ) {
			$this->setFormData( $formsData );
		} else {
			throw new \exceptions\CustomException("Form with id #{$formId} can not be found.");
		}
	}

	public function createFromArray( array $recordData, $lang ){
		foreach( $recordData as $name => $value ) {
			$this->addField( $name, $value, $lang );
		}
	}

	private function getValueObject( $value, $lang, $colName = false, $initialSet = false ){
		if ( $colName ) {
			switch( $colName ){
				case 'value1':
					if ( is_numeric( $value ) ) {
						$className = 'Numeric';
					} else if ( is_array( $value ) ) {
						$className = 'NumericList';
					} else {
						$className = 'Numeric';
					}
				break;
				case 'value2':
					if ( is_float( $value ) ) {
						$className = 'Float';
					} else if ( is_array( $value ) ) {
						$className = 'FloatList';
					} else {
						$className = 'Float';
					}
				break;
				case 'value3':
					$className = 'ShortText';
				break;
				case 'value4':
					$className = 'LongText';
				break;
				case 'value5':
					$className = 'DateTime';
				break;
			}
		} else {
			if ( is_float( $value ) ) {
				$className = 'Float';
			} else if ( is_array( $value ) ) {
				$className = 'NumericList';
				foreach( $value as $val ) {
					if ( is_float( $val ) ) {
						$className = 'FloatList';
					}
					break;
				}
			} else if ( is_numeric( $value ) ) {
				$className = 'Numeric';
			} else if ( is_string( $value ) && strtotime( $value ) && mb_strlen( $value ) == 19 ){
				$className = 'DateTime';
			} else if ( is_string( $value ) && mb_strlen( $value, 'UTF-8' ) > 255 ){
				$className = 'LongText';
			} else if ( is_string( $value ) ) {
				$className = 'ShortText';
			}
		}
		
		$className = "storage\\fields\\".$className;

		$valueObj = new $className();
		$valueObj->setLanguage( $lang );
		$valueObj->setValue( $value, $initialSet );
		return $valueObj;
	}

	public function loadFormData(){
		$formsManager = new FormsManager();
		$formsData = $formsManager->getFormDataForTreeId( $this->treeId );
		$this->setFormData( $formsData );
	}

	private function retrieveValue( $fieldData ){
		if ( isset( $this->formFields[ $fieldData['form_field_id'] ] ) ) {
			$value = $fieldData[ $this->formFields[ $fieldData['form_field_id'] ][ 'storage_column_name' ] ];
			$fieldName = $this->formFields[ $fieldData['form_field_id'] ][ 'field_key' ];
		} else {
			for( $i = 1; $i < 6; $i++ ) {
				$key = 'value'.$i;
				if ( !empty( $fieldData[ $key ] ) ) {
					$value = $fieldData[ $key ];
					break;
				}
			}
			$fieldName = $fieldData['form_field_name'];
		}

		return (object)array( "fieldName" => $fieldName, "value" => $value, "id" => $fieldData['id'] );
	}

	private function getExistingStorage(){
		$storageId = false;
		if ( $this->storageId ) {
			$storageData = DBrecord::model()
				->select()
				->from('adm_storage')
				->where('id = '.(int)$this->storageId)
				->queryAll();
			$this->mode = 'update';
			if ( $storageData ) {
				$storageId = $storageData['rows'][0]['id'];
				$this->treeId = $storageData['rows'][0]['tree_id'];
				$this->loadFormData();
				$storageDetails = DBrecord::model()
					->select()
					->from('adm_storage_details')
					->where('storage_id = '.$storageId)
					->queryAll();
				$storageData = array();
				if ( $storageDetails ) {
					$dataBuffer = array();
					$dataIds = array();
					$formFieldIds = array();
					foreach( $storageDetails['rows'] as $fieldData ) {
						if ( !isset( $formFieldIds[ $fieldData['form_field_id'] ][ $fieldData['lang'] ] ) ) {
							$formFieldIds[ $fieldData['form_field_id'] ][ $fieldData['lang'] ] = 0;
						}
						$formFieldIds[ $fieldData['form_field_id'] ][ $fieldData['lang'] ]++ ;
						if ( $formFieldIds[ $fieldData['form_field_id'] ][ $fieldData['lang'] ] > 1 || in_array( $this->formFields[ $fieldData['form_field_id'] ]['field_type_id'], $this->arrayFieldTypes ) ) {
							$dataIds[ $fieldData['form_field_id'] ][ $fieldData['lang'] ] = array();
							$dataBuffer[ $fieldData['form_field_id'] ][ $fieldData['lang'] ] = array();
						}
					}
					foreach( $storageDetails['rows'] as $fieldData ) {
						$result = $this->retrieveValue( $fieldData );
						if ( $formFieldIds[ $fieldData['form_field_id'] ][ $fieldData['lang'] ] > 1 || in_array( $this->formFields[ $fieldData['form_field_id'] ]['field_type_id'], $this->arrayFieldTypes ) ) {
							if ( !empty( $result->value ) ){
								$dataIds[ $fieldData['form_field_id'] ][ $fieldData['lang'] ][ $result->value ] = $fieldData['id'];
							} else {
								array_push( $dataIds[ $fieldData['form_field_id'] ][ $fieldData['lang'] ], $fieldData['id'] );
							}
							array_push( $dataBuffer[ $fieldData['form_field_id'] ][$fieldData['lang']], $result->value );
						} else {
							$dataIds[ $fieldData['form_field_id'] ][ $fieldData['lang'] ] = $fieldData['id'];
							$dataBuffer[ $fieldData['form_field_id'] ][$fieldData['lang']] = $result->value;
						}
					}
					foreach( $storageDetails['rows'] as $fieldData ) {
						$result = $this->retrieveValue( $fieldData );
						$fieldName = $result->fieldName;
						$value = $dataBuffer[ $fieldData['form_field_id'] ][$fieldData['lang']];
						if ( $formFieldIds[ $fieldData['form_field_id'] ][ $fieldData['lang'] ] > 1 && !is_array( $value ) ){
							$value = array();
						}
						if ( isset( $this->fields[ $fieldData['lang'] ][ $fieldName ] ) && empty( $value ) ) {
							continue;
						}
						$fldObject = $this->getValueObject( $value, $fieldData['lang'], $this->formFields[ $fieldData['form_field_id'] ][ 'storage_column_name' ], true );
						$fldObject->setFormFieldId( $fieldData['form_field_id'] );
						$fldObject->setDataBaseId( $dataIds[ $fieldData['form_field_id'] ][$fieldData['lang']] );
						$fldObject->setStorageId( $fieldData['storage_id'] );
						$fldObject->setFormFieldName( $fieldName );
						$this->fields[ $fieldData['lang'] ][ $fieldName ] = $fldObject;
					}
				}
			}
		}
		$this->storageId = $storageId?$this->storageId:null;
		return $storageId;
	}

	public function createStorage() {
		$res = DBrecord::model()->insert('adm_storage', 
			array(
				'user_id' => $this->userId, 
				'tree_id' => $this->treeId
			)
		)->exec();
		$this->storageId = $res['id'];
	}

	private function findFieldDataByName( $name ) {
		$result = array();
		foreach( $this->formFields as $field ) {
			if ( $field['field_key'] == $name ) {
				$result = $field;
				break;
			}
		}

		return $result;
	}

	public function appendToValuesList( $name, $value, $lang ){
		$field = $this->getField( $name, $lang );
		if ( $field ) {
			$oldValue = $field->getValue();
			$valuesArray = explode( ',', $oldValue );
			
			if ( is_array( $value ) ) {
				$result = array_merge( $valuesArray, $value );
			} else {
				$result = array_merge( $valuesArray, explode( ',', $value ) );
			}
			foreach( $result as $key => $val ){
				if( empty( $val ) ) {
					unset( $result[$key] );
				}
			}
			$field->setValue( implode(',', $result ) );
		} else {
			$this->addField( $name, $value, $lang );
		}
	}

	public function getField( $name, $lang ){
		return isset( $this->fields[ $lang ][ $name ] )?$this->fields[ $lang ][ $name ]:null;
	}

	public function addField( $name, $value, $lang ){
		$fldObject = null;
		$fieldName = str_replace(array('_current'), array(), $name);
		if ( isset( $this->fields[ $lang ][ $fieldName ] ) ) {
			$fldObject = $this->fields[ $lang ][ $fieldName ];
			$fldObject->setValue( $value );
		} else {
			$fieldData = $this->findFieldDataByName( $fieldName );
			$colName = false;
			if ( !empty( $fieldData ) ) {
				$colName = $fieldData[ 'storage_column_name' ];
			}
			$fldObject = $this->getValueObject( $value, $lang, $colName );
			$fldObject->setFormFieldName( $fieldName );
			$fldObject->setFormFieldId( $fieldData['field_id'] );
		}

		if ( !empty( $this->formFields ) && !in_array( $fieldName, $this->formFieldsKeys ) ){
			throw new \exceptions\CustomException("Form data found but form key doesn't exists. Possible keys (".implode(', ', $this->formFieldsKeys).")");
		} else {
			$this->fields[ $lang ][ $fieldName ] = $fldObject;
		}
		return $fldObject;
	}

	public function isNew(){
		return $this->mode == 'create';
	}
	
	private function processFields(){
		foreach( $this->fields as $lang => $fields ) {
			foreach( $fields as $field ) {
				$field->setStorageId( $this->storageId );
				$field->save();
			}
		}
	}
	
	public function read() {
		if ( $this->storageId ) {
			if ( !$this->getExistingStorage() ) {
				$this->mode = 'create';
			}
		}
	}

	public function save(){
		if ( !$this->storageId ) {
			$this->createStorage();
		}
		$this->processFields( $this->storageId );
	}
}
?>