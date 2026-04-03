class MetricPreferences {
	constructor(options) {
		let _self = this;
		this.metricObj = null;
		this.formEl = null;
		this.innerContents = null;
		this.componentsBuilderObj = null;
	}
	
	setComponentsBuilder(cmpBuilderObj){
		this.componentsBuilderObj = cmpBuilderObj;
	}
	
	setInvocationEvent(selector){
		let _self = this;
		$(selector).click(function(e){
			e.stopPropagation();
			_self.showForm($(this).data('metricid'));
		});
	}
	
	defineEvents(){
		let _self = this;
		this.formEl.click(function(e){
			e.stopPropagation();
		});
		_self.formEl.find(".form-close, .form-cancel-button").click(function(){
			_self.closeForm();
		});
	}
	
	closeForm(){
		$(".popup-overlay").hide();
		this.formEl.remove();
	}
	
	setMetricObject( metricObj ){
		this.metricObj = metricObj;
		return this;
	}
	
	showOverlay(){
		$(".popup-overlay").show();
	}
	
	fixLayout(){
		let maxWidth = 0;
		this.innerContents.find('> div').each(function(){
			if ($(this).find(' > label').length) {
				if (maxWidth < $(this).find('label').outerWidth()) {
					maxWidth = $(this).find('label').outerWidth();
				}
			}
		});
		this.innerContents.find("label").width(maxWidth + 20);
		maxWidth = 0;
		this.innerContents.find('> div').each(function(){
			if ($(this).find(' > input,  > select').length) {
				if (maxWidth < $(this).find('input, select').outerWidth()) {
					maxWidth = $(this).find('input, select').outerWidth();
				}
			}
		});
		this.innerContents.find("input, select").width(maxWidth);
		
	}
	
	metricUnits(){
		let metric_units_obj = {};
		for(let i = 0; i < jsVars.metricUnits.length; i++ ) {
			metric_units_obj[jsVars.metricUnits[i].id] = `${jsVars.metricUnits[i].unit} (${jsVars.metricUnits[i].unit_short})` ;
		}
		return metric_units_obj;
	}
	
	formBuilder(){
		let _self = this;
		let formWraperEl = $("<div>").addClass('metric-preferences-wraper');
		let formWraperTitleEl = $("<div>").addClass('metric-preferences-wraper-title').text(this.metricObj.metric_data.metric_desc.get());
		let xButton = $("<i>").addClass("fa fa-times form-close").attr("aria-hidden", true);
		let innerContents = $("<div>").addClass('metric-preferences-inner-contents');
		let buttonsWrapper = $("<div>").addClass('metric-preferences-buttons');
		let saveBtn = $("<button>").addClass('form-save-button').text('Запис');
		let cancelBtn = $("<button>").addClass('form-cancel-button').text('Отказ');
		let comp = this.componentsBuilderObj.buildInput( this.metricObj.metric_data.metric_desc, 'Наименование').get();
		innerContents.append(comp);
		comp = this.componentsBuilderObj.buildSelect(this.metricObj.metric_data.metric_feeder, {'manual': 'Ръчно', 'automatic': 'Автоматично'}, 'Източник на данни').get();
		innerContents.append(comp);
		comp = this.componentsBuilderObj.buildInput(this.metricObj.metric_data.metric_multiplier, 'Умножение').get();
		innerContents.append(comp);
		comp = this.componentsBuilderObj.buildSelect(this.metricObj.metric_data.metric_percision, {'1': '1', '2': '2', '3': '3', '4': '4'}, 'Точност').get();
		innerContents.append(comp);
		comp = this.componentsBuilderObj.buildInput(this.metricObj.metric_data.metric_post_period, 'Получаване на данни (s)').get();
		innerContents.append(comp);
		comp = this.componentsBuilderObj.buildSelect(this.metricObj.metric_data.metric_unit_id, this.metricUnits(), 'Мерна единица').get();
		innerContents.append(comp);
		
		buttonsWrapper.append(cancelBtn);
		buttonsWrapper.append(saveBtn);
		
		formWraperEl.click(function(){
			console.log(_self.metricObj);
		});
		
		saveBtn.click(function(){
			_self.metricObj.save();
		});
		
		
		formWraperEl.append(xButton);
		formWraperEl.append(formWraperTitleEl);
		formWraperEl.append(innerContents);
		this.innerContents = innerContents;
		formWraperEl.append(buttonsWrapper);
		return formWraperEl;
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
	
	showForm(metric_id){
		let _self = this;
		this.showOverlay();
		this.formdata = new Metric(metric_id)
			.setLoadedEvent(function(metric_data){
				console.log(metric_data);
				_self.setMetricObject(metric_data);
				_self.formEl = _self.formBuilder();
				$("body").append(_self.formEl);	
				_self.fixLayout();
				_self.defineEvents();
			})
			.get();
		/*
		this.loadData('api/getmetrics', {metricid: metric_id}, function(metric_data){
			
		});
		*/
	}
}