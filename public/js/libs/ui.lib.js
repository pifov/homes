class UI {
	constructor(options) {
		let _self = this;
		this.options = options?options:{};
		this.setEvents();
	}
	
	setMetricDataObj(metricDataObj){
		this.data = metricDataObj;
	}

    loadLists(){
        
    }
	
	setEvents(){
		let _self = this;
		$(this.options.selectors.actionMenuInvoker.join(',')).mouseover(function(){
			_self.buildFunctionMenu($(this));
		});
		
		if (this.options.selectors.addValuesSelectors) {
			$(this.options.selectors.addValuesSelectors.join(",")).click(function(e){
				e.stopPropagation();
				_self.showAddValuesDialogue($(this));
			});
		}
		
		$(".metricsPopup i").click(function(){
			_self.hideAddValuesDialogue();
		});
		
		$(".get_metric_key").click(function(){
			_self.data.getMetricKey($(this).data("metricid"), function(result){
				var dialogue = $.showDialogue("apiKey<br />" + result.api_key, {
					title: "Ключ на измерването",
					modality: true
				});
			});
		});
		if ( $("#time_stamp").length ) {
			var old_metric_len = $("#time_stamp").val().length;
			$("#time_stamp").keyup(function(){
				var cvalue = $(this).val();
				console.log(cvalue.length +' - '+ old_metric_len)
				console.log(( cvalue.length == 2 || cvalue.length == 5 ) && old_metric_len < cvalue.length)
				if ( ( cvalue.length == 13 || cvalue.length == 16 ) && old_metric_len < cvalue.length ) {
					cvalue += ':';
					$(this).val(cvalue);
				}
				old_metric_len = cvalue.length;
			});
		}
	}
	
	showLocationsList(){
		$(".locations-list").toggleClass("shown");
		$("#show-locations-list").toggleClass("hidden");
	}
	
	hideLocationsList(){
		$(".locations-list").removeClass("shown");
		$("#show-locations-list").removeClass("hidden");
	}
	
	removeActionsMenu(){
		if (this.menuWrapper) {
			this.menuWrapper.remove();
		}
	}
	
	buildAddMeasurementsForm(buttonLabel, measure_data, callback){
		let _self = this;
		$("body").append($("<div>").addClass("popup-overlay"));
		let wrapperEl = $("<div>").addClass("metricsPopup");
		let xEl = $("<i>").addClass("fa fa-times form-close corrected").attr("aria-hidden", true);
		xEl.click(function(){
			_self.hideAddValuesDialogue();
		});
		wrapperEl.append(xEl);
		let rowIdEl = $("<input>").attr("type", "hidden").attr("rowid", "time_stamp").val(typeof measure_data.id != 'undefined'?measure_data.id:'');
		wrapperEl.append(rowIdEl);
		let stampInputEl = $("<input>").attr("type", "text").attr("id", "time_stamp").val(measure_data.metric_stamp);
		wrapperEl.append(stampInputEl);
		let amountInputEl = $("<input>").attr("type", "text").attr("id", "metric_amount").val(measure_data.metric_value)
		wrapperEl.append(amountInputEl);
		let priceInputEl = $("<input>").attr("type", "number").attr("id", "metric_price").val(measure_data.price_per_unit)
		wrapperEl.append(priceInputEl);
		let descInputEl = $("<input>").attr("type", "text").attr("id", "metric_data_desc").attr("placeholder", "Описание").val(measure_data.description)
		wrapperEl.append(descInputEl);
        let typeInputEl = $("<input>").attr("type", "text").attr("id", "metric_entry_group_id").attr("placeholder", "Тип").val('');
		wrapperEl.append(typeInputEl);
		let addEl = $("<button>").attr("type", "button").attr("id", "add_values").text(buttonLabel);
		addEl.click(function(){
			callback({
				"rowid": rowIdEl.val(),
				"time_stamp": stampInputEl.val(),
				"metric_amount": amountInputEl.val(),
				"metric_price": priceInputEl.val(),
				"metric_data_desc": descInputEl.val()
			})
		});
		wrapperEl.append(addEl);
		$("body").append(wrapperEl);
	}

	showAddValuesDialogue(htmlEl){
		let _self = this;
		this.metricId = htmlEl.data('metricid')
		//this.removeActionsMenu();
		this.data.getLastUnitPrice(this.metricId, function(price){
			_self.buildAddMeasurementsForm("Добави", {"metric_stamp": jsVars.currentDateTime, "metric_value": 1, "price_per_unit": price, "description": ""}, function(form_data){
				_self.data.addValuesToDB(_self.metricId, form_data, function(result){
					_self.options.afterAddToDB(result);
					_self.hideAddValuesDialogue();
				});
			});
		});
	}
	
	hideAddValuesDialogue(){
		$(".popup-overlay, .metricsPopup").remove();
	}
	
	buildFunctionMenu(invokerEl){
		var _self = this;
		this.removeActionsMenu();
		let desc = invokerEl.data("desc");
		let feeder_type = invokerEl.data("feeder");
		let home_id = invokerEl.data("home");
		let metric_id = invokerEl.data("metric");
		let elParams = [
			{
				"title": "Добавяне на " + desc + ((feeder_type == 'automatic')?'- Автоматично':''),
				"iconClass": "fa fa-plus-circle fa-3",
				"aClass": "add_metric_values",
				"disabledClass": "disabled",
				"callFunction": function(e){
					if ( feeder_type != 'automatic' ) {
						_self.showAddValuesDialogue($(this));
					} else {
						e.stopPropagation();
					}
				}
			},
			{
				"title": "Графика за " + desc,
				"iconClass": "fa fa-bar-chart fa-3",
				"href": jsVars.rootUrl+"home-"+home_id+"/chart-"+metric_id+".html"
			},
			{
				"title": "Списък на " + desc,
				"iconClass": "fa fa-list fa-3",
				"href": jsVars.rootUrl+"home-"+home_id+"/list-"+metric_id+".html"
			},
			{
				"title": "Api key за " + desc,
				"iconClass": "fa fa-key fa-3",
				"aClass": "get_metric_key",
				"callFunction": function(){
					_self.data.getMetricKey($(this).data("metricid"), function(result){
						var dialogue = $.showDialogue("apiKey<br />" + result.api_key, {
							title: "Ключ на измерването",
							modality: true
						});
					});
				}
			},
			{
				"title": "Параметри за " + desc,
				"iconClass": "fa fa-cog fa-3",
				"aClass": "show_options_popup"
			}
		];
		
		let menuWrapper = $("<div>").addClass("actions-popup");
		for(let i = 0; i < elParams.length; i++ ){
			let iEl = $("<i>").addClass(elParams[i].iconClass);
			let aEl = $("<a>").data("metricid", metric_id);
			if (elParams[i].aClass) {
				aEl.addClass(elParams[i].aClass);
			}
			if (feeder_type == 'automatic' && elParams[i].disabledClass) {
				aEl.addClass(elParams[i].disabledClass);
			}
			if (elParams[i].href) {
				aEl.attr("href", elParams[i].href);
			} else {
				aEl.attr("href", "javascript:;");
			}
			if (typeof elParams[i].callFunction == 'function') {
				aEl.click(elParams[i].callFunction);
			}

			aEl.append(iEl);
			menuWrapper.append(aEl);
		}
		this.menuWrapper = menuWrapper;
		$("body").append(menuWrapper);
		let invokerPos = invokerEl.position();
		this.menuWrapper.css({
			"left": invokerPos.left + invokerEl.outerWidth(),
			"top": invokerPos.top 
		});
	}
}