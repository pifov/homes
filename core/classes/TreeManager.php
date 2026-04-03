<?php 
	class TreeManager {
		public $version = '1.1.000';

		private $treeType = array();
		private $treeData = array();
		private $currentPath = array();
		private $treeStructureArray = array();
		private $html = '';
		private $level = 0;

		function __construct($treeType = 'main_tree'){
			$this->treeType = $treeType;
		}

		public static function model($treeType = 'main_tree'){
			return new TreeManager($treeType);
		}

		function secureInt($val) {
			return (int)$val;
		}

		public function getGalleryRootId(){
			return DBrecord::model()->select()->from('tree_table')->where("tree_type = '".gallery_tree.'" AND parent_id = 0')->queryValue('id');
		}

		public function getMediaListRootId(){
			return DBrecord::model()->select()->from('tree_table')->where("tree_type = 'media_list' AND parent_id = 0")->queryValue('id');
		}

		public function createMediaRoot(){
			$mediaRootId = $this->getMediaRootId();
			var_dump($mediaRootId);
			if ( !$mediaRootId ) {
				$res = DBrecord::model()->insert('tree_table',
					array(
						'lang' => Application::$_config->DEFAULTLANGUAGE,
						'branch_name' => 'Media List',
						'branch_order' => 10,
						'parent_id' => 0,
						'tree_path' => '0',
						'visible' => 1,
						'tree_type' => 'media_tree'
					)
				)->exec();
				$mediaRootId = $res['id'];
			}
			return $mediaRootId;
		}

		public function createTreeBranch($parent_id, $name = ''){
			if (empty($name)) $name = Languages::model(false, Application::$_config->DEFAULTADMIN)->getText('Нова папка', 'treeManager');
			$parentInfo = DBrecord::model()->select()->from('tree_table')->where('id = '.$parent_id)->queryAll();
			$childsCnt = DBrecord::model()->count()->from('tree_table')->where('parent_id = '.$parent_id)->queryAll();
			$treePath = $parentInfo['rows'][0]['tree_path'].'.'.$parentInfo['rows'][0]['id'];
			$result = DBrecord::model()->insert('tree_table', array('parent_id' => $parent_id, 'lang' => Application::$_config->DEFAULTADMIN, 'branch_name' => $name, 'branch_order' => ($childsCnt+1)*10, 'tree_type' => $this->treeType, 'tree_path' => $treePath, 'visible' => 1))->exec();
			DBrecord::model()->insert('adm_tree_settings', array('tree_id' => $result['id'], 'form_id' => 0))->exec();
			DBrecord::model()->insert('site_texts', array('tree_id' => $result['id'], 'lang' => Application::$_config->DEFAULTADMIN, 'site_text' => $name, 'group' => 'treeTexts' ))->exec();
			return array('tree_id' => $result['id'], 'tree_path' => $treePath, 'parent_id' => $parent_id);
		}

		public function updateTreeBranch($id, $name){
			DBrecord::model()->update('site_texts', array('site_text' => $name), 'tree_id = '.$id)->exec();
			return DBrecord::model()->update('tree_table', array('branch_name' => $name), 'id = '.$id)->exec();
		}

		public function setLocalizations( $data ){
			$res = DBrecord::model()->select()->from('site_texts')->where('tree_id = '.$data['tree_id'])->queryAll();
			$existingTexts = array();
			if ( $res ) {
				foreach( $res['rows'] as $localizations ) {
					$existingTexts[$localizations['tree_id']][$localizations['lang']] = $localizations['site_text'];
				}
			}

			foreach( $data['localizations'] as $lang => $text ) {
				if ( isset( $existingTexts[$data['tree_id']][$lang] ) ) {
					DBrecord::model()->update('site_texts', array('site_text' => $text), "tree_id = ".$data['tree_id']." AND lang = '".$lang."' AND `group` = 'treeTexts'")->exec();
				} else {
					DBrecord::model()->insert('site_texts', array('tree_id' => $data['tree_id'], 'lang' => $lang, 'site_text' => $text, 'group' => 'treeTexts', 'key' => '', 'alternative_key' => '' ))->exec();
				}
			}
		}

		public function deleteTreeBranch($id){
			if (DBrecord::model()->count()->from('tree_table')->where('parent_id = '.$id)->queryAll() == 0) {
				DBrecord::model()->delete('adm_tree_settings', 'tree_id = '.$id)->exec();
				DBrecord::model()->delete('adm_gallery_desc', 'tree_id = '.$id)->exec();
				return DBrecord::model()->delete('tree_table', 'id = '.$id)->exec();
			} else {
				return array('errors' => array('message' => Languages::model(false, Application::$_config->DEFAULTADMIN)->getText('Грешка при изтриването', 'treeManager', false)));
			}			
		}

		public function setBranchForm($tree_id, $form_id){
			if (DBrecord::model()->count()->from('adm_tree_settings')->where('tree_id = '.$tree_id)->queryAll() == 0)
				$res = DBrecord::model()->insert('adm_tree_settings', array('form_id' => (int)$form_id, 'tree_id' => (int)$tree_id))->exec();
			else	
				$res = DBrecord::model()->update('adm_tree_settings', array('form_id' => (int)$form_id), 'tree_id = '.(int)$tree_id)->exec();
			return $res;
		}

		public function getTreeSettings(){
			$result = DBrecord::model()->select()->from('adm_tree_settings')->queryAll();
			$gallery = DBrecord::model()->select()->from('adm_gallery_desc')->queryAll();
			$tree = DBrecord::model()->select('id, branch_name, visible')->from('tree_table')->queryAll();
			$treeNames = array();
			if ( $tree['rows'] ) {
				foreach($tree['rows'] as $val) {
					$treeNames[$val['id']] = $val;
				}
			}
			$treelangs = DBrecord::model()->select()->from('site_texts')->where("tree_id IS NOT NULL")->queryAll();
			$localizations = array();
			if ( $treelangs['rows'] ) {
				foreach($treelangs['rows'] as $val) {
					if ( $val['lang'] == Application::$_config->DEFAULTADMIN ) {
						$val['default'] = true;
					}
					$localizations[$val['tree_id']][$val['lang']] = $val;
				}
			}

			$res = array();
			if ( $result['rows'] ) {
				foreach($result['rows'] as $val) {
					$val['localization'] = array();
					foreach(Application::$_config->LANGUAGES as $key => $lng ){
						if ( isset( $localizations[ $val['tree_id'] ][ $key ] ) ) {
							$val['localization'][ $key ] = $localizations[ $val['tree_id'] ][ $key ]['site_text'];
						} else if ( $key == Application::$_config->DEFAULTADMIN ) {
							$val['localization'][ $key ] = $treeNames[ $val['tree_id'] ]['branch_name'];
						} else {
							$val['localization'][ $key ] = '';
						}
					}
					$res[$val['tree_id']] = $val;
				}
			}

			if ($gallery) foreach($gallery['rows'] as $val) {
				$res[$val['tree_id']]['gallery'] = $val;
				$res[$val['tree_id']]['visible'] = $val['gallery_active'];
			}
			return $res;
		}

		public function getTreeData($arr = array()){
			$included = (isset($arr['included'])&&$arr['included'])?'.%':'%';
			$treeDataObj = DBrecord::model()->select('tt.id, tt.branch_name, st.site_text, tt.branch_order, tt.add_date, tt.parent_id, tt.tree_path, tt.visible, tt.tree_type, ats.form_id')
			->from('tree_table tt')
			->leftjoin('adm_tree_settings ats', 'ats.tree_id = tt.id')
			->leftjoin('site_texts st', "st.tree_id = tt.id AND st.lang = '".$arr['lang']."'")
			->where("tree_type = '".$this->treeType."'");
			if (isset($arr['startId'])) {
				$treeDataObj->where("AND `tree_path` like (SELECT concat(tree_path, '.', id, '".$included."') FROM tree_table WHERE id = ".$arr['startId'].")");
			}
			$treeDataObj->order('parent_id ASC, branch_order ASC');
			$treeData = $treeDataObj->queryAll();
			foreach($treeData['rows'] as $t) {
				if ( !empty($t['site_text']) ) {
					$t['branch_name'] = $t['site_text'];
				}
				$this->treeData[$t['id']] = $t;
			}
			return $treeData;
		}

		public function buildTreeArray($tId, $formId = null) {
			$treeBranch = array();
			foreach($this->treeData as $key => $val){
				if ($val['parent_id'] != $tId) continue;
				if (empty($val['form_id'])) $val['form_id'] = $formId;
				$key = count( $treeBranch );
				$treeBranch[ $key ] = $val;
				unset($this->treeData[$val['id']]);
				$childs = $this->buildTreeArray($val['id'], $val['form_id']);
				if (!empty($childs)) {
					$treeBranch[$key]['childs'] = $childs;
				}
			}
			return $treeBranch;
		}

		public function generateTreeHtml($dataArray, $arr = array()) {
			$this->level++;
			if (!isset($html)) $html = '';
			$html .= '<ul '.(isset($arr['menuCss'])?'class="'.$arr['menuCss'].'"':'').'>';

			foreach ($dataArray as $key => $val){
				$css = 'treeItemsLVL'.$this->level;
				$cssA = '';
				if ($arr['currentId'] == $key) {
					$css .= ' treeCurrentBranch';
					$cssA .= ' currentA';
				}
				if (in_array($key, $this->currentPath)) $css .= ' treeCurrentPath';
				$html .= '<li class="'.$css.'">';
				$html .= '<a href="'.$arr['curl'].'/treeid/'.$key.'" class="'.$cssA.'">'.$val['branch_name'].'</a>';
				if (isset($arr['separatorCss'])) $html .= '<div class="'.$arr['separatorCss'].'"></div>';
				if (isset($val['childs'])) {
					if (isset($arr['expandAll'])||$val['id'] == $arr['currentId']||in_array($key, $this->currentPath))
						$html .= $this->generateTreeHtml($val['childs'], $arr);
				}	
				$html .= '</li>'."\r\n";
			}
			$html .= '</ul>'."\r\n";
			$this->level--;
			return $html;
		}

		public function printTree($arr = array()){
			if (!isset($arr['startId'])) $arr['startId'] = 1;
			if (!isset($arr['currentId'])) $arr['currentId'] = $arr['startId'];
			if (!isset($arr['lang'])) $arr['lang'] = Application::$_config->DEFAULTLANGUAGE;

			$current = DBrecord::model()->select('`tree_path`')->from('tree_table tt')->where("id = '".$arr['currentId']."'")->queryAll();
			if (isset($current['rows'][0]['tree_path'])) $this->currentPath = explode('.', $current['rows'][0]['tree_path']);

			$this->getTreeData(array('startId' => $arr['startId'], 'lang' => $arr['lang'] ));
			$treeArray = $this->buildTreeArray($arr['startId']);
			$this->html = $this->generateTreeHtml($treeArray, $arr);
			return $this->html;
		}
	}
?>
