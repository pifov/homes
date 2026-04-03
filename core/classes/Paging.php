<?php 
	class Paging {
		public $version = '1.0.000';
		
		public static function model(){
			return new Paging;
		}
		
		function secureInt($val) {
			return (int)$val;
		}
		
		function render($pages, $cfg, $current = 1, $limit = 10) {
			$pagingConfig = array(
				'format' => '', 
				'pause' => '<span>...</span>', 
				'btn_prev' => '&laquo;', 
				'btn_next' => '&raquo;',
				'current' => '<p class="%s">%d</p>');
			if (!is_array($cfg)) {
				$pagingConfig['format'] = $cfg;
			} else {
				$pagingConfig['pause'] = isset($cfg['pause'])?$cfg['pause']:$pagingConfig['pause'];
				$pagingConfig['btn_prev'] = isset($cfg['btn_prev'])?$cfg['btn_prev']:$pagingConfig['btn_prev'];
				$pagingConfig['btn_next'] = isset($cfg['btn_next'])?$cfg['btn_next']:$pagingConfig['btn_next'];
				$pagingConfig['current'] = isset($cfg['current'])?$cfg['current']:$pagingConfig['current'];
				$pagingConfig['format'] = isset($cfg['format'])?$cfg['format']:$pagingConfig['format'];
			}
			$result = '';
			if ($pages == 1) {
				return $result;
			}
			$current = (($this->secureInt($current)) ? $this->secureInt($current) : 1);
			$range_lower = 1;
			$range_higher = $pages;
			if ($pages > $limit) {
				$range_lower = ($current - floor($limit/2));
				$range_higher = ($current + floor($limit/2));
				if (($range_lower >= 1) && ($range_higher <= $pages))  {
					$range = range($range_lower, $range_higher);
					if ($range_lower > 1) { array_unshift($range, '...'); }
					if ($range_higher < $pages) { array_push($range, '...'); }
				} elseif ($range_lower == 0) {
					$range = range(1, $range_higher + 1);
					array_push($range, '...');
				} elseif ($range_higher == ($pages+1)) {
					$range = range($range_lower-1, $pages);
					array_unshift($range, '...');
				} elseif ($range_lower < 0) {
					$range = range(1, $range_higher + (1 - $range_lower));
					array_push($range, '...');
				} elseif ($range_higher > $pages) {
					$range = range(($range_lower - ($range_higher - $pages)), $pages);
					array_unshift($range, '...');
				}
			} else {
				$range = range($range_lower, $range_higher);
			}
			if ($current > 1) { array_unshift($range, '<'); }
			if ($current < $pages) { array_push($range, '>'); }
			foreach($range as $i) {
				if ($i == '<') {
					$result .= sprintf($pagingConfig['format'], ($current-1), 'prevPage', $pagingConfig['btn_prev']);
				} elseif ($i == '>') {
					$result .= sprintf($pagingConfig['format'], ($current+1), 'nextPage', $pagingConfig['btn_next']);
				} elseif ($i == '...') {
					$result .= $pagingConfig['pause'];
				} else {
					if ($i == $current) {
						$result .= sprintf($pagingConfig['current'], 'currentPage', $i);
					} else {
						$result .= sprintf($pagingConfig['format'], $i,'linkPage', $i);
					}
				}
			}
			return $result;
		}
	}
?>
