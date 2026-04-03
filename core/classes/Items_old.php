<?php 
	class Items {
		public $version = '1.3.130925';
		
		private $sql = 'SELECT asr.*, adsm.*, tt.tree_path, tt.branch_name FROM ';
		private $table = ' SELECT DISTINCT adms.id, adms.cstamp, adms.tree_id FROM adm_storage adms ';
		private $join = 'LEFT JOIN adm_storage_details asd ON asrr.id = asd.storage_id';
		private $detailsJoined = false;
		private $where = 'WHERE';
		private $orderSql = '';
		private $whereParts = array();
		private $order = false;
		private $lang = '';
		private $paged = false;
		private $first = false;
		private $fieldsInfo = false;
		private $fieldsInfoByKey = array();
		private $limit = 0;
		private $resutl = array();
		private $mediaIds = array(
			8 => array(),
			15 => array()
		);
		private $listIds = array();
		private $media = true;
		private $callStack = array();
		
		public static function model(){
			return new Items;
		}
		
		function __construct($lang = ''){
			if (!$this->fieldsInfo) $this->getFormFieldInfo();
		}
		
		public function itemByTreeId($treeId, $intype = ''){
			$this->treeId = (int)$treeId;
			$this->whereParts['AND'][] = 'asr.tree_id '.$intype.' IN ('.((is_array($treeId))?implode(',', $treeId):(int)$treeId).')';
			return $this;
		}
		
		public function withSubFolders(){
			if ( !in_array("itemById", $this->callStack) ) {
				$this->where = " WHERE 1=1 AND adms.tree_id IN (SELECT id FROM tree_table WHERE tree_path like (SELECT CONCAT(tree_path,'.',id,'%') FROM tree_table WHERE id = ".$this->treeId.") OR id = ".$this->treeId.")";
			}
			return $this;
		}
		
		public function itemById($Id){
			$this->callStack[] = __FUNCTION__;
			$ids = is_array($Id)?implode(',', $Id):$Id;
			$this->whereParts['AND'][] = 'asr.id IN ('.$ids.')';
			return $this;
		}
		
		public function media($options){
			if (is_string($options) && $options == 'none') $this->media = false;
			return $this;
		}
		
		public function first() {
			$this->first = true;
			return $this;
		}

		public function valBetween($colIdStart, $colIdEnd, $value, $lang = 'bg_BG') {
			$fldInfoStart = $this->getFieldInfo($colIdStart);
			$fldIdStart = current($fldInfoStart)['field_id'];
			$colNameStart = $this->getDBColInfo($fldIdStart);
			$colTypeStart = $this->getDBColInfo($fldIdStart, 'type');

			$fldInfoEnd = $this->getFieldInfo($colIdEnd);
			$fldIdEnd = current($fldInfoEnd)['field_id'];
			$colNameEnd = $this->getDBColInfo($fldIdEnd);
			$colTypeEnd = $this->getDBColInfo($fldIdEnd, 'type');

			if (in_array($colTypeStart, array('timestamp', 'int', 'float'))) {
				$subQuery = 'SELECT subq.storage_id FROM (SELECT adm1.storage_id, adm1.value5 as startVal, adm2.value5 as endVal';
				$subQuery .= ' FROM adm_storage_details adm1';
				$subQuery .= ' LEFT JOIN adm_storage_details adm2 ON adm2.storage_id = adm1.storage_id';
				$subQuery .= " WHERE adm1.form_field_id IN (".$fldIdStart.") AND adm2.form_field_id IN (".$fldIdEnd.") AND adm1.lang = '".$lang."' AND adm2.lang = '".$lang."') as subq";
				$subQuery .= " WHERE '".$value."' BETWEEN subq.startVal and subq.endVal";
				$this->whereParts['AND'][] = 'asr.id IN ('.$subQuery.')';
			}
			return $this;
		}

		public function findBy($col_id, $value, $compareSign = '=', $rel = 'AND', $lang = 'bg_BG') {
			$this->callStack[] = __FUNCTION__;
			$fldInfo = $this->getFieldInfo($col_id);
			$colName = $this->getDBColInfo($fldInfo['field_id']);
			$colType = $this->getDBColInfo($fldInfo['field_id'], 'type');
			$subQuery = "SELECT storage_id FROM adm_storage_details WHERE lang = '".$lang."'";
			if (is_numeric($col_id)) {
				$subQuery .= ' AND form_field_id = '.$col_id;
			} else {
				$subQuery .= ' AND form_field_id = '.$fldInfo['field_id'];
			}
			switch($colType){
				case 'varchar':
					if (!in_array($compareSign, array('=', 'LIKE'))) $compareSign = '=' ;
					$subQuery .= ' AND '.$colName.' '.$compareSign.' ';
					if ($compareSign == 'LIKE' && strpos($value, '%') === false) $value .= '%';
					$subQuery .= "'".$value."'";
					//$this->where .= ' AND asr.id IN ('.$subQuery.')';
					$this->whereParts[$rel][] = 'asr.id IN ('.$subQuery.')';
				break;
				case 'timestamp':
					$subQuery .= ' AND '.$colName.' '.$compareSign.' ';
					$subQuery .= "'".$value."'";
					$this->where .= ' AND asr.id IN ('.$subQuery.')';
				break;
				case 'int':
				case 'float':
					if (!in_array($compareSign, array('=', '<' , '>', '<=', '>=', 'IN'))) $compareSign = '=' ;
					$subQuery .= ' AND '.$colName.' '.$compareSign.' ';
					//$this->where .= ' AND '.$colName.' '.$compareSign.' ';
					if ($compareSign == 'IN') 
						$subQuery .= "(".$value.")";
					else
						$subQuery .= "'".$value."'";
					$this->whereParts[$rel][] = ' asr.id IN ('.$subQuery.')';
				break;
			}
			return $this;
		}
		
		public function findBySQL($sql) {
			$this->where .= ' AND asr.id IN ('.$sql.')';
			return $this;
		}
		
		public function limit($limit){
			$this->limit = (int)$limit;
			return $this;
		}
		
		public function order($col_id, $dir = 'ASC'){
			$this->table = ' SELECT DISTINCT adms.id, adms.cstamp, adms.tree_id FROM adm_storage adms ';
			$this->order = true;
			if (in_array($col_id, array('rand()'))) {
				$this->table .= ' ORDER BY rand()';
			} else if (in_array($col_id, array('id', 'cstamp', 'tree_id', 'rand'))) {
				$this->table .= ' ORDER BY adms.'.$col_id.' '.$dir;
			} else {
				if (!is_array($col_id)) $col_id = array(array($col_id, $dir));
				$order = array();
				foreach($col_id as $key => $col) {
					$fldInfo = $this->getFieldInfo($col[0]);
					$colName = $this->getDBColInfo($fldInfo['field_id']);
					$this->table .= ' LEFT JOIN `adm_storage_details` admsd'.$key.' ON admsd'.$key.'.storage_id = adms.id AND admsd'.$key.'.`form_field_id` = '.$fldInfo['field_id'];
					$order[] = 'admsd'.$key.'.'.$colName.' '.$col[1];
				}	
				$this->table .= ' ORDER BY '.implode(',', $order);
			}
			return $this;
		}

		public function getDBColInfo($col_id, $return = 'name'){
			if ( !isset($this->fieldsInfo[ $col_id] ) ) {
				return false;
			}
			$fld = $this->fieldsInfo[$col_id];
			switch($fld['field_type_id']) {
				case '6':
					$valKey = 'value3';
					$valType = 'varchar';
				break;
				case '1':
				case '7':
				case '8':
					$valKey = 'value3';
					$valType = 'varchar';
				break;
				case '2':
				case '3':
					$valKey = 'value4';
					$valType = 'varchar';
				break;
				case '4':
				case '10':
				case '11':
				case '13':
				case '15':
				case '16':
				case '17':
					$valKey = 'value1';
					$valType = 'int';
				break;
				case '14':
				case '5':
					$valKey = 'value2';
					$valType = 'float';
				break;
				case '9':
					$valKey = 'value5';
					$valType = 'timestamp';
				break;
				default:
					$valKey = $fld['storage_column_name'];
				break;
			}
			return ($return == 'name')?$valKey:$valType;
		}
		
		public function getCounts($by, $lang){
			$fldInfo = $this->getFieldInfo($by);
			$colName = $this->getDBColInfo($fldInfo['field_id']);
			$this->sql = "SELECT ".$colName.", COUNT(*) as cnt FROM adm_storage ast
							LEFT JOIN adm_storage_details asd ON asd.storage_id = ast.id AND asd.form_field_id = ".$fldInfo['field_id']." ".$this->where;
			$res = DBrecord::model()->setSql($this->sql)->queryAll();
		}

		private function getFieldInfo( $key ){
			if (is_numeric($key)){
				$fldInfo = $this->fieldsInfo[$key];
			} else {
				$fldInfo = $this->fieldsInfoByKey[$key];
			}
			return $fldInfo;
		}

		private function getMediaFiles( $ids, $lang ){
			$mSQL = "SELECT m.*, ami.media_title, ami.media_desc, ami.media_desc, mf.* FROM adm_media m
						LEFT JOIN adm_media_info ami ON ami.media_id = m.id AND ami.lang = '".$lang."'
						LEFT JOIN adm_media_files mf ON mf.media_id = m.id
						WHERE m.id IN (".implode(',', array_unique($ids)).")";

			$resMedia = DBrecord::model()->setSql($mSQL)->queryAll();
			$mediaArray = array();
			if ($resMedia) {
				foreach($resMedia['rows'] as $img) {
					if (!isset($mediaArray[$img['id']])) {
						$mediaArray[$img['id']]['id'] = $img['id'];
						$mediaArray[$img['id']]['tree_id'] = $img['tree_id'];
						$mediaArray[$img['id']]['media_title'] = $img['media_title'];
						$mediaArray[$img['id']]['media_desc'] = $img['media_desc'];
						$mediaArray[$img['id']]['media_link'] = $img['media_link'];
						$mediaArray[$img['id']]['media_stamp'] = $img['media_stamp'];
						$mediaArray[$img['id']]['media_type'] = $img['media_type'];
					}
					if ($img['file_size_id'] != ''){
						$mediaArray[$img['id']]['files'][$img['file_size_id']] = $img['file_dir'].'/'.$img['file_name'];
					}
				}
			}

			return $mediaArray;
		}
		
		public function assembleQuery(){
			$q = "SELECT rs.*, asr.*, tt.tree_path, tt.branch_name FROM `adm_storage_details` asr ";
			$q .= " JOIN (";
			$q .= "SELECT DISTINCT asr.id, asr.cstamp, asr.tree_id FROM adm_storage asr ";
			$q .= (isset($this->whereParts['AND']) || isset($this->whereParts['OR']))?'WHERE 1=1 ':'';
			if (isset($this->whereParts['AND'])) {
				if (isset($this->whereParts['OR'])) {
					$q .= ' AND ('.implode(' AND ', $this->whereParts['AND']).")";
				} else {
					$q .= ' AND '.implode(' AND ', $this->whereParts['AND']);
				}
			}
			if (isset($this->whereParts['OR'])) $q .= ' OR '.implode(' OR ', $this->whereParts['OR']);
			if ($this->limit > 0){
				$q .= " LIMIT ".$this->limit;
			}
			$q .= ") as rs ON asr.storage_id = rs.id";
			$q .= " JOIN tree_table tt ON tt.id = rs.tree_id ";
			return $q;
		}

		public function get($lang = '', $printSQL = false){
			$this->sql .= ' ('.$this->table.') as asr
					LEFT JOIN `adm_storage_details` adsm ON adsm.storage_id = asr.id 
					LEFT JOIN `tree_table` tt ON tt.id = asr.tree_id 
					';

			$pages = 0;
			if ($this->paged) {
				$countSQL = 'SELECT COUNT(DISTINCT asr.id) as cnt FROM adm_storage asr LEFT JOIN adm_storage_details asd ON asd.storage_id = asr.id '.$this->where;
				$countRes = DBrecord::model()->setSql($countSQL)->queryAll();
				$pagesSQL = 'SELECT DISTINCT asr.id FROM adm_storage asr LEFT JOIN adm_storage_details asd ON asd.storage_id = asr.id '.$this->where.' LIMIT '.$this->offset.','.$this->itemsperpage;
				$pages = floor($countRes['rows'][0]['cnt']/$this->itemsperpage)+1;
				$this->sql .= ' JOIN ('.$pagesSQL.') as ids ON ids.id = asr.id  ';
			}

			$this->sql .= $this->where;

			if (!empty($lang)) $this->sql .= " AND adsm.lang = '".$lang."'";

			if (isset($this->whereParts['AND'])) $this->sql .= ' AND '.implode(' AND ', $this->whereParts['AND']);
			if (isset($this->whereParts['OR'])) $this->sql .= ' AND ('.implode(' OR ', $this->whereParts['OR']).')';

			if ($this->limit > 0)	 {
				$limitPart = 'LIMIT (SELECT )';
			}
			
			$this->sql = $this->assembleQuery();
			
			if ($printSQL) {
				echo $this->sql."\r\n\r\n";
			}
			
			$res = DBrecord::model()->setSql($this->sql)->queryAll();
			$result = array();
			if (!$res) return $result;
			foreach($res['rows'] as $data){
				if ( !isset( $this->fieldsInfo[$data['form_field_id']] ) ){
					continue;
				}
				$fldInfo = $this->fieldsInfo[$data['form_field_id']];
				$colName = $this->getDBColInfo($data['form_field_id']);

				if ($fldInfo['field_type_id'] == 8 && !empty($data[$colName])) {
					$this->mediaIds[8] = array_merge($this->mediaIds[8], explode(',', $data[$colName]));
				}
				if ($fldInfo['field_type_id'] == 15 && !empty($data[$colName])) {
					$this->mediaIds[15] = array_merge($this->mediaIds[15], explode(',', $data[$colName]));
				}
				if ($fldInfo['field_type_id'] == 13 && !empty($data[$colName])) {
					$this->listIds = array_merge($this->listIds, explode(',', $data[$colName]));
				}
				if ($fldInfo['field_type_id'] == 17 && !empty($data[$colName])) {
					$this->listIds[] = $data[$colName];
				}
			}
			if (!empty($this->listIds)) {
				$lSQL = "SELECT * FROM adm_dropdown_details WHERE list_item_num IN (".implode(',', array_unique($this->listIds)).") AND lang = '".$lang."' ORDER BY list_item_name";
				$resLists = DBrecord::model()->setSql($lSQL)->queryAll();
				$listItems = array();
				if ($resLists['rows']) {
					foreach($resLists['rows'] as $listItem){
						$listItems[$listItem['list_item_num']] = $listItem['list_item_name'];
					}
				}
			}

			if (!empty($this->mediaIds[8]) && $this->media) {
				$mediaArray = $this->getMediaFiles( $this->mediaIds[8], $lang );
			}

			if (!empty($this->mediaIds[15]) && $this->media) {
				$mediaArrayGallery = $this->getMediaFiles( $this->mediaIds[15], $lang );
			}

			foreach($res['rows'] as $data){
				if ( !isset( $this->fieldsInfo[$data['form_field_id']] ) ){
					continue;
				}
				$fldInfo = $this->fieldsInfo[$data['form_field_id']];
				$key = empty($fldInfo['field_key'])?'form'.$fldInfo['form_id'].'_field'.$fldInfo['field_id']:$fldInfo['field_key'];
				$colName = $this->getDBColInfo($data['form_field_id']);
				if (!isset($result[$data['storage_id']]['id'])) {
					if (empty($lang)) {
						$result[$data['storage_id']][$data['lang']]['id'] = $data['storage_id'];
						$result[$data['storage_id']][$data['lang']]['cstamp'] = $data['cstamp'];
						$result[$data['storage_id']][$data['lang']]['tree_id'] = $data['tree_id'];
						$result[$data['storage_id']][$data['lang']]['branch_name'] = $data['branch_name'];
						$result[$data['storage_id']][$data['lang']]['tree_path'] = explode('.', $data['tree_path']);	
					} else {
						$result[$data['storage_id']]['id'] = $data['storage_id'];
						$result[$data['storage_id']]['cstamp'] = $data['cstamp'];
						$result[$data['storage_id']]['tree_id'] = $data['tree_id'];
						$result[$data['storage_id']]['branch_name'] = $data['branch_name'];
						$result[$data['storage_id']]['tree_path'] = explode('.', $data['tree_path']);
					}					
				}
				if (empty($lang)) {
					if ( isset( $result[$data['storage_id']][$data['lang']][$key] ) ) {
						if ( !is_array($result[$data['storage_id']][$data['lang']][$key]) ){
							$result[$data['storage_id']][$data['lang']][$key] = [$result[$data['storage_id']][$data['lang']][$key]];
							$result[$data['storage_id']][$data['lang']][$key][] = $data[$colName];
						} else {
							$result[$data['storage_id']][$data['lang']][$key][] = $data[$colName];
						}
					} else {
						$result[$data['storage_id']][$data['lang']][$key] = $data[$colName];
					}
				} else {
					if ( isset( $result[$data['storage_id']][$key] ) ) {
						if ( !is_array($result[$data['storage_id']][$key]) ){
							$result[$data['storage_id']][$key] = [$result[$data['storage_id']][$key]];
							$result[$data['storage_id']][$key][] = $data[$colName];
						} else {
							$result[$data['storage_id']][$key][] = $data[$colName];
						}
					} else {
						$result[$data['storage_id']][$key] = $data[$colName];
					}
				}
				
				if ($fldInfo['field_type_id'] == 17 && !empty($data[$colName])){
					if (empty($lang)) {
						if (isset($listItems[$data[$colName]])) {
							if (!isset($result[$data['storage_id']][$data['lang']][$key.'_texts'])) {
								$result[$data['storage_id']][$data['lang']][$key.'_texts'] = [];
							}
							$result[$data['storage_id']][$data['lang']][$key.'_texts'][] = $listItems[$data[$colName]];
						}
					} else {
						if (isset($listItems[$data[$colName]])) {
							if (!isset($result[$data['storage_id']][$key.'_texts'])) {
								$result[$data['storage_id']][$key.'_texts'] = [];
							}
							$result[$data['storage_id']][$key.'_texts'][] = $listItems[$data[$colName]];
						}
					}
				}

				if ($fldInfo['field_type_id'] == 13 && !empty($data[$colName])){
					if (empty($lang)) {
						if (isset($listItems[$data[$colName]])) $result[$data['storage_id']][$data['lang']][$key.'_text'] = $listItems[$data[$colName]];
					} else {
						if (isset($listItems[$data[$colName]])) $result[$data['storage_id']][$key.'_text'] = $listItems[$data[$colName]];
					}
				}

				if ($fldInfo['field_type_id'] == 8) {
					$mediaIds = explode(',', $data[$colName]);
					foreach($mediaIds as $mid) {
						if (empty($lang)) {
							if (isset($mediaArray[$mid])) $result[$data['storage_id']][$data['lang']]['media'][$mid] = $mediaArray[$mid];
						} else {
							if (isset($mediaArray[$mid])) $result[$data['storage_id']]['media'][$mid] = $mediaArray[$mid];
						}
					}
				} 

				if ( $fldInfo['field_type_id'] == 15 ){
					$mediaIds = explode(',', $data[$colName]);
					foreach($mediaIds as $mid) {
						if (empty($lang)) {
							if (isset($mediaArrayGallery[$mid])) $result[$data['storage_id']][$data['lang']][$key.'_medialist'][$mid] = $mediaArrayGallery[$mid];
						} else {
							if (isset($mediaArrayGallery[$mid])) $result[$data['storage_id']][$key.'_medialist'][$mid] = $mediaArrayGallery[$mid];
						}
					}
				}
			}
			$dataRes = array('items' => $result, 'pages' => $pages);

			if ($this->first) return reset($dataRes['items']);
			return $dataRes;
		}

		public function paged($itemsperpage = 10, $cp = 1) {
			$this->paged = true;
			$this->itemsperpage = (int)$itemsperpage;
			$this->offset = $this->itemsperpage*((int)$cp-1);
			return $this;
		}

		public function getFormFieldInfo(){
			$formStructure = DBrecord::model()
				->select('aff.*, afft.js_object_name, afft.storage_column_name')
				->from('adm_form_fields aff')
				->leftjoin('adm_form_fields_type afft', 'afft.id = aff.field_type_id')
				->queryAll();

			foreach($formStructure['rows'] as $fields) {
				$this->fieldsInfo[$fields['field_id']] = $fields;
				if (!empty($fields['field_key'])){
					$this->fieldsInfoByKey[$fields['field_key']] = $fields;
				}
			}
		}

		public function getFormsInfo(){
			$formStructure = DBrecord::model()->select()->from('adm_form_fields')->queryAll();
			$formInfo = array();
			foreach($formStructure['rows'] as $fr) {
				$key = 'form'.$fr['form_id'].'_field'.$fr['field_id'];
				$formInfo[$key] = $fr;
			}
			return $formInfo;
		}
	}
?>
