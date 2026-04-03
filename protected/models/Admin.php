<?php 
class Admin {
	public $version = '1.0.000';
	
	function __construct($defLang = '') {
		$this->defaultLang = $defLang;
		$this->mediaManager = new media\MediaManager();
	}

	public function logOut($arr = array()) {
		unset($_SESSION['adminUser']);
	}
	
	public function checkUname($uname) {
		return DBrecord::model()->count()->from('adm_users')->where("username = '".addslashes($uname)."'")->queryAll();
	}	
	
	public function extractLocalPath($path, $baseUploadDir){
		return str_replace($baseUploadDir, '', $path);
	}
	
	public function tryLogin($arr = array()) {
		$res = DBrecord::model()->select()->from('adm_users')->where("user_name = '".addslashes($arr['username'])."'")->queryAll();
		$passHash = Functions::makePasswordHash(array('password' => $arr['password'],'salt' => Application::$_config->SALT,'pepper' => Application::$_config->PEPPER));
		if (isset($res['rows'][0])){
			if ($passHash == $res['rows'][0]['user_pass']) {
				$buf = $res['rows'][0];
				//$buf['more_info'] = unserialize($res['rows'][0]['more_info']);
				return $buf;
			} else return array('errors' => array(Languages::model(Application::$_params->_language, Application::$_config->DEFAULTADMIN)->getText('Грешно име или парола', 'admin')));
		} else return array('errors' => array(Languages::model(Application::$_params->_language, Application::$_config->DEFAULTADMIN)->getText('Грешно име или парола', 'admin')));
	}
	
	public function activateProfile($key = '') {
		if (empty($key)&&strlen($key) != 32) ApplicationMessages::addMessage(Languages::model(Application::$_config->DEFAULTADMIN)->getText('Невалиден ключ за активиране.', 'admin'));
		$count = DBrecord::model()->count()->from('adm_users')->where("hashkey = '".$key."'")->queryAll();
		if ($count == 0) ApplicationMessages::addMessage(Languages::model(Application::$_config->DEFAULTADMIN)->getText('Невалиден ключ за активиране.', 'admin')); 
		if (!ApplicationMessages::$haveMessages) {
			$res = DBrecord::model()->update('adm_users',
				array('active' => 1),
				"hashkey = '".$key."'"
			)->exec();
			if ($res) return true;
		} 	
	}	
	
	public function createProfile($parameters = array()) {
		if ($parameters['profile_login'] != $parameters['profile_login']) 
			ApplicationMessages::addMessage(Languages::model(Application::$_config->DEFAULTADMIN)->getText('Въведените електронни адреси не съвпадат.', 'admin'));
		if (sha1($parameters['password']) != sha1($parameters['password1'])) 
			ApplicationMessages::addMessage(Languages::model(Application::$_config->DEFAULTADMIN)->getText('Въведените пароли не съвпадат.', 'admin'));
		$count = DBrecord::model()->count()->from('adm_users')->where("user_name = '".$parameters['profile_login']."'")->queryAll();
		if ($count > 0) {
			ApplicationMessages::addMessage(Languages::model(Application::$_config->DEFAULTADMIN)->getText('Съществува регистрация с въведения Email.', 'admin'));
		}
		$passHash = Functions::makePasswordHash(
			array(
				'password' => $parameters['password'],
				'salt' => Application::$_config->SALT,
				'pepper' => Application::$_config->PEPPER,
				'makeSHA1' => true
			)
		);
		
		if (!ApplicationMessages::$haveMessages) {
			$hashkey = md5($parameters['profile_login'].date('YmdHis'));
			
			$moreData = $parameters;
			
			unset($moreData['profile_login']);
			unset($moreData['profile_login1']);
			unset($moreData['password']);
			unset($moreData['password1']);
			
			DBrecord::model()->insert('adm_users', 
				array(
					'user_name' => $parameters['profile_login'],
					'user_pass' => $passHash,
					//'more_info' => serialize($parameters),
					//'hashkey' => $hashkey
				)
			)->exec();
			return true;
		} else return false;
	}
	
	public function getFilesData($files, $lang){
		$result = array();
		foreach($files as $key => $val){
			if ( !isset( $val[$lang] ) ) {
				continue;
			}
			foreach($val[$lang] as $fk => $f) {
				$result[$fk][$key] = $f;
			}
		}
		return $result;
	}
	
	public function loadFormStructure($branchId){
		$branchData = DBrecord::model()->select('tree_path')->from('tree_table')->where('id = '.$branchId)->queryAll();
		if (empty($branchData)) return false;
		$branchesArray = explode('.', $branchData['rows'][0]['tree_path']);
		$branchesArray[] = $branchId;
		$forms = DBrecord::model()
			->select()
			->from('adm_tree_settings')
			->where('tree_id IN ('.implode(',', $branchesArray).') and form_id != 0')
			->order('tree_id DESC')
			->queryAll();

		$formFields = DBrecord::model()
			->select('aff.*, afft.js_object_name, afft.storage_column_name')
			->from('adm_form_fields aff')
			->leftjoin('adm_form_fields_type afft', 'afft.id = aff.field_type_id')
			->where('form_id = '.$forms['rows'][0]['form_id'])
			->order('field_group ASC, field_order ASC')
			->queryAll();

		$result = array();
		foreach($formFields['rows'] as $frmf) {
			switch($frmf['field_type_id']) {
				case '6':
				case '15':
					$imgSizes = DBrecord::model()->select()->from('adm_image_sizes')->where('is_set_id = '.$frmf['field_option_id'])->queryAll();
					if ($imgSizes) $frmf['imgsizes'] = $imgSizes['rows'];
				break;
				case '13':
					$dropLists = DBrecord::model()->select()->from('adm_dropdown_details')->where('list_id = '.$frmf['field_option_id'])->queryAll();
					if ($dropLists) $frmf['dropdownlist'] = $dropLists['rows'];
				break;
			}
			$result[] = $frmf;
		}
		return $result;
	}

	public function loadFieldTypes(){
		$res = DBrecord::model()->select()->from('adm_form_fields_type')->queryAll();
		return $res['rows'];
	}
	
	public function loadImageSets(){
		$res = DBrecord::model()->select()->from('adm_image_sets')->queryAll();
		$result = array();
		if ( $res ){
			foreach($res['rows'] as $val) {
				$result[$val['set_id']] = $val;
			}
		}
		return $result;
	}

/*	public function dropDownLists(){
		$res = DBrecord::model()->select()->from('adm_dropdowns')->queryAll();
		if (!$res) return array();
		$result = array();
		return $result;
	}
*/

	public function dropDownListsDetails( $lang = 'bg_BG' ){
		$res = DBrecord::model()->select()->from('adm_dropdown_details')->order('list_item_num')->queryAll();
		if (!$res) return array();
		$result = array();
		foreach($res['rows'] as $val) {
			$result[$val['list_id']][$val['lang']][$val['list_item_num']] = $val;
		}
		return $result;
	}
	
	public function dropDownLists( $lang = 'bg_BG' ){
		$res = DBrecord::model()->select()->from('adm_dropdowns')->queryAll();
		$result = array();
		if ( $res['rows'] ) {
			$result = $res['rows'];
		}
		return $result;
	}
	
	public function dropDownsListData( $listNum, $lang = 'bg_BG' ) {
		$res = DBrecord::model()->select()->from('adm_dropdown_details')->order('list_item_num')->queryAll();
		$result = array();
		if ($res) {
			$itemsByParentId = array();
			foreach($res['rows'] as $val) {
				if ( !is_numeric( $val['parent_list_item_num'] ) ) {
					continue;
				}
				$itemsByParentId[ $val['parent_list_item_num'] ][] = $val;
			}
			foreach($res['rows'] as $val) {
				if ( is_numeric( $val['parent_list_item_num'] ) || $listNum != $val['list_id'] ) {
					continue;
				}
				if ( isset( $itemsByParentId[$val['list_item_num']] ) ) {
					$val['childs'] = $itemsByParentId[$val['list_item_num']];
				}
				$result[] = $val;
			}
		}
		return $result;
	}

	public function loadImageSizes(){
		return DBrecord::model()->select()->from('adm_image_sizes')->where('is_autocut = 1')->queryAll();
	}
	
	public function loadItemDetails($itemId) {
		$res = DBrecord::model()->select()->from('adm_storage_details asd, adm_form_fields aff')->where('aff.field_id = asd.form_field_id AND storage_id = '.(int)$itemId)->queryAll();
		if ($res) {
			$result = array();
			foreach($res['rows'] as $fld) {
				$key = 'form'.$fld['form_id'].'_field'.$fld['field_id'];
				switch($fld['field_type_id']) {
					case '6':
						$valKey = 'value3';
					break;
					case '1':
					case '7':
						$valKey = 'value3';
					break;
					case '2':
					case '3':
						$valKey = 'value4';
					break;
					case '4':
					case '10':
					case '13':
						$valKey = 'value1';
					break;
					case '5':
						$valKey = 'value2';
					break;
					case '9':
						$valKey = 'value5';
					break;
				}
				$result[$fld['lang']][$key] = $fld[$valKey];
			}
			return $result;
		}
		return array();
	}

	public function loadItems($branchId, $itemId = 1, $cpage = 1, $filters = array()) {
		$where = ($branchId > 0)?'tree_id = '.$branchId:'';
		$where .= (($where != '' && $itemId > 0)?' AND ':'').(($itemId > 0)?'id = '.$itemId:'');

		if ( $branchId > 0 ) {
			$formsManager = new forms\FormsManager();
			$formData = $formsManager->getFormDataForTreeId( $branchId );
			$fieldData = $formsManager->searchFormDataForFieldType($formData, 16);
		}

		if ($itemId > 0 ){
			$res = Items::Model()->itemById($itemId)->get();
		} else {
			$resObj = Items::Model()->itemByTreeId($branchId);
			/*
			if (!empty($filters)){
				foreach($filters as $key => $val) {
					$resObj->findBy($key, $val, 'LIKE');
				}
			}
			$resObj->paged(250, $cpage);
			*/
			if ( isset( $fieldData ) && $fieldData ) {
				$resObj->order($fieldData['field_key']);
			} else if ( $branchId > 0 ) {
				$resObj->order('id', 'DESC');
			}
			$res = $resObj->get();
		}	

		$thumbSize = DBrecord::model()->select()->from('adm_image_sizes')->where("is_set_id = 0")->queryValue('is_id');
		$result = array();
		if (!$res) return null;
		foreach($res['items'] as $itemKey => $itemAll){
			$it = array();
			foreach($itemAll as $langKey => $item){
				if (!isset($it['id'])) {
					$it['id'] = $item['id'];
					$it['tree_id'] = $item['tree_id'];
					$it['cstamp'] = $item['cstamp'];
				}
				unset($item['id']);
				unset($item['tree_id']);
				unset($item['cstamp']);
				$it['lngdata'][$langKey] = $item;
			}
			$result['items'][] = $it;
		}
		$result['pages'] = $res['pages'];
		$result['thumbSize'] = $thumbSize;
		return $result;
	}

	public function toggleGalleryActive($galleryId){
		$res = DBrecord::model()->select()->from('adm_gallery_desc')->where('tree_id = '.$galleryId)->queryValue('gallery_active');
		if ( is_numeric( $res ) ) {
			$visible = ($res == 0)?1:0;
			$res = DBrecord::model()->update('adm_gallery_desc', array('gallery_active' => $visible), 'tree_id = '.$galleryId)->exec();
		} else {
			$visible = 1;
			DBrecord::model()->insert('adm_gallery_desc', array('lang' => Application::$_config->DEFAULTLANGUAGE, 'gallery_active' => $visible, 'tree_id' => $galleryId))->exec();
		}
		return $visible;
	}

	public function loadGalleryInfo($galleryId){
		$res = DBrecord::model()->select()->from('adm_gallery_desc')->where('tree_id = '.$galleryId)->queryAll();
		$result = array();
		if ( $res ){
			foreach($res['rows'] as $val) {
				$result[$val['lang']] = $val;
			}
		}
		return $result;
	}

	public function deleteMediaItems($branchId, $mediaId = 0){
		$media = $this->mediaManager->loadMediaItems($branchId, [$mediaId]);
		if ($media){
			foreach($media as $m){
				if (isset($m['files'])) {
					foreach($m['files'] as $f) {
						if (file_exists(Application::$_config->UPLOAD_DIR.$f['file_dir'].'/'.$f['file_name'])) 
							if (!unlink(Application::$_config->UPLOAD_DIR.$f['file_dir'].'/'.$f['file_name'])) error_log('Can not delete mID = '.$mediaId.', fID = '. $f['file_id']);
					}
				}
			}
			return DBrecord::model()->delete('adm_media', 'id = '.$mediaId)->exec();
		}
	}

	public function galleryList(){
		$gallerys = DBrecord::model()->select("tt.id, COALESCE(agd.gallery_title, CONCAT('Галерия ', tt.id)) as gallery_title")
		->from('tree_table tt')
		->leftjoin('adm_gallery_desc agd', 'agd.tree_id = tt.id')
		->where("tree_type = 'gallery_tree' AND tt.visible = 1")
		->queryAll();
		return $gallerys['rows'];
	}

	public function deleteItem($itemId){
		return DBrecord::model()->delete('adm_storage', 'id = '.$itemId)->exec();
	}

	public function updateGalleryInfo($postData){
		foreach($postData as $lang => $info) {
			$info['lang'] = $lang;
			if (isset($info['id'])){
				$res[] = DBrecord::model()->update('adm_gallery_desc', $info, "tree_id = ".$info['tree_id']." AND lang = '".addslashes($lang)."'")->exec();
			} else {
				$res[] = DBrecord::model()->insert('adm_gallery_desc', $info)->exec();
			}
		}
		return $res;
	}

	public function filtersList(){
		$filters = DBrecord::model()->select()->from('adm_filters')->order('filter_id DESC')->queryAll();
		$filterGroups = DBrecord::model()->select('fg.*, GROUP_CONCAT(fr.filter_id) as filteRids')->from('adm_filter_groups fg')->leftjoin('adm_filtersgroup_relation fr', 'fr.group_id = fg.group_id')->group('group_name')->order('fg.group_id DESC')->queryAll();
		return array('filters' => $filters['rows'], 'filtergroups' => $filterGroups['rows']);
	}

	public function filtersAndGroupsList($itemId){
		$sql = 'SELECT COALESCE(afr.group_id, 0) as group_id, af.filter_id , af.active, fg.group_name, af.filter_name,
				(SELECT COUNT(*) FROM adm_storage_filters asf WHERE asf.filter_id = af.filter_id AND asf.storage_id = '.$itemId.') as checked
				FROM adm_filters af
				LEFT JOIN adm_filtersgroup_relation afr ON afr.filter_id = af.filter_id
				LEFT JOIN adm_filter_groups fg ON fg.group_id = afr.group_id
				WHERE af.active = 1 
				ORDER BY afr.group_id';		
		$res = DBrecord::model()->setSQL($sql)->queryAll();
		$filters = array();
		foreach($res['rows'] as $val) {
			if (!isset($filters[$val['group_id']])) $filters[$val['group_id']]['group_name'] = $val['group_name'];
			$filters[$val['group_id']]['filters'][] = $val;
		}
		return $filters;
	}

	public function deleteFilter($filter_id) {
		$res = DBrecord::model()->select()->from('adm_tree_filters')->where('filter_id = '.$filter_id)->queryAll();
		if (!$res) {
			$res = DBrecord::model()->select()->from('adm_storage_filters')->where('filter_id = '.$filter_id)->queryAll();
			if (!$res) { 
				DBrecord::model()->delete('adm_filters', 'filter_id = '.$filter_id)->exec();
				return 'ok';
			} else return 'inuse';
		} else return 'inuse';
	}

	public function updateGroupFilters($groupId, $filtersArray) {
		DBrecord::model()->delete('adm_filtersgroup_relation', 'group_id = '.$groupId)->exec();
		foreach($filtersArray as $flId) DBrecord::model()->insert('adm_filtersgroup_relation', array('group_id' => $groupId, 'filter_id' => $flId))->exec();
	}

	public function saveLocalizationTexts($localizationData = array()) {
		$result = array();
		foreach($localizationData as $texts) {
			if (isset($texts['id'])) {
				DBrecord::model()->update('site_texts', array('site_text' => $texts['value']), "id = '".(int)$texts['id']."'")->exec();
				$resItem = array('id' => (int)$texts['id'], 'action' => 'updated');
			} else {
				$res = DBrecord::model()->insert('site_texts', 
					array(
						'lang' => $texts['langKey'], 
						'key' => $texts['parentHash'], 
						'alternative_key' => md5($texts['value']), 
						'site_text' => addslashes( $texts['value'] ),
						'group' => $texts['group']
					)
				)->exec();
				$resItem = array('id' => $res['id'], 'lang' => $texts['langKey'], 'group' => $texts['group'], 'key' => $texts['parentHash'], 'action' => 'inserted');
			}
			$result[] = $resItem;
		}
		return $result;
	}

	public function loadImagesSets(){
		$imgsets = DBrecord::model()->select()->from('adm_image_sets')->queryAll();
		if (empty($imgsets)) return array();
		return $imgsets['rows'];
	}

	public function loadMediaInfo($mId){
		$res = DBrecord::model()->select("am.id, am.tree_id, am.media_link, am.media_source_id, am.media_stamp, am.media_type, amf.file_id, amf.file_size_id, amf.file_dir, amf.file_name, ami.id as media_info_id, ami.lang, ami.media_title, ami.media_desc, ais.*")
				->from('adm_media am')
				->leftjoin('adm_media_files amf', 'amf.media_id = am.id')
				->leftjoin('adm_media_info ami', 'ami.media_id = am.id')
				->leftjoin('adm_image_sizes ais', 'amf.file_size_id = ais.is_id')
				->where('am.id = '.$mId)
				->queryAll();

		$result	= array();
		foreach($res['rows'] as $media) {
			if (!isset($result[$media['id']])) {
				$result['id'] = $media['id'];
				$result['tree_id'] = $media['tree_id'];
				$result['media_link'] = $media['media_link'];
				$result['media_source_id'] = $media['media_source_id'];
				$result['media_stamp'] = $media['media_stamp'];
				$result['media_type'] = $media['media_type'];
			}

			if (!isset($result[$media['id']]['media_title'][$media['lang']]) && !empty($media['lang']) ) {
				$result['descriptions'][$media['lang']]['media_info_id'] = $media['media_info_id'];
				$result['descriptions'][$media['lang']]['media_title'] = $media['media_title'];
				$result['descriptions'][$media['lang']]['media_desc'] = $media['media_desc'];
			}

			if (!isset($result[$media['id']]['files'][$media['file_size_id']])) {
				$result['files'][$media['file_size_id']]['file_id'] = $media['file_id'];
				$result['files'][$media['file_size_id']]['file_dir'] = $media['file_dir'];
				$result['files'][$media['file_size_id']]['file_name'] = $media['file_name'];
				$result['files'][$media['file_size_id']]['is_width'] = $media['is_width'];
				$result['files'][$media['file_size_id']]['is_height'] = $media['is_height'];
				$result['files'][$media['file_size_id']]['is_resize'] = $media['is_resize'];
				$result['files'][$media['file_size_id']]['is_autocut'] = $media['is_autocut'];
				$result['files'][$media['file_size_id']]['is_resize_method'] = $media['is_resize_method'];
				$result['files'][$media['file_size_id']]['is_set_id'] = $media['is_set_id'];
			}
		}
		return $result;
	}

	public function setMediaInfo($postData){
		foreach($postData as $lang => $val){
			if (isset($val['media_info_id'])) {
				$res = DBrecord::model()->update('adm_media_info', array('media_title' => $val['media_title'], 'media_desc' => $val['media_desc']), 'id = '.$val['media_info_id'])->exec();
			} else {
				$res = DBrecord::model()->insert('adm_media_info', array('lang' => $lang, 'media_id' => $val['media_id'] ,'media_title' => $val['media_title'], 'media_desc' => $val['media_desc']))->exec();
			}
		}
		return $res;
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
			'DELETE FROM tree_table WHERE id > 3',
			'ALTER TABLE tree_table AUTO_INCREMENT = 4',
			'DELETE FROM user_profiles',
			'ALTER TABLE user_profiles AUTO_INCREMENT = 1',
		);

		$res = DBrecord::model()->setSQL($sqlArray[$step-1])->exec();
		return array('status' => $res, 'nextStep' => !isset($sqlArray[$step])?0:$step+1);
	}
}

?>