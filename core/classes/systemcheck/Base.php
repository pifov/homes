<?php 
	namespace systemcheck;

	abstract class Base {
		abstract protected function check();
		abstract protected function getMessages();
	}
?>