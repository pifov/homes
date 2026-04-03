<?php

namespace storage\fields;

class DateTime extends Field {

	private $stamp = null;
	protected $colName = 'value5';

	public function setValue( $value ){
		parent::setValue( $value );
		$this->stamp = strtotime( $value );
	}
}
?>