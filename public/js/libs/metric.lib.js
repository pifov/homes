class Metric {
	constructor(metric_id) {
		let _self = this;
		this.metric_id = metric_id;
		this.metric_data = {};
		this.loaded_function = null;
	}
	
	setLoadedEvent(callback){
		this.loaded_function = callback;
		return this;
	}
	
	prepareGetParams(parameters){
		let params_array = [];
		for(let key in parameters){
			params_array.push(key+'/'+parameters[key]);
		}
		return params_array.join('/');
	}
	
	loadData(endpoint, parameters, callback){
		let param_str = this.prepareGetParams(parameters);
		$.get(jsVars.rootUrl+endpoint+'/'+param_str, function(resultJson){
			callback(resultJson);
		}, 'json');
	}
	
	getDirtyData(){
		let dataJson = {};
		for(let key in this.metric_data){
			if (this.metric_data[key].isDirty()) {
				this.hasDirtyData = true;
				dataJson[key] = this.metric_data[key].get();
			}
		}
		return dataJson;
	}
	
	save(){
		let postData = this.getDirtyData();
		if (!this.hasDirtyData) {
			return;
		}
		$.post(`${jsVars.rootUrl}api/savemetric/metricid/${this.metric_id}`, postData, function(resultJson){
			
		}, 'json');
	}
	
	get(){
		let _self = this;
		this.loadData('api/getmetrics', {metricid: this.metric_id}, function(metric_data){
			for(let key in metric_data) {
				_self.metric_data[key] = new Field(metric_data[key]);
			}
			_self.loaded_function(_self);
		});
	}
	
	
}