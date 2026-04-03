<?php 
	class FieldDateTime {
		public $value = false;
		public $field_id;
		public $form_id;
		public $key;
		public $type;
	
		function __construct($data){
			$this->field_id = $data['field_id'];
			$this->form_id = $data['form_id'];
			$this->type = $data['field_type_id'];
			$this->key = empty($data['field_key'])?'form'.$this->form_id.'_field'.$this->field_id:$data['field_key'];
			$this->value = $data['value'];
		}
		
		public function printValue($lang){
			echo $this->value[$lang];
		}
	}
?>