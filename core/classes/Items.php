<?php

use itemfields\details\ItemDirectory as ItemDirectory;
use items\Item as Item;
use forms\FormsManager as FormsManager;

class Items {
	
	protected $only_first_item = false;
	protected $order_joins = [];
	protected $order_order = [];
	protected $resultDataSet = [];
    protected $formDataObj;
	
	public static function model($lang = ''){
		return new Items($lang);
	}

	function __construct($lang){
		$this->ids = [];
		$this->lang = $lang;
		$this->tree_id = 0;
		$this->fieldsInfo = [];
		$this->fieldsInfoByKey = [];
        $this->fieldsInfoByKeyFormId = [];
		$this->direct_order = [];
		$this->form_order = [];
		$this->find_by = [];
		$this->callStack = [];
		$this->as_json = false;
		$this->withSubfolders = false;
		$this->additonal_data_ids = [];
		$this->post_orders = [];
        $this->formDataObj = new FormsManager();
		if (empty($this->fieldsInfo)) {
			$this->getFormFieldInfo();
		}
	}

	public function getFormFieldInfo(){
		$formStructure = DBrecord::model()
			->select('adm_form_fields.*, adm_form_fields_type.js_object_name, adm_form_fields_type.php_object_name, adm_form_fields_type.storage_column_name')
			->from('adm_form_fields')
			->add_join('adm_form_fields_type', 
				array(
					'id' => 'adm_form_fields.field_type_id'
				),
				'LEFT'
			)
			->queryAll();

		foreach($formStructure['rows'] as $fields) {
			$this->fieldsInfo[$fields['field_id']] = $fields;
			if (!empty($fields['field_key'])){
				$this->fieldsInfoByKey[$fields['field_key']] = $fields;
                $this->fieldsInfoByKeyFormId[$fields['field_key']][$fields['form_id']] = $fields;
			}
		}
	}

	public function itemById($item_id, $not_in = false){
		$this->callStack[] = __FUNCTION__;
		if ($not_in) {
			$this->not_in = $item_id;
		} else {
			$this->item_id = $item_id;
		}
		return $this;
	}

	public function itemByTreeId($tree_id){
		$this->callStack[] = __FUNCTION__;
		$this->tree_id = $tree_id;
		return $this;
	}
	
	public function withSubFolders(){
		if ( !in_array("itemById", $this->callStack) && in_array("itemByTreeId", $this->callStack) ) {
			$this->withSubfolders = true;
		}
		return $this;
	}

	public function limit($items_count){
		$this->limit = $items_count;
		return $this;
	}

	public function paged($items_per_page, $current_page){
		$this->items_per_page = $items_per_page;
		$this->current_page = $current_page;
		return $this;
	}

	public function findBy($col_id, $value, $compareSign = '=', $rel = 'AND'){
		$fldInfo = $this->getFieldInfo($col_id);
		$colName = $this->getDBColInfo($fldInfo['field_id']);
		$colType = $this->getDBColInfo($fldInfo['field_id'], 'type');
		$search_query = 'SELECT storage_id FROM adm_storage_details WHERE form_field_id = '.$fldInfo['field_id'].' AND '.$colName;
        if (is_array($value)) {
			$compareSign = "IN";
		}
		switch(strtoupper($compareSign)){
			case 'LIKE%':
				$search_query .= " LIKE '".$value."%'";
			break;
			case '%LIKE':
				$search_query .= " LIKE '%".$value."'";
			break;
			case '%LIKE%':
				$search_query .= " LIKE '%".$value."%'";
			break;
            case 'IN':
				switch($colType){
					case 'timestamp': 
					case 'varchar':
						$search_query .= " ".$compareSign." ('".implode("', '", $value)."')";
					break;
					default:
						$search_query .= " ".$compareSign." (".implode(", ", $value).")";
					break;
				}
			break;
			default:
				switch($colType){
					case 'timestamp': 
					case 'varchar':
						$search_query .= " ".$compareSign." '".$value."'";
					break;
					default:
						$search_query .= " ".$compareSign." ".$value;
					break;
				}
			break;
		}
		$search_query .= " AND lang = '".$this->lang."'";
		$this->find_by[] = $search_query;
		return $this;
	}

	private function getDBColInfo($col_id, $return = 'name'){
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
			case '18':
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

	private function getFieldInfo( $key ){
        if ($this->tree_id !== 0){
			$formData = $this->formDataObj->getFromByTreeId($this->tree_id);
		}
		if (is_numeric($key)){
			$fldInfo = $this->fieldsInfo[$key];
		} else {
			if (isset($formData)){
				$fldInfo = $this->fieldsInfoByKeyFormId[$key][$formData['form_id']];
			} else {
				$fldInfo = $this->fieldsInfoByKey[$key];
			}
		}
		return $fldInfo;
	}

	private function extract_ids($items_data){
		foreach($items_data as $item) {
			$this->ids[] = $item['id'];
		}
	}

	private function get_store_details() {
		$itemsDetailsObj = DBrecord::model()
			->select()
			->from('adm_storage_details')
			->add_condition('storage_id', $this->ids);
		if (!empty($this->lang)) {
			$itemsDetailsObj->add_condition('lang', $this->lang);
		}
		
		$result = $itemsDetailsObj->order(['values_sort' => 'ASC'])->queryAll();
		$storeDetails = [];
		if ($result) {
			foreach($result['rows'] as $row) {
				$storeDetails[$row['storage_id']][$row['lang']][] = $row;
			}
		}
		return $storeDetails;

	}

    private function extract_case13_data($field_info, $values){
		$drop_data = DBrecord::model()
			->select()
			->from('adm_dropdown_details')
			->add_condition("id", $values)
			->queryAll();
		
		$result = [];	
		if ($drop_data) {
			foreach($drop_data['rows'] as $row){
				$result[$row['id']] = $row['list_item_name'];
			}
		}
		return $result;
		
	}
	
	private function extract_case15_data($field_info, $values){
		$media_info_join = [
			'media_id' => 'adm_media.id'
		];

		if (!empty($this->lang)){
			$media_info_join['lang'] = "'".$this->lang."'";
		}

		$imagesList = DBrecord::model()
			->select('adm_media.*, adm_media_files.*, 
					adm_media_info.media_title,
					adm_media_info.media_desc,
					adm_media_info.media_tags,
					adm_image_sizes.is_name, 
					adm_image_sizes.is_width, 
					adm_image_sizes.is_height, 
					tree_table.branch_name, tree_table.tree_path')
			->from('adm_media')
			->add_join('adm_media_files', 
				array(
					'media_id' => 'adm_media.id'
				),
				'LEFT'
			)
			->add_join('adm_image_sizes', 
				array(
					'is_id' => 'adm_media_files.file_size_id'
				),
				'LEFT'
			)
			->add_join('tree_table', 
				array(
					'id' => 'adm_media.tree_id'
				),
				'LEFT'
			)
			->add_join('adm_media_info',
				$media_info_join,
				'LEFT'
			)
			->add_condition('adm_media.id', $values)
			->queryAll();
		$result = [];	
		if ($imagesList) {
			foreach($imagesList['rows'] as $row){
				$result[$row['id']][$row['file_size_id']] = $row;
			}
		}
		return $result;
	}
	
	private function extract_case17_data($field_info, $values){
		$listItems = DBrecord::model()
			->select()
			->from('adm_dropdown_details')
			->add_condition('id', $values)
			->queryAll();
		$result = [];	
		if ($listItems) {
			foreach($listItems['rows'] as $row){
				$result[$row['id']] = $row['list_item_name'];
			}
		}
		return $result;
	}
	
	private function extract_case18_data($field_info, $values){
		$field_options = json_decode($field_info['field_options'], true);
		$other_field_info = $this->getFieldInfo($field_options['field_id']);
		$items = Items::model($this->lang)->itemById($values)->getItems()->getResult();
		$result = [];
		if (!empty($items)) {
			if (!empty($this->lang)) {
				foreach($items as $item){
					$result[$item->getProperty('id')] = $item;
				}
			} else {
				foreach($items as $item){
					foreach($item->getProperty('lngdata') as $lang => $fields){
						if (isset($fields[$other_field_info['field_key']])) {
							$result[$lang][$item->getProperty('id')] = $fields[$other_field_info['field_key']];
						}
					}
				}
			}
		}
		return $result;
	}

	private function load_additional_data(&$items){
		if (!empty($this->additonal_data_ids)){
			foreach($this->additonal_data_ids as $field_type_id => $form_fields){
				foreach($form_fields as $field_id => $values){
					$field_info = $this->getFieldInfo($field_id);
					switch($field_type_id){
                        case 13:
							$additional_items[$field_type_id] = $this->extract_case13_data($field_info, $values);
						break;
						case 15:
							$additional_items[$field_type_id] = $this->extract_case15_data($field_info, $values);
						break;
						case 17:
							$additional_items[$field_type_id] = $this->extract_case17_data($field_info, $values);
						break;
						case 18:
							$additional_items[$field_type_id] = $this->extract_case18_data($field_info, $values);
						break;
					}
					/*if (!empty($this->lang)) {
						foreach($items as $idx => $item){
							d($item);
							die();
							if (isset($item[$field_info['field_key']])){
								foreach($item[$field_info['field_key']]->get_value() as $value){
									echo 'DATA<br>';
									if (isset($additional_items[$field_type_id][$value])) {
										$items[$idx][$field_info['field_key']]->add_additional_data($value, $additional_items[$field_type_id][$value]);
									}
								}
							}
						}
					} else {*/
						foreach($items as $idx => $item){
							foreach($item['lngdata'] as $lang => $fields){
                                if (isset($fields[$field_info['field_key']])){
                                    $fieldValue = $fields[$field_info['field_key']]->getValue();
                                    if (is_array($fieldValue)) {
                                        foreach($fields[$field_info['field_key']]->getValue() as $value){
                                            if (isset($additional_items[$field_type_id][$lang][$value])) {
                                                $items[$idx]['lngdata'][$lang][$field_info['field_key']]->addAdditionalData($value, $additional_items[$field_type_id][$lang][$value]);
                                            } else if ( isset($additional_items[$field_type_id][$value]) ) {
                                                $items[$idx]['lngdata'][$lang][$field_info['field_key']]->addAdditionalData($value, $additional_items[$field_type_id][$value]);
                                            }
                                        }
                                    } else {
                                        $items[$idx]['lngdata'][$lang][$field_info['field_key']]->addAdditionalData($fieldValue, isset($additional_items[$field_type_id][$fieldValue])?$additional_items[$field_type_id][$fieldValue]:0);
                                    }
                                }
							}
						}
					//}
				}
			}
		}
	}

	private function prepare_result($items, $item_details){
		$result['items'] = [];
		foreach($items['rows'] as $master){
			$item = [
				"id" => $master['id'],
				"cstamp" => $master['cstamp'],
				"owner" => $master['user_id'],
				"tree_id" => $master['tree_id'],
				"tree_branch" => [
					"tree_id" => $master['tree_id'],
					"parent_id" => $master['parent_id'],
					"tree_path" => $master['tree_path'],
					"branch_name" => $master['branch_name'],
					"alternate_name" => $master['site_text'],
					"branch_order" => $master['branch_order']
				],
				"branch_obj" => new ItemDirectory([
					"tree_id" => $master['tree_id'],
					"parent_id" => $master['parent_id'],
					"tree_path" => $master['tree_path'],
					"branch_name" => $master['branch_name'],
					"alternate_name" => $master['site_text'],
					"branch_order" => $master['branch_order']
				])
			];
			$item_details_result = [];
			if (!isset($item_details[$master['id']])) {
				continue;
			}
			foreach($item_details[$master['id']] as $lang => $item_data){
				foreach($item_data as $field){
					$field_info = $this->getFieldInfo($field['form_field_id']);
					if (!empty($field_info['php_object_name'])) {
						$class_name = 'itemfields\\'.$field_info['php_object_name'];
						if (isset($item_details_result[$lang][$field_info['field_key']])) {
							$item_details_result[$lang][$field_info['field_key']]->addValue($field[$field_info['storage_column_name']]);
							if ($item_details_result[$lang][$field_info['field_key']]->hasAdditionalData()){
								$this->additonal_data_ids[$field_info['field_type_id']][$field['form_field_id']][] = $field[$field_info['storage_column_name']];
							}
						} else {
							$fldObject = new $class_name($field[$field_info['storage_column_name']]);
							$fldObject->setStorageId($master['id']);
							$fldObject->setFieldTypeId($field_info['field_type_id']);
							$fldObject->setFormFieldId($field_info['field_id']);
							$item_details_result[$lang][$field_info['field_key']] = $fldObject;
							if ($item_details_result[$lang][$field_info['field_key']]->hasAdditionalData()){
								if (!isset($this->additonal_data_ids[$field_info['field_type_id']][$field['form_field_id']])){
									$this->additonal_data_ids[$field_info['field_type_id']][$field['form_field_id']] = [];
								}
								$this->additonal_data_ids[$field_info['field_type_id']][$field['form_field_id']][] = $field[$field_info['storage_column_name']];
							}
						}
					} else {
						$item_details_result[$lang][$field_info['field_key']] = $field[$field_info['storage_column_name']];
					}
				}
			}

			//if (empty($this->lang)) {
				$item['lngdata'] = $item_details_result;
			//} else {
			//	$item += $item_details_result[$this->lang];
			//}
			$result['items'][] = $item;
		}
		$this->load_additional_data($result['items']);
		$result['pages'] = 0;
		return $result;
	}

	private function to_assoc($result_data){
		$items_result = [];
		foreach($result_data as $item) {
			$assoc_result = $item;
			$langdata = [];
			foreach($item['lngdata'] as $lang => $item_props){
				foreach($item_props as $field_key => $field){
					$langdata[$lang][$field_key] = $field->getValue();
					if ($field->hasAdditionalData()) {
						$langdata[$lang][$field_key.'_additional'] = $field->additionalDataAssoc();
					}
				}
				$assoc_result['lngdata'] = $langdata;
			}
			$items_result[] = $assoc_result;
		}
		return $items_result;
	}

	private function single_lang(&$items){
		foreach($items as $key => $item){
			$items[$key] += $item['lngdata'][$this->lang];
			unset($items[$key]['lngdata']);
		}
	}
	
	private function form_orders($form_orders){
		foreach($form_orders as $order_col => $direction){
			$col_info = $this->getFieldInfo($order_col);
			 $j = [
				'order_col' => $col_info['storage_column_name'],
				'field_key' => $order_col,
				'join_sql' => "SELECT DISTINCT storage_id, {$col_info['storage_column_name']} FROM adm_storage_details WHERE form_field_id = {$col_info['field_id']}",
				'direction' => $direction
			];
			
			if (!empty($this->lang)) {
				$j['join_sql'] .= " AND lang = '{$this->lang}'";
			}
			$this->order_joins[] = $j;
		}
	}
	
	public function get_prop_value($obj, $path) {
		foreach($path as $idx => $prop_name) {
			if($obj) {
				if ( count( $path ) > 1 && $idx < count( $path ) - 1 ) {
					$obj = $obj->getProperty($prop_name)->getFirstAdditionalDataItem();
				} else {
					$obj = $obj->getProperty($prop_name);
				}
			} else {
				return "";
			}
		}
		return $obj->getValue();
	}
	
	public function build_sorter($p_path, $dir, $items_obj) {
		return function ($a, $b) use ($p_path, $dir, $items_obj) {
			$path_array = explode('/', $p_path);
			$a_val = $items_obj->get_prop_value($a, $path_array);
			$b_val = $items_obj->get_prop_value($b, $path_array);
			$mpl = ($dir == 'ASC')?1:-1;
			//echo ($mpl." - ".strnatcmp($a_val, $b_val) * $mpl)."<br/>";
			
			return strnatcmp($a_val, $b_val) * $mpl;
		};
	}

	private function do_post_orders(){
		//echo 'do_post_orders<br/><br/>';
		foreach($this->post_orders as $property_path => $dir ) {
			usort($this->resultDataSet, $this->build_sorter($property_path, $dir, $this));
		}
	}

	public function first(){
		$this->only_first_item = true;
		return $this;
	}

	public function as_json(){
		$this->as_json = true;
		return $this; 
	}
	
	public function postOrder(array $order) {
		$this->post_orders += $order;
		return $this;
	}
	
	public function order(array $order_cols){
		foreach($order_cols as $field_key => $direction) {
			if (array_key_exists($field_key, $this->fieldsInfoByKey)) {
				$this->form_order += [$field_key => $direction];
			} else {
				$this->direct_order[$field_key] = [$field_key => $direction];
			}
			$this->order_order[] = $field_key;
		}
		return $this;
	}
	
	public function getPages(){
		return $this->pages;
	}

	public function get($printSql = false){
		$itemsObj = DBrecord::model()
			->select('adm_storage.*, tree_table.branch_name, site_texts.site_text, tree_table.branch_order, tree_table.parent_id, tree_table.tree_path')
			->from('adm_storage')
			->add_join('tree_table', 
				array(
					'id' => 'adm_storage.tree_id'
				)
			)->add_join('site_texts',
				array(
					'tree_id' => 'adm_storage.tree_id',
					'lang' => "'".$this->lang."'"
				),
				'LEFT'
			);
		if (!empty($this->item_id)) {
			$itemsObj->add_condition('adm_storage.id', $this->item_id);
		}
		if (!empty($this->not_in)) {
			$itemsObj->add_condition('adm_storage.id', $this->not_in, "NOT IN");
		}
		if ($this->withSubfolders){
			$itemsObj->add_condition_sql("adm_storage.tree_id IN (SELECT id FROM tree_table WHERE tree_path like (SELECT CONCAT(tree_path,'.',id,'%') FROM tree_table WHERE id = {$this->tree_id}) OR id = {$this->tree_id})");
		}
		if(!empty($this->tree_id) && !$this->withSubfolders) {
			$itemsObj->add_condition('adm_storage.tree_id', $this->tree_id);
		}
		
		if(!empty($this->find_by)) {
			foreach($this->find_by as $sql){
				$itemsObj->add_condition_sql("adm_storage.id IN (".$sql.")");
			}
		}
		if (isset($this->form_order)) {
			$this->form_orders($this->form_order);
			foreach($this->order_joins as $idx => $join) {
				$itemsObj->add_join_sql("JOIN ({$join['join_sql']}) as order{$idx} ON order{$idx}.storage_id = adm_storage.id");
				$this->direct_order[$join['field_key']] = ["order{$idx}.{$join['order_col']}" => $join['direction']];
			}
		}
		if (isset($this->direct_order)) {
			foreach($this->order_order as $field_key){
				$itemsObj->order($this->direct_order[$field_key]);
			}
		}
		if (isset($this->limit)) {
			$itemsObj->limit($this->limit);
		}
		if(isset($this->items_per_page)){
			$countObj = clone $itemsObj;
			$totalCount = $countObj->count()->queryValue("cnt");
			$offset = $this->items_per_page * ($this->current_page - 1);
			$itemsObj->limit($this->items_per_page)->offset($offset);
		}
		if ($printSql){
			d($itemsObj);
		}
		$items = $itemsObj->queryAll($printSql);

		if ($items) {
			$this->extract_ids($items['rows']);
			$store_details = $this->get_store_details();
			$prepared_result = $this->prepare_result($items, $store_details);
			if ($this->as_json){
				$prepared_result['items'] = $this->to_assoc($prepared_result['items']);
			}
			if(isset($this->items_per_page)){
				$prepared_result['pages'] = ceil($totalCount / $this->items_per_page);
			}
			if (!empty($this->lang)) {
				$this->single_lang($prepared_result['items']);
			}

			if ($this->only_first_item) {
				$prepared_result['items'] = [reset($prepared_result['items'])];
			}
			
			return $prepared_result;
		}
		return ['pages'=> 0];
	}
	
	public function getItems($printSql = false){
		$result = $this->get($printSql);
		$this->resultDataSet = [];
		$this->pages = isset($result['pages'])?$result['pages']:0;
		if ( isset($result['items']) ) {
			foreach($result['items'] as $item){
				$this->resultDataSet[] = new Item($item);
			}
		}
		
		if (!empty($this->post_orders)) {
			$this->do_post_orders();
		}

		return $this;
	}
	
	public function getResult(){
		if ( $this->only_first_item && isset($this->resultDataSet[0])) {
			return $this->resultDataSet[0];
		} else if ( $this->only_first_item && !isset($this->resultDataSet[0])) {
			return new Item();
		} else if (count($this->resultDataSet) > 0) {
			return $this->resultDataSet;
		}
	}
}
?>