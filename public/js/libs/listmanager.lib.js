class ListManager {
	constructor(metric_id){
		this.slice = 0;
		this.metricId = metric_id;
		this.current_row_id = 0;
		this.grouped = '';
		this.renderCols = [
			{
				"title": "Дата",
				"field_key": "metric_stamp",
				"class": "small centred"
			},
			{
				"title": "Количество",
				"field_key": "metric_value",
				"class": "small centred",
				calcValue: function(row, metric_info){
					let value = parseFloat(row.metric_value) * row.metric_multiplier;
					return value.toFixed(parseInt(metric_info.metric_percision))
				},
				"add_col": [
					"metric_unit_short"
				]
			},
			/*
			{
				"title": "",
				"field_key": "metric_multiplier",
				"class": "small centred",
				"add_col": [
					"metric_unit_short"
				]
			},
			*/
			{
				"title": "Ед. Цена",
				"field_key": "price_per_unit",
				"class": "small centred",
				"unit": function(m_stamp){
					let stamp_parts = m_stamp.split("-");
					let year = parseInt(stamp_parts[0]);
					return (year < 2026)?"лв.":"€";
				},
				"round_digits": 2,
				calcValue: function(row){
					return parseFloat(row.price_per_unit);
				},
				"hide_when_grouped": true
			},
			{
				"title": "Цена Общо",
				"field_key": "total_price",
				"class": "small centred",
				calcValue: function(row){
					return (row.grouped)?parseFloat(row.price_per_unit) * row.metric_multiplier:(parseFloat(row.price_per_unit) * row.metric_multiplier) * row.metric_value;
				},
				"unit": function(m_stamp){
					let stamp_parts = m_stamp.split("-");
					let year = parseInt(stamp_parts[0]);
					return (year < 2026)?"лв.":"€";
				},
				"round_digits": 2
			},
			{
				"title": "Описание",
				"field_key": "description",
				"hide_when_grouped": true
			}
		]
		this.setEvents();
	}
	
	setUIManager(uiObj){
		this.ui = uiObj;
	}
	
	setSlice(slice){
		this.slice = slice;
	}
	
	setGrouping(grouped){
		this.grouped = grouped;
	}
	
	setEvents(){
		let _self = this;
		$("body").click(function(){
			$("#table_body").find(".selected").removeClass("selected");
			_self.massDeleteButtonVisibility(false);
			_self.showSelectionSum(false);
			_self.calculateSelectionSummary($("#table_body").find(".selected"));
		});
		$(".mass-delete-rows-btn").click(function(e){
			e.stopPropagation();
			_self.removeMeasurements();
		});
		
		$("#grouping_select").change(function(e){
			document.location.href=jsVars.currentUrl + (($(this).val() != '')?'?grouping='+$(this).val():'');
		});
	}
	
	removeEditBtn(){
		$("#metric_edit_btn").remove();
	}
	
	addEditBtn(el){
		let _self = this;
		let btnEl = $("<i>").addClass("fa fa-pencil fa-3 metric-edit-btn").attr("id", "metric_edit_btn");
		btnEl.click(function(){
			let trEl = $(this).closest("tr");
			_self.showEditForm(trEl);
		});
		el.append(btnEl);
	}
	
	loadRowById(){
		$.post(jsVars.rootUrl + 'api/removemeasurements', {"rowids": rowIds}, function(resultData){
			callback(resultData)
		}, 'json');
	}
	
	showEditForm(rowEl){
		let _self = this;
		let trEl = rowEl;
		let row_id = rowEl.data("rowid");
		this.current_row_id = row_id;
		this.loadData(function(row_data){
			let row = row_data.metric_data[0]
			_self.ui.buildAddMeasurementsForm('Запис', row, function(form_data){
				_self.ui.data.addValuesToDB(_self.metricId, form_data, function(result){
					_self.updateRowData(trEl, result);
					_self.ui.hideAddValuesDialogue();
				});
			});
		}, row_id);
	}
	
	buildTr(data){
		let _self = this;
		let trEl = $("<tr>").data("rowid", data.id);
		trEl.click(function(e){
			_self.manageSelection($(this), e, _self.calculateSelectionSummary);
			e.stopPropagation();
		});
		return trEl;
	}
	
	buildTd(data, col_prefs, metric_info){
		let _self = this;
		let dataVal = 0;
		let tdEl = $("<td>")
			.addClass(col_prefs.field_key);

		dataVal = ( typeof col_prefs.calcValue == 'function' )?col_prefs.calcValue(data, metric_info):data[col_prefs.field_key];
		if (col_prefs.add_col) {
			for(let i = 0; i < col_prefs.add_col.length; i++) {
				dataVal += ' ' + metric_info[col_prefs.add_col[i]];
			}
		}
		if (col_prefs.round_digits) {
			dataVal = dataVal.toFixed(col_prefs.round_digits);
		}
		tdEl.data("value", dataVal);
		if ( col_prefs.unit ) {
			dataVal += ' '+col_prefs.unit(data.metric_stamp);
		}
		tdEl.text(dataVal);
		return tdEl;
	}
	
	manageSelection(clickedEl, e, callback){
		if ($("#table_body").find(".selected").length === 0 || !e.shiftKey || e.ctrlKey) {
			let hasSelection = (clickedEl.hasClass("selected") && $("#table_body").find(".selected").length == 1) || (e.ctrlKey && clickedEl.hasClass("selected"));
			if (!e.ctrlKey) {
				$("#table_body").find(".selected").removeClass("selected");
			} else {
				clickedEl.removeClass("selected");
			}
			if (!hasSelection) {
				clickedEl.addClass("selected");
			}
		} else {
			let firstSelectedEl = $("#table_body").find(".selected").first();
			let curretnEl = clickedEl;
			if (firstSelectedEl.index() < curretnEl.index()) {
				var firstEl = firstSelectedEl;
				var secondEl = curretnEl;
			} else {
				var firstEl = curretnEl;
				var secondEl = $("#table_body").find(".selected").last();
			}
			$("#table_body").find(".selected").removeClass("selected");
			firstEl.addClass("selected");
			secondEl.addClass("selected");
			if ( e.shiftKey ) {
				$( firstEl ).nextUntil( secondEl ).addClass("selected");
			}
		}
		this.selectedRows = $("#table_body").find(".selected");
		if ( typeof callback == 'function') {
			callback(this.selectedRows);
		}
		this.massDeleteButtonVisibility(this.selectedRows.length > 1);
		this.showSelectionSum(this.selectedRows.length > 1);
	}
	
	massDeleteButtonVisibility(state){
		if (state){
			$(".mass-delete-rows-btn").removeClass('hidden');
		} else {
			$(".mass-delete-rows-btn").addClass('hidden');
		}
	}
	
	showSelectionSum(state){
		if (state){
			$(".summary-values-panel").removeClass('hidden');
		} else {
			$(".summary-values-panel").addClass('hidden');
		}
	}
	
	calculateSelectionSummary(selectedRows){
		let sumAmount = 0;
		//let sumAmountMultiplied = 0;
		let dates = {};
		let sumPrice = 0;
		selectedRows.each(function(){
			let metricVal = parseFloat($(this).find('td.metric_value').data('value'));
			let row_date = $(this).find('td.metric_stamp').data('value').split(" ")[0];
			let priceVal = parseFloat($(this).find('td.total_price').data('value'));
			if (!dates.hasOwnProperty(row_date)) {
				dates[$(this).find('td.metric_stamp').data('value').split(" ")[0]] = 0;
			}
			dates[$(this).find('td.metric_stamp').data('value').split(" ")[0]] += priceVal;
			//let metricValMultiplied = parseFloat($(this).find('td.metric_multiplier').data('value'));
			sumAmount += metricVal;
			//sumAmountMultiplied += metricValMultiplied;
			sumPrice += priceVal;
		});
		let dates_array = Object.keys(dates);
		let daily_avg = (sumPrice / dates_array.length);
		$(".summary-values-panel").empty();
		let sTable = $("<table>");
		let sTr = $("<tr>");
		sTr.append($("<td>").text('Редове: '+ selectedRows.length));
		sTr.append($("<td>").text('Количество: '+ sumAmount.toFixed(3)));
		sTr.append($("<td>").text('Цена: '+ sumPrice.toFixed(2)));
		sTr.append($("<td>").text('Средно дневно: '+ daily_avg.toFixed(2)));
		sTable.append(sTr);
		$(".summary-values-panel").append(sTable);
	}
	
	deleteRow(invokerEl, e){
		e.stopPropagation();
		this.selectedRows = invokerEl.closest('tr');
		this.removeMeasurements();
	}
	
	removeMeasurements(){
		let _self = this;
		let rowIds = [];
		this.selectedRows.each(function(){
			rowIds.push(parseInt($(this).data("rowid")));
		});
		
		let message = "Потвърдете изтриването";
		if (rowIds.length > 1) {
			message += " " + rowIds.length + " реда";
		}
		message += ".";
		
		$.showDialogue(message, {
			title: "Изтриване",
			modality: true,
			buttons: 'question',
			localization: {
				"ok": "Да",
				"cancel": "Не"
			},
			afterClose: function(closeButton){
				if ( closeButton == 'ok' ) {
					_self.execRowDeletion(rowIds, function(resultData){
						if ( resultData.res && resultData.res == 'OK' ) {
							_self.selectedRows.remove();
							_self.selectedRows = [];
						}
					});
				}
			}
		});
	}
	
	execRowDeletion(rowIds, callback){
		$.post(jsVars.rootUrl + 'api/removemeasurements', {"rowids": rowIds}, function(resultData){
			callback(resultData)
		}, 'json');
	}
	
	buildActionsTd(rowid){
		let _self = this;
		let tdEl = $("<td>").addClass("action-cell");
		let btnEl = $("<a>").addClass("action-button").data("rowid", rowid);
		btnEl.attr("href", "javascript:;").click(function(e){
			_self.deleteRow($(this), e);
		});
		let iconEl = $("<i>").addClass("fa fa-trash-o").attr("aria-hidden", "true");
		btnEl.append(iconEl);
		tdEl.append(btnEl);
		return tdEl;
	}
	
	updateRowData(rowEl, row_data){
		let trEl = this.assembleRow(row_data.data.metric_data, row_data.data.metric_info);
		trEl.insertAfter(rowEl);
		rowEl.remove();
	}
	
	assembleRow(row_data, metric_info, position){
		let trEl = this.buildTr(row_data);
		for(let c = 0; c < this.renderCols.length; c++){
			if (row_data.grouped && this.renderCols[c].hide_when_grouped ) {
				continue;
			}
			let tdEl = this.buildTd(row_data, this.renderCols[c], metric_info);
			if ( c == 0 ) {
				this.addEditBtn(tdEl);
			}
			if ( this.renderCols[c]['class'] ) {
				tdEl.addClass(this.renderCols[c]['class']);
			}
			trEl.append(tdEl);
		}
		if (!this.grouped) {
			trEl.append(this.buildActionsTd(row_data.id));
		}
		if (position == "after") {
			$("#table_body").append(trEl);
		} else if (position == "before") {
			$("#table_body").prepend(trEl);
		} else {
			return trEl;
		}
	}
	
	renderTableBody(jsonData, metric_info){
		for(let i = 0; i < jsonData.length; i++){
			this.assembleRow(jsonData[i], metric_info, 'after');
		}
	}
	
	renderTableHead(){
		let trEl = $("<tr>");
		for(let c = 0; c < this.renderCols.length; c++){
			if ( this.grouped && this.renderCols[c].hide_when_grouped ) {
				continue;
			}
			let thEl = $("<th>").text(this.renderCols[c].title);
			trEl.append(thEl);
		}
		if ( !this.grouped ) {
			trEl.append($("<th>"));
		}
		$("#table_head").append(trEl);
	}
	
	renderTable(jsonData, metric_info){
		this.renderTableHead();
		this.renderTableBody(jsonData, metric_info);
	}
	
	loadData(callback, rowid){
		let endpoint = jsVars.rootUrl + 'api/getmetricdata/metricid/'+this.metricId+'/slice/'+this.slice;
		if (typeof rowid != 'undefined') {
			endpoint += '/rowid/' + rowid;
		}
		if (this.grouped != '') {
			endpoint += '/grouped/' + this.grouped;
		}
		
		$.get(endpoint, function(resultData){
			callback(resultData);
		}, 'json');
	}
}	