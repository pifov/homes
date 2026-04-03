class Metricdata {
	constructor(options) {
		let _self = this;
		this.ajaxUrlBase = options.rootUrl;
		this.options = options?options:{};
	}
	
	addValuesToDB(metricId, form_data, callback){
		var _self = this;
		var postObj = {
			row_id: form_data.rowid,
			metric_id: metricId,
			timestamp: form_data.time_stamp,
			metric_amount: form_data.metric_amount,
			metric_price: form_data.metric_price,
			metric_desc: form_data.metric_data_desc
		}
		$.post(jsVars.rootUrl+'api/savemeasurements', postObj, function(result){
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
			if ( result.result = 'ok' ){
				callback(result)
				}
		}, 'json');
	}
	
	getLastUnitPrice(metric_id, callback){
		$.get(jsVars.rootUrl+'api/getlastprice/metricid/'+metric_id, function(jsonResult){
			callback(jsonResult.price);
		}, 'json');
	}
}