<?php
    class ClassAutoloader {
		public $version = '1.0.000';
		
		private $loadpath;
		
        public function __construct() {
			$this->loadpath = realpath(dirname(__FILE__));
            spl_autoload_register(array($this, 'loader'));
        }
		
		private function preparePath( $className ) {
			$pathArr = explode('\\', $className );
			if ( count( $pathArr ) == 1 ) {
				$resultPath = $pathArr;
			} else {
				$resultPath = array();
				foreach( $pathArr as $key => $name ) {
					if ( $key == count( $pathArr ) - 1 ) {
						$resultPath[] = $name;
					} else {
						$resultPath[] = strtolower( $name );
					}
				}
			}
			return implode('/', $resultPath ).'.php';
		}

        private function loader($className) {
			$class = $this->preparePath( $className );
			include $class;
        }
    }
?>