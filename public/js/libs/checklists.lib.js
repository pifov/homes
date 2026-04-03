class CheckListStoreItem {
	constructor(item_data) {
		let _self = this;
		this.id = (item_data)?item_data.id:0;;
		this.checklist_item = (item_data)?item_data.checklist_item:'';
		this.checklist_count = (item_data)?item_data.checklist_count:'';
		this.checklist_price_per_unit = (item_data)?item_data.checklist_price_per_unit:'';
		this.checklist_done = (item_data)?item_data.checklist_done:0;
		this.checklist_id = (item_data)?item_data.checklist_id:0;
		this.dirty = false;
		this.old_values = {};
	}
	
	setCheckListId(id){
		this.checklist_id = id;
		this.dirty = true;
	}
	
	setAjaxLibrary(obj){
		this.ajax = obj;
	}
	
	isNew(){
		return this.id == 0;
	}
	
	setProperty(key, value){
		if (this[key] != value){
			this.old_values[key] = this[key];
			this[key] = value;
			this.dirty = true;
		} else if (this.old_values[key] == value) {
			this[key] = value;
			this.dirty = false;
			delete this.old_values[key];
		}
	}
	
	save(callback){
		if ( this.dirty ) {
			let _self = this;
			let postData = {"id": this.id, "checklist_id": this.checklist_id};
			for(let key in this.old_values) {
				postData[key] = this[key];
			}
			this.ajax.make_post_request(`savelistitem`, postData, function(){
				if (typeof callback == 'function') {
					callback(_self);
				}
				_self.dirty = false;
			});
		}
	}
}

class CheckListStore {
	constructor(list_id) {
		let _self = this;
		this.id = list_id;
		this.items = [];
		this.id_to_idx = {};
	}
	
	setAjaxLibrary(obj){
		this.ajax = obj;
	}
	
	setItemPropertyByDbId(db_id, property_name, value){
		if (db_id == 0){
			this.items[this.items.length - 1].setProperty(property_name, value);
		} else {
			this.items[this.id_to_idx[db_id]].setProperty(property_name, value);
		}
	}
	
	getItemPropertyByDbId(db_id, property_name) {
		if (db_id == 0){
			return '';
		}
		return this.items[this.id_to_idx[db_id]][property_name];
	}
	
	setListData(list_json){
		this.checklist_name = list_json.checklist_name;
		this.checklist_stamp = list_json.checklist_stamp;
		this.archived = list_json.archived;
		this.owner_id = list_json.owner_id;
		this.completed_items_count = list_json.completed_items_count;
		this.items_count = list_json.items_count;
	}
	
	saveAll(){
		for(let i = 0; i < this.items.length; i++){
			this.items[i].save();
		}
	}
	
	addNewItem(){
		if (this.items.length == 0 || (this.items.length > 0 && !this.items[0].isNew())) {
			let item = new CheckListStoreItem();
			item.setAjaxLibrary(this.ajax);
			item.setCheckListId(this.id);
			//this.items.unshift(item);
			this.items.push(item);
			this.items_count = this.items.length;
		}
	}
	
	loadListData(callback) {
		let _self = this;
		this.ajax.make_get_request(`loadchecklist/checklistid/${this.id}`, function(resultJson){
			_self.setListData(resultJson.data);
			for (let i = 0; i < resultJson.data.items_count; i++) {
				_self.id_to_idx[resultJson.data.items[i].id] = i;
				let listItemObject = new CheckListStoreItem(resultJson.data.items[i]);
				listItemObject.setAjaxLibrary(_self.ajax);
				_self.items.push(listItemObject);
			}
			
			callback(_self);
		});
	}
}

class CheckLists {
	constructor(list_container) {
		let _self = this;
		this.events = {};
		this.list_container = list_container;
		this.listEl = false;
		this.addChecklistBtnEl;
	}
	
	setAddCheckListBtn(btn_obj){
		this.addChecklistBtnEl = btn_obj
	}
	
	setCookiesLibrary(c_obj){
		this.cookies = new c_obj;
	}
	
	setAjaxLibrary(obj){
		this.ajax = obj;
	}
	
	setChecklistId(checklist_id){
		this.checklist_id = checklist_id;
		this.initCheckList();
	}
	
	afterRender(callback){
		this.events.after_render = callback;
	}
	
	renderVerticalList(lists_data, container){
		let ulEl = $('<ul>').addClass('vertical-submenu');
		for(let i = 0; i < lists_data.length; i++) {
			let liEl = $('<li>').addClass("vertical-submenu-item as-button").data("listid", lists_data[i].checklist_id);
			let aEl = $('<a>').attr("href", jsVars.rootUrl+"checklist/checklist-"+lists_data[i].checklist_id+".html");
			let spanEl = $("<span>").text(lists_data[i].checklist_name)
			aEl.append(spanEl);
			liEl.append(aEl);
			ulEl.append(liEl);
		}
		container.append(ulEl);
	}
	
	timerBarElement(){
		let wrapperEl = $("<div>").addClass("refresh-timer-bar");
		let secondsPicker = $("<div>").addClass("seconds-picker");
		let progressBarHolder = $("<div>").addClass("progress-bar-holder");
		let progressBar = $("<div>").addClass("progress-bar");
		progressBarHolder.append(progressBar);
		wrapperEl.append(secondsPicker);
		wrapperEl.append(progressBarHolder);
		return wrapperEl;
	}
	
	renderCardView(lists_data, container){
		for(let i = 0; i < lists_data.length; i++) {
			let cardEl = $("<div>").addClass("list-item-metrics").data("listid",  lists_data[i].checklist_id);
			cardEl.append(this.timerBarElement());
			let innerCage = $("<div>").addClass("inner-cage");
			cardEl.append(innerCage);
			let aEl = $("<a>").addClass("item-title").attr("href", `${jsVars.rootUrl}checklist/list-${lists_data[i].checklist_id}.html`).text(lists_data[i].checklist_name);
			cardEl.append(aEl);
			let infoWrapper = $("<div>").addClass("card-info-wrapper");
			let countEl = $("<span>").text(`${lists_data[i].completed_items_count} / ${lists_data[i].items_count}`)
			infoWrapper.append(countEl);
			cardEl.append(infoWrapper);
			container.append(cardEl);
		}
	}
	
	changeItemState(checkEl){
		let currentState = this.checkListStore.getItemPropertyByDbId(checkEl.data("dbid"), 'checklist_done');
		let newState = (currentState == "0")?1:0;
		this.checkListStore.setItemPropertyByDbId(checkEl.data("dbid"), 'checklist_done', newState);
		this.checkListStore.saveAll();
		if (newState) {
			checkEl.addClass("switched-on");
		} else {
			checkEl.removeClass("switched-on");
		}
	}
	
	updateCheckListRow(wrapper, amount, name){
		wrapper.find(".check-list-item-title").text(`${amount} x ${name}`);
	}
	
	checkItemFormData(nameEl, amountEl){
		let allFilled = true;
		if (nameEl.val() == '') {
			allFilled = false;
			nameEl.addClass('error');
		}
		if (amountEl.val() == '' && isNaN(parseInt(amountEl.val()))) {
			allFilled = false;
			nameEl.addClass('error');
		}
		
		return allFilled;
	}
	
	saveAndCloseEditCheckListItem(wrapper){
		let item_id = wrapper.parent().data('dbid');
		let amount = wrapper.find("#item_count").val();
		let name = wrapper.find("#checklist_item").val();
		if (this.checkItemFormData(wrapper.find("#checklist_item"), wrapper.find("#item_count"))) {
			this.checkListStore.setItemPropertyByDbId(item_id, 'checklist_count', amount);
			this.checkListStore.setItemPropertyByDbId(item_id, 'checklist_item', name);
			this.checkListStore.saveAll();
			this.updateCheckListRow(wrapper.parent(), amount, name);
			wrapper.remove();
		}
	}
	
	cancelEditCheckListItem(wrapper){
		let liEl = wrapper.closest("li");
		if (liEl.hasClass("new-item")) {
			liEl.remove();
		} else {
			wrapper.remove();
		}
	}
	
	editCheckListItem(itemEl){
		debugger;
		let _self = this;
		let wrapper = $("<div>").addClass("edit-fields-wrapper");
		let countInputEl = $("<input>").attr("id", "item_count").addClass("amount-input").val(this.checkListStore.getItemPropertyByDbId(itemEl.data("dbid"), 'checklist_count'));
		let itemInputEl = $("<input>").attr("id", "checklist_item").addClass("name-input").val(this.checkListStore.getItemPropertyByDbId(itemEl.data("dbid"), 'checklist_item'));
		wrapper.append(countInputEl).append(itemInputEl).click(function(e){
			e.stopPropagation();
		});
		
		wrapper.find("input").keydown(function(e){
			if (e.which == 13) {
				_self.saveAndCloseEditCheckListItem(wrapper);
			}
			if (e.which == 27) {
				_self.cancelEditCheckListItem(wrapper);
			}
		});
		wrapper.find("input").on('focus', function(){
			 $(this)
				.one('mouseup', function () {
					$(this).select();
					return false;
				})
				.select();
		});
		itemEl.append(wrapper);
		countInputEl.focus();
	}
	
	createListItemEl(listItemData){
		let _self = this;
		let listItemEl = $("<li>").data("dbid", listItemData.id);
		if (listItemData.isNew()) {
			listItemEl.addClass('new-item');
		}
		let listItemTitle = $("<div>").addClass("check-list-item-title").text(`${listItemData.checklist_count} x ${listItemData.checklist_item}`);
		let listItemSwitch = $("<div>").addClass("check-list-item-switch").data("dbid", listItemData.id);
		listItemSwitch.click(function(e){
			e.stopPropagation();
			_self.changeItemState($(this));
		});
		if (parseInt(listItemData.checklist_done)) {
			listItemSwitch.addClass("switched-on");
		}
		listItemEl.append(listItemTitle).append(listItemSwitch);
		listItemEl.click(function(){
			_self.editCheckListItem($(this));
		});
		
		return listItemEl;
	}
	
	addNewCheckListItem(){
		this.checkListStore.addNewItem();
		this.createInnerList(this.checkListStore);
		this.editCheckListItem($(".new-item"));
	}
	
	createNewItemRow(){
		let _self = this;
		let newItemEl = $("<li>").addClass('new-position').text("Нова позиция");
		newItemEl.click(function(){
			_self.addNewCheckListItem();
		});
		return newItemEl;
	}
	
	createInnerList(checkListData){
		if (this.listEl) {
			this.listEl.remove();
		}
		this.listEl = $("<ul>");
		for(let i = 0; i < checkListData.items_count; i++){
			this.listEl.append(this.createListItemEl(checkListData.items[i]));
		}
		this.listEl.append(this.createNewItemRow());
		this.mainEl.append(this.listEl);
	}
	
	renderCurrentChecklist(checkListData, container){
		let _self = this;
		this.mainEl = $("<div>").addClass("check-list");
		let titleEl = $("<div>").addClass("check-list-title").text(checkListData.checklist_name);
		let addItemEl = $("<i>").addClass("fa fa-plus-circle add-check-list-item").data("checklist_id", checkListData.checklist_id).attr("aria-hidden", true);
		addItemEl.click(function(){
			_self.addNewCheckListItem();
		});
		titleEl.append(addItemEl);
		this.mainEl.append(titleEl)
		_self.createInnerList(checkListData);
		container.append(this.mainEl);
	}
	
	initCheckList(){
		let _self = this;
		this.checkListStore = new CheckListStore(this.checklist_id);
		this.checkListStore.setAjaxLibrary(this.ajax);
		if (this.list_container.length) {
			this.checkListStore.loadListData(function(store){
				_self.renderCurrentChecklist(store, _self.list_container);
			});
		}
	}
	
	addNewChecklist(callback){
		this.ajax.make_get_request('addchecklist', function(){
			callback();
		});
	}
	
	loadCheckLists(vertical_menu, central_cage){
		let _self = this;
		$(".list-item-metrics").remove();
		$(".vertical-submenu").remove();
		this.ajax.make_get_request('loadchecklists', function(resultJson){
			_self.renderVerticalList(resultJson.data, vertical_menu);
			_self.renderCardView(resultJson.data, central_cage);
			$(".list-item-metrics").refreshMeterBar({
				endpoint: `${jsVars.rootUrl}api/getlastmetricvalue/metricid/`,
			});	
		
			if (typeof _self.events.after_render == 'function') {
				_self.events.after_render();
			}
		});
	}
	
	init(vertical_menu, central_cage){
		let _self = this;
		if (central_cage.length) {
			this.loadCheckLists(vertical_menu, central_cage);
		}
		this.addChecklistBtnEl.click(function(){
			_self.addNewChecklist(function(){
				_self.loadCheckLists(vertical_menu, central_cage);
			});
		});
		
		$("html, body").click(function(){
			
		});
	}
	
	/*
	
	<div class="list-item-metrics" id="metric_id_8" data-metricid="8">
			<div class="refresh-timer-bar">
				<div class="seconds-picker"></div>
				<div class="progress-bar-holder">
					<div class="progress-bar"></div>
				</div>
			</div>
			<div class="inner-cage">
				<a class="item-title" href="http://homes.pagebg.com/bg_BG/home-1/chart-8.html">Влажност Вкъщи</a>
								<div class="metric-last-value">
					<span title="2019-10-17 11:21:44">
						<span class="measure_value">57</span> %					</span>
									</div>
								<div class="actions-wrapper">
					<a href="javascript:;" class="disabled" data-metricid="8" title="Добавяне на Влажност Вкъщи - Автоматично">
						<i class="fa fa-plus-circle fa-3" aria-hidden="true"></i>
					</a>
					<a href="http://homes.pagebg.com/bg_BG/home-1/chart-8.html" data-metricid="8" title="Графика за Влажност Вкъщи">
						<i class="fa fa-bar-chart fa-3" aria-hidden="true"></i>
					</a>
					<a href="http://homes.pagebg.com/bg_BG/home-1/list-8.html" data-metricid="8" title="Списък на Влажност Вкъщи">
						<i class="fa fa-list fa-3" aria-hidden="true"></i>
					</a>
					<a href="javascript:;" class="get_metric_key" data-metricid="8" title="Api key заВлажност Вкъщи">
						<i class="fa fa-key fa-3" aria-hidden="true"></i>
					</a>
					<a href="javascript:;" class="show_options_popup" data-metricid="8" title="Параметри за Влажност Вкъщи">
						<i class="fa fa-cog fa-3" aria-hidden="true"></i>
					</a>
				</div>
			</div>
		</div>
		</div>
	
	
	
	<li class="vertical-submenu-item<?=($metric['metric_feeder'] == 'automatic' && $metric['missed_post'] < 0)?' missed-post':''?> as-button" 
				data-home="<?=$home['home_id']?>" 
				data-metric="<?=$metric['metric_id']?>"
				data-feeder="<?=$metric['metric_feeder']?>"
				data-desc="<?=htmlspecialchars($metric['metric_desc'])?>"
			>
				<a href="<?=Application::$baseUrl?>home-<?=$home['home_id']?>/chart-<?=$metric['metric_id']?>.html">
					<span><?=$metric['metric_name']?></span>
				</a>
			</li>
	*/
}
