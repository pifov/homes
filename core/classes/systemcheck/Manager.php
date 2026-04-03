<?php
	namespace systemcheck;

	class Manager {
		
		private $checkObjects = array();

		private $global;
		private $availableCheckers = array('ConfigFile', 'Database', 'DefaultData');
		
		function __construct(){
			$this->addCheckers();
		}
		
		private function addCheckers(){
			foreach( $this->availableCheckers as $checkerName ) {
				$className = 'systemcheck\\'.$checkerName;
				$this->$checkerName = new $className();
			}
		}
		
		public function check(){
			$result = true;
			foreach($this->availableCheckers as $checkerName ){
				if ( !$result && $checkerName == 'DefaultData' ) {
					continue;
				}
				$checkResult = $this->$checkerName->check();
				if ( !$checkResult ){
					$this->messages[ $checkerName ] = $this->$checkerName->getMessages();
					$result = false;
				} else {
					$this->messages[ $checkerName ] = array();
				}
			}
			return $result;
		}
		
		public function getMessages( $checkerName ){
			if ( isset( $this->messages[ $checkerName ] ) ) {
				$messages = $this->messages[ $checkerName ];
			} else {
				$messages = false;
			}

			return $messages;
		}
		
		public function resetDataBase( $step ){
			return $this->Database->resetDataBase( $step );
		}
		
		public function fixDatabase(){
			return $this->Database->fixDB();
		}
		
		public function fixDefaultData(){
			return $this->DefaultData->doFix();
		}
	}
?>
