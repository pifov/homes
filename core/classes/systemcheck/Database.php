<?php 
	namespace systemcheck;

	use \DBrecord as DBrecord;

	class Database extends Base {
		
		private $queries = array();
		private $messages = array();
		private $fixActions = array();

		public function check(){
			return $this->isSchemaOk();
		}
	
		private function isSchemaOk(){
			$this->checkDb();
			$queries = $this->buildQueries();
			return count( $this->messages ) == 0;
		}

		public function getMessages(){
			return $this->messages;
		}

		private function checkDb(){
			$structure = json_decode( file_get_contents( 'core/db/structure.json' ) );
			$this->global = $structure->global;
			$this->dbStructure = $structure;
			foreach($structure->tables as $table) {
				$this->checkTable( $table );
			}
		}

		private function checkTable( $structure ){
			$this->currentTable = $structure;	
			if ( $tableStructure = $this->getTableStructure( $structure->name ) ){
				foreach( $structure->columns as $colIndex => $column ) {
					$this->prevColumn = isset( $structure->columns[ $colIndex - 1 ] )?$structure->columns[ $colIndex - 1 ]:false;
					$this->checkColumn( $column, $tableStructure, $colIndex );
				}
				$colsMap = array();
				foreach( $structure->columns as $configuredCols ) {
					$colsMap[ $configuredCols->name ] = $configuredCols;
				}
				foreach( $tableStructure as $colName => $colInfo ) {
					if ( !isset( $colsMap[ $colName ] ) ) {
						$this->messages[$structure->name][] = "Колона {$colName} от таблица {$structure->name} не съществува в конфигурацията на базата.";
						$this->fixActions['alterDropColumn'][] = array(
							'tableName' => $structure->name,
							'columnName' => $colName
						);
					}
				}
			} else {
				$this->messages[$structure->name][] = "Таблицата {$structure->name} не съществува.";
				$this->fixActions['createTable'][] = array(
					'tableName' => $structure->name
				);
			}
		}

		private function checkColumn( $config, $dbStructure, $colIndex ){
			$cnt = 1;
			foreach( $dbStructure as $col ) {
				if ( $col['Field'] ==  $config->name ) {
					if ( $cnt != $colIndex + 1 && $this->prevColumn ) {
						$fixAction = array(
							'tableName' => $this->currentTable->name,
							'columnName' => $config->name,
							'afterColumn' => $this->prevColumn->name,
							'dbConfig' => $config
						);

						$this->fixActions['alterMoveColumn'][] = $fixAction;
						$this->messages[$this->currentTable->name][] = "Колона {$config->name} в таблицата {$this->currentTable->name} не е на позиция след {$this->prevColumn->name}.";
					}
					break;
				}
				$cnt++;
			}

			$comparsionAttrMap = array(
				'Type' => 'Type',
				'Null' => 'Null',
				'Extra' => 'Extra',
				'Default' => 'Default'
			);
			if ( isset( $dbStructure[$config->name] ) ) {
				$alterCol = array();
				foreach( $comparsionAttrMap as $dbKey => $confKey) {
					if ( !isset( $config->$confKey ) ) continue;
					if ( $config->$confKey !== $dbStructure[$config->name][$dbKey] ) {
						$this->messages[$this->currentTable->name][] = "Колона {$config->name} в таблицата {$this->currentTable->name} се различава по {$confKey}: {$config->$confKey} <-> {$dbStructure[$config->name][$dbKey]}.";
						$alterCol['details'][ $dbKey ] = $config->$confKey;
					}
				}

				if ( isset( $alterCol['details'] ) ) {
					$alterCol['tableName'] = $this->currentTable->name;
					$alterCol['columnName'] = $config->name;
					$alterCol['dbConfig'] = $config;
					$this->fixActions['alterChangeColumn'][] = $alterCol;
				}	
			} else {
				$this->messages[$this->currentTable->name][] = "Колона {$config->name} в таблицата {$this->currentTable->name} не съществува.";
				$this->fixActions['alterAddColumn'][] = array(
					'tableName' => $this->currentTable->name,
					'columnName' => $config->name,
					'dbConfig' => $config,
					''
				);
			}
		}

		private function checkKeys( $config, $db ){

		}

		private function getTableStructure( $tableName ) {
			$result = DBrecord::model()->setSql("DESCRIBE {$tableName}")->queryAll();
			if ( !is_array( $result ) ) return false;
			$res = array();
			foreach( $result['rows'] as $row ) {
				$res[$row['Field']] = $row;
			}
			return $res;
		}
		
		private function findDefinition( $tableName, $columnName = "" ) {
			$prevColumn = false;
			foreach( $this->dbStructure->tables as $tableStructure ) {
				if ( $tableStructure->name == $tableName ) {
					$table = $tableStructure;
					break;
				}
			}

			if ( empty( $columnName ) ) {
				return $table;
			}

			if ( isset( $table ) ) {
				foreach( $table->columns as $column ) {
					if ( $column->name == $columnName ){
						if ( $prevColumn ) {
							$column->prevColName = $prevColumn->name;
						}
						return $column;
					}
					$prevColumn = $column;
				}
			}
		}

		private function buildQueryColumnOptionsPart( $action, $queryType ){
			$columnName = isset( $action['columnName'] )?$action['columnName']:'';
			$columnDefinition = $this->findDefinition( $action['tableName'], $columnName );
			$queryPart = '';
			$queryAttrMap = array( 'Type', 'Charset', 'Null', 'Extra', 'Default', 'prevColName');
			foreach( $queryAttrMap as $key ) {
				$option = false;
				if ( isset( $action['details'][ $key ] ) || isset( $action['dbConfig']->$key ) ) {
					$option = isset( $action['details'][ $key ] )?$action['details'][ $key ]:$action['dbConfig']->$key;	
				}
				switch( $key ) {
					case 'Charset':
						if ( strpos($queryPart, 'varchar') !== false ) {
							$queryPart .= "CHARACTER SET {$this->global->charset} COLLATE {$this->global->collate} ";
						}
					break;
					case 'Null':
						if ( $option !== false ) {
							$queryPart .= ($option == 'NO')?'NOT NULL ':'NULL ';
						}
					break;
					case 'Default':
						if ( $option !== false ) {
							$queryPart .= "DEFAULT '{$option}'";
						}
					break;
					case 'prevColName':
						if ( $queryType == 'alterAddColumn' ) {
							$queryPart .= " AFTER `{$option}`";
						}
					break;
					default:
						if ( $option !== false ) {
							$queryPart .= $option.' ';
						}
				}
			}

			return $queryPart;
		}

		private function buildQueryCreateTable( $action ){
			$tableDefinition = $this->findDefinition( $action['tableName'] );

			$queryParts = "";
			$autoIncrementColumnDefinition = false;
			foreach( $tableDefinition->columns as $num => $column ) {
				$buildOptions = (object)array(
					"name" => $column->name,
					"Type" => $column->Type,
					"Null" => $column->Null
				);
				if ( isset( $column->Default ) ) {
					$buildOptions->Default = $column->Default;
				}
				$queryParts .= $column->name." ". $this->buildQueryColumnOptionsPart( array('tableName' => $action['tableName'], 'details' => (array)$buildOptions ), 'createTable' );
				if ( $num != count( $tableDefinition->columns ) -1 ) $queryParts .= ", \n";
				if ( isset( $column->Extra ) &&  $column->Extra == 'auto_increment' ) {
					$autoIncrementColumnDefinition = $column;
				}
			}

			$result = array(
				'mainQuery' => "CREATE TABLE IF NOT EXISTS `{$action['tableName']}` ({$queryParts}) ENGINE={$this->global->engine} DEFAULT CHARSET={$this->global->charset} "
			);

			if ( isset( $tableDefinition->PK ) && !empty( $tableDefinition->PK ) ) {
				$pkColumns = "`".implode( $tableDefinition->PK, "`,`" )."`";
				$result['pkQuery'] = "ALTER TABLE `{$action['tableName']}` ADD PRIMARY KEY ({$pkColumns}); ";
			}

			if ( $autoIncrementColumnDefinition ) {
				$acInitVal = isset( $autoIncrementColumnDefinition->autoIncInitVal )?$autoIncrementColumnDefinition->autoIncInitVal:1;
				$result['mainQuery'] .= " AUTO_INCREMENT=".$acInitVal; 
				$result['acQuery'] = "ALTER TABLE `{$action['tableName']}` MODIFY `{$autoIncrementColumnDefinition->name}` {$autoIncrementColumnDefinition->Type} NOT NULL AUTO_INCREMENT; ";
			}

			return $result;
		}

		private function buildQueries(){
			foreach( $this->fixActions as $queryType => $actions ) {
				foreach( $actions as $action ){
					$query = '';
					switch($queryType) {
						case 'alterAddColumn':
							$queryParts = $this->buildQueryColumnOptionsPart( $action, $queryType );
							$query = "ALTER TABLE `{$action['tableName']}` ADD `{$action['columnName']}` ".$queryParts;
						break;
						case 'alterChangeColumn':
							$queryParts = $this->buildQueryColumnOptionsPart( $action, $queryType );
							$query = "ALTER TABLE `{$action['tableName']}` CHANGE `{$action['columnName']}` `{$action['columnName']}` ".$queryParts;
						break;
						case 'alterDropColumn':
							$query = "ALTER TABLE `{$action['tableName']}` DROP `{$action['columnName']}`";
						break;
						case 'createTable':
							$this->queries[] = $this->buildQueryCreateTable( $action );
						break;
						case 'alterMoveColumn':
							$query = "ALTER TABLE `{$action['tableName']}` CHANGE `{$action['columnName']}` `{$action['columnName']}` {$action['dbConfig']->Type} ".(($action['dbConfig']->Null == 'NO')?'NOT NULL ':'NULL ')." AFTER `{$action['afterColumn']}`";
						break;
					}
					if ( !empty( $query ) ) {
						$this->queries[] = $query;
					}
				}
			}
			return $this->queries;
		}

		public function fixDB() {
			$this->checkDb();
			$queries = $this->buildQueries();

			$qcount = count( $queries );
			if ( $qcount > 0 ) {
				if ( is_array( $queries[0] ) ) {
					foreach($queries[0] as $query ){
						$res = DBrecord::model()->setSQL($query)->exec();
					}
				} else {
					$res = DBrecord::model()->setSQL($queries[0])->exec();
				}
			}
			return $qcount;
		}

		public function resetDataBase($step) {
			$sqlArray = array(
				'DELETE FROM adm_dropdowns',
				'ALTER TABLE adm_dropdowns AUTO_INCREMENT = 1',
				'DELETE FROM adm_dropdown_details',
				'ALTER TABLE adm_dropdown_details AUTO_INCREMENT = 1',
				'DELETE FROM adm_filters',
				'ALTER TABLE adm_filters AUTO_INCREMENT = 1',
				'DELETE FROM adm_filtersgroup_relation',
				'ALTER TABLE adm_filtersgroup_relation AUTO_INCREMENT = 1',
				'DELETE FROM adm_filter_groups',
				'ALTER TABLE adm_filter_groups AUTO_INCREMENT = 1',
				'DELETE FROM adm_form_fields',
				'ALTER TABLE adm_form_fields AUTO_INCREMENT = 1',
				'DELETE FROM adm_forms',
				'ALTER TABLE adm_forms AUTO_INCREMENT = 1',
				'DELETE FROM adm_gallery_desc',
				'ALTER TABLE adm_gallery_desc AUTO_INCREMENT = 1',
				'DELETE FROM adm_image_sets',
				'ALTER TABLE adm_image_sets AUTO_INCREMENT = 1',
				'DELETE FROM adm_image_sizes WHERE is_id > 1',
				'ALTER TABLE adm_image_sizes AUTO_INCREMENT = 2',
				'DELETE FROM adm_media',
				'ALTER TABLE adm_media AUTO_INCREMENT = 1',
				'DELETE FROM adm_media_files',
				'ALTER TABLE adm_media_files AUTO_INCREMENT = 1',
				'DELETE FROM adm_storage',
				'ALTER TABLE adm_storage AUTO_INCREMENT = 1',
				'DELETE FROM adm_storage_details',
				'ALTER TABLE adm_storage_details AUTO_INCREMENT = 1',
				'DELETE FROM adm_tree_settings',
				'ALTER TABLE adm_tree_settings AUTO_INCREMENT = 1',
				'DELETE FROM adm_users WHERE user_id > 1',
				'ALTER TABLE adm_users AUTO_INCREMENT = 2',
				'DELETE FROM adm_tree_settings',
				'ALTER TABLE adm_tree_settings AUTO_INCREMENT = 1',
				'DELETE FROM tree_table',
				'ALTER TABLE tree_table AUTO_INCREMENT = 1',
				'INSERT INTO tree_table (lang, branch_name, branch_order, parent_id, tree_path, visible, tree_type) values ("bg_BG", "Site", 10, 0, "0", 1, "main_tree")',
				'INSERT INTO tree_table (lang, branch_name, branch_order, parent_id, tree_path, visible, tree_type) values ("bg_BG", "Galleries", 10, 0, "0", 1, "gallery_tree")',
				'INSERT INTO tree_table (lang, branch_name, branch_order, parent_id, tree_path, visible, tree_type) values ("bg_BG", "Site Menu", 10, 0, "0", 1, "site_menu")',
				'INSERT INTO tree_table (lang, branch_name, branch_order, parent_id, tree_path, visible, tree_type) values ("bg_BG", "Media List", 10, 0, "0", 1, "media_list")'
			);

			$res = DBrecord::model()->setSQL($sqlArray[$step-1])->exec();
			return array('status' => $res, 'nextStep' => !isset($sqlArray[$step])?0:$step+1);
		}
	}	

?>