<?php 
namespace systemcheck;

use \DBrecord as DBrecord;

class DefaultData extends Base {

	private $dir = 'core/db/defaultdata/';
	private $messages = array();
	
	public function check(){
		return $this->doCheck();
	}

	public function doCheck() {
		$files = $this->loadDefaultDataFiles();
		$actions = $this->processFilesList( $files );
		$this->messages = array();
		if ( !empty( $actions ) ) {
			foreach( $actions as $tableActions ) {
				foreach( $tableActions as $action ) {
					foreach( $action as $message ) {
						if ( isset( $message['messages'] ) ) {
							$this->messages = array_merge( $this->messages, $message['messages'] );
						}
					}
				}
			}	
		}
		return count( $this->messages ) == 0;
	}
	
	public function getMessages(){
		return $this->messages;
	}

	public function doFix() {
		$files = $this->loadDefaultDataFiles();
		$actions = $this->processFilesList( $files );
		return $this->fixDefaults( $actions );
	}

	private function fixDefaults( $actions ){
		$result = true;
		foreach( $actions as $tableName => $tableActions ) {
			foreach( $tableActions as $action => $data ) {
				foreach( $data as $row ) {
					$rowFields = (array)$row['row'];
					switch( $action ) {
						case 'update':
							$res = DBrecord::model()
								->update( $tableName , $rowFields, $row['keyField'].' = '.$rowFields[ $row['keyField'] ])
								->exec();
						break;
						case 'insert':
							$res = DBrecord::model()
								->insert( $tableName , $rowFields )
								->exec();
						break;
						case 'delete':
							$res = DBrecord::model()
								->delete( $tableName, $row['keyField'].' = '.$rowFields[ $row['keyField'] ])
								->exec();
						break;
					}
					if ( $result ) {
						$result = $res['res'];
					}
				}	
			}
		}
		return $result;
	}

	private function loadDefaultDataFiles(){
		return array_diff( scandir( $this->dir ), array('.','..') );
	}

	private function processFilesList( array $files ){
		$actions = array();
		foreach( $files as $fileName ) {
			$pathParts = pathinfo( $this->dir.$fileName );
			$defData = json_decode( file_get_contents( $this->dir.$fileName ) );
			if ( $defData ) {
				$actions[ $pathParts['filename'] ] = $this->processDefaultData( $pathParts['filename'], $defData );
			}
		}
		return $actions;
	}

	private function processDefaultData( $tableName, $data ){
		$tableKey = $data->tableKey;
		$supportedActions = $data->actions;
		$currentTableData = DBrecord::model()->select()->from( $tableName )->queryAll();
		$currentTableStructure = DBrecord::model()->setSql("DESCRIBE ".$tableName)->queryAll();
		$preparedTableStructure = array();
		foreach( $currentTableStructure['rows'] as $tableFieldInfo ) {
			$preparedTableStructure[ $tableFieldInfo['Field'] ] = $tableFieldInfo;
		}
		$preparedData = array();

		foreach( $currentTableData['rows'] as $row ) {
			foreach( $row as $key => &$val ) {
				if ( $val == '' && $preparedTableStructure[ $key ]['Null'] == 'YES' ){
					$val = 'NULL';
				}
			}
			$preparedData[ $row[ $tableKey ] ] = $row;
		}

		$resultActions = array(
		);
		foreach( $data->data as $row ) {
			if ( isset( $preparedData[ $row->$tableKey ] ) ) {
				if ( in_array( 'update', $supportedActions ) ) {
					$rowInTable = $preparedData[ $row->$tableKey ];
					$defaultRow = (array)$row;
					$messages = array();
					foreach( $defaultRow as $fieldName => $fieldValue ) {
						if ( $rowInTable[ $fieldName ] != $fieldValue ) {
							$messages[] = \Application::$_languages->getText('Таблица', 'admin', 0, 'bg_BG').
								': ' .
								$tableName .
								', ' .
								\Application::$_languages->getText('Разлика', 'admin', 0, 'bg_BG'). 
								': ' . 
								$fieldName . 
								': ' .
								\Application::$_languages->getText('в базата', 'admin', 0, 'bg_BG') . 
								' = ' . 
								$rowInTable[ $fieldName ] .
								', ' . 
								\Application::$_languages->getText('във файла', 'admin', 0, 'bg_BG') .
								' = ' .
								$fieldValue;
						}
					}
					if ( !empty( $messages ) ) {
						$resultActions['update'][] = array(
							'messages' => $messages,
							'keyField' => $tableKey,
							'row' => $row
						);
					}
				}	
				unset( $preparedData[ $row->$tableKey ] );
			} else {
				if ( in_array( 'insert', $supportedActions ) ) {
					$resultActions['insert'][] = array(
						'row' => $row,
						'keyField' => $tableKey,
						'messages' => array( \Application::$_languages->getText('Таблица', 'admin', 0, 'bg_BG').
								': ' .
								$tableName .
								', ' .
								\Application::$_languages->getText('Липсващи данни ', 'admin', 0, 'bg_BG'). 
								': ' .
								$tableKey . 
								' = ' . 
								$row->$tableKey )
					);
				}	
			}
		}

		foreach( $preparedData as $row ) {
			if ( in_array( 'delete', $supportedActions ) ) {
				$resultActions['delete'][] = array(
					'row' => $row,
					'keyField' => $tableKey,
					'messages' => array( \Application::$_languages->getText('Таблица', 'admin', 0, 'bg_BG').
								': ' .
								$tableName .
								', ' .
								\Application::$_languages->getText('Излишен ред ', 'admin', 0, 'bg_BG'). 
								': ' .
								$tableKey . 
								' = ' . 
								$row[ $tableKey ] )
				);
			}	
		}

		return $resultActions;
	}
}
?>