<?php 
	class TreeManager {
		public $version = '1.0.000';
		private $treeType = array();
		private $treeData = array();
		private $cnt = 0;
		private $treeStructureArray = array();
		private $treeChidls = array();

		function __construct($treeType = 'main_tree'){
			$this->treeType = 'main_tree';
		}
		
		public static function model(){
			return new TreeManager;
		}
		
		function secureInt($val) {
			return (int)$val;
		}
		
		public function getTreeData(){
			$treeData = DBrecord::model()->select()->from('tree_table tt')->where("tree_type = '".$this->treeType."'")->order('parent_id ASC, branch_order ASC')->queryAll();
			foreach($treeData['rows'] as $t) {
				$this->treeData[$t['id']] = $t;
				$this->treeChidls[$t['parent_id']][] = $t;
			}
			d($this->treeChidls);
			die();
		}
		
		public function buildTreeArray($tId = 0) {
			$this->cnt++;
			if ($this->cnt > 1) return;
			$this->getTreeData();
			foreach($this->treeData as $key => $val){
				$this->treeStructureArray[] = $val;
				unset($this->treeData[$key]);
				$this->treeStructureArray['chids'] = $this->buildTreeArray($val['parent_id']);
			}
			
			
			
			
/*			
foreach($this->treeData as $key) {
				$this->treeStructureArray
			}
			 [1] => Array
                (
                    [id] => 3
                    [branch_name] => Ð“Ð°Ð»ÐµÑ€Ð¸Ñ
                    [branch_order] => 10
                    [add_date] => 2011-09-18 00:00:00
                    [parent_id] => 1
                    [tree_path] => 0.1
                    [visible] => 0
                    [tree_type] => main_tree
                )
			
			//while(!empty($this->treeData)) {
//				$this->treeArray = 
			//}
			*/
		}
		
		public function printTree() {
			$this->buildTreeArray();
			
			return $this->treeStructureArray;
		}
	}
?>
