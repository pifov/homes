<?php 
	class Metricsrelations {
        private $relation_data;
        private $metric_data_obj;

        function __construct($metric_data_obj) {
			$this->metric_data_obj = $metric_data_obj;
		}

        public function setRelationData($relation_data){
            $this->relation_data = $relation_data;
        }

        public function month_sum($metric_id) {
            $startDate = new DateTime('first day of this month');
            $endDate   = new DateTime('last day of this month');

            return $this->metric_data_obj->getSumaForPeriod($metric_id, $startDate->format('Y-m-d'), $endDate->format('Y-m-d 23:59:59'));
        }

        public function month_days_left() {
            $today = new DateTime('today');
            $endOfMonth = new DateTime('last day of this month');

            $daysLeft = $today->diff($endOfMonth)->days+1;

            return $daysLeft;
        }

        public function generateData(){
            $output = [];
            $buffer = [];
            if ($this->relation_data) {
                foreach ($this->relation_data as $rel){
                    if ($rel['chained'] == 0) {
                        $func_a = $rel['func_a'];
                        if (method_exists($this, $func_a)) {
                            $res_a = $this->$func_a($rel['metric_a']);
                        }
                    } else {
                        $res_a =  $buffer[0];
                    }
                   
                    $func_b = $rel['func_b'];
                    if (method_exists($this, $func_b)) {
                        $res_b = $this->$func_b($rel['metric_b']);
                    }
                    switch($rel['relation_type']) {
                        case "devide":
                            if ($res_b < 1) {
                                $res_b = 1;
                            }
                            $result_value = round( $res_a / $res_b, 2);
                        break;
                        case "substraction":
                            $result_value = $res_a - $res_b;
                    }
                    $output[] = [
                        "name" => $rel['relation_desc'],
                        "value" => $result_value
                    ];
                    $buffer[] = $result_value;
                }
            }

            return $output;
        }
    }
?>