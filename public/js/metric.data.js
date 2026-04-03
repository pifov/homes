class Metricdata {
	constructor(options) {
		let _self = this;
		this.ajaxUrlBase = options.rootUrl;
		this.options = options?options:{};
	}
	
	addValuesToDB(callback){
		var _self = this;
		var postObj = {
			metric_id: this.metricId,
			timestamp: $("#time_stamp").val(),
			metric_amount: $("#metric_amount").val(),
			metric_price: $("#metric_price").val(),
			metric_desc: $("#metric_data_desc").val()
		}
		$.post(jsVars.rootUrl+'api/addmeasurements', postObj, function(result){
			_self.hideAddValuesDialogue();
			if (typeof callback == 'function') {
				callback(result);
			}
		}, 'json');
	}
	
	getMetricKey(metricId, callback){
		var _self = this;
		var postObj = {
			metric_id: metricId,
		}
		$.post(jsVars.rootUrl+'api/getmetrickey', postObj, function(result){
			debugger;
			if ( result.result = 'ok' ){
				// callback(result)
			}
		}, 'json');
	}
	
	getLastUnitPrice(metric_id, callback){
		$.get(jsVars.rootUrl+'api/getlastprice/metricid/'+metric_id, function(jsonResult){
			callback(jsonResult.price);
		}, 'json');
	}
}