var filtersObj = function(){
	this.admin = new adminObj();
	this.render = new renderObjects();
	this.grNeedsUpdate = false;
	this.currentGroup = 0;
	
	this.init = function(){
		this.loadData(function(jsonData){
			filters.filtersData = jsonData;
			this.render.printListGroup($("#contentsWrapper"), jsonData.filters, 
				{
					elementId: 'filtersUl',
					controlTitle: 'Филтри', 
					addItemFunction: 'filters.addNewListGroupItem($(\'#filtersUl\'))',
					liClickFunction: 'filters.addToSelectedGroup($(this))',
					lidblClickFunction: 'filters.toggleActiveItem($(this))',
					additionalCSS: new Array('w200'),
					keyCol: 'filter_id',
					nameCol: 'filter_name',
					activeCol: 'active',
					liidpart: 'filter'
				}
			);
			this.render.printListGroup($("#contentsWrapper"), jsonData.filtergroups, 
				{
					elementId: 'filterGroupsUl',
					controlTitle: 'Филтърни групи', 
					addItemFunction: 'filters.addNewListGroupItem($(\'#filterGroupsUl\'))',
					liClickFunction: 'filters.showListItemDetails($(this))',
					lidblClickFunction: 'filters.toggleActiveItem($(this))',
					additionalCSS: new Array('w200'),
					keyCol: 'group_id',
					nameCol: 'group_name',
					activeCol: 'active',
					liidpart: 'group'
				}
			);
			
			$("#filtersUl, #filterGroupsUl").find("span").click(function(e){
				e.stopPropagation();
				filters.editListGroupItem($(this));
			});
			
			$("#filtersUl, #filterGroupsUl").find("li").hover(function(){
				filters.addXbutton($(this));
			}, function(){
				$(this).find('.xButtonHolder').remove();
			});
		});
	}
	
	this.addXbutton = function(domObj){
		domObj.prepend('<div class="xButtonHolder"><a href="javascript:;" onclick="javascript:filters.removeListItem($(this))" class="removeRowBtn"></a></div>')
		$(".removeRowBtn").click(function(e){
			e.stopPropagation();
		});
	}
	
	this.toggleActiveItem = function(liObj){
		var nameArray = liObj.attr('id').split('-');
		var postObj = {type: nameArray[0], id: parseInt(nameArray[1])};
		if (liObj.hasClass('active')) {
			liObj.removeClass('active');
			postObj.active = 0;
		} else {
			liObj.addClass('active');
			postObj.active = 1;
		}
		$.post(jsVars.rootUrl+'admin/ajax/act/toggleActivity/', postObj, function(jsonData){
		
		});
	}
	
	this.stopEditingListGroupItem = function(){
		if ($("#editInput").length > 0) {
			var val = $("#editInput").closest('input').val();
			var liObj = $("#editInput").closest('li');
			liObj.html('<span>'+val+'</span>');
			liObj.find('span').click(function(e){
				e.stopPropagation();
				filters.editListGroupItem($(this));
			});
			$("#editInput").remove();
		}
	}
	
	this.editListGroupItem = function(clickedObj){
		this.stopEditingListGroupItem();
		var nameArray = clickedObj.parent().attr("id").split('-');
		clickedObj.parent().html('<input type="text" id="editInput" class="editInput" value="'+clickedObj.html()+'">');
		$("#editInput").focus();
		$("#editInput").keyup(function(event){
			if (event.keyCode == 13) filters.saveListGroupItem($(this));
			if (event.keyCode == 27) filters.stopEditingListGroupItem();
		});
		$("#editInput").click(function(e){
			e.stopPropagation();
		});
	}
	
	this.saveListGroupItem = function(inputObj){
		if (inputObj.val() == '') {
			inputObj.parent().remove();
			return;
		}
		var ulId = inputObj.parent().parent().attr('id');
		var nameArray = inputObj.parent().attr('id').split('-');
		var postObj = {id: nameArray[1], listItemName: inputObj.val(), itemType: ulId};
		$.post(jsVars.rootUrl+'admin/ajax/act/saveListItem/', postObj, function(jsonData){
			$("#filter-new").attr("id", "filter-"+jsonData.id);
			filters.cancelListGroupItemEdit(inputObj);
		}, 'json');
	}
	
	this.addNewListGroupItem = function(ulObj){
		$(".emptyList").remove();
		ulObj.prepend('<li id="'+((ulObj.attr('id') == 'filtersUl')?'filter':'group')+'-new" class="items" onclick="javascript:filters.toggleActiveItem($(this))"><input type="text" id="editInput" class="editInput" value=""></li>');
		$("#editInput").focus();
		$("#editInput").keyup(function(event){
			if(event.keyCode == 13) filters.saveListGroupItem($(this));
		});
		$("#editInput").click(function(e){
			e.stopPropagation();
		});
	}
	
	this.cancelListGroupItemEdit = function(inputObj){
		var parentObj = inputObj.parent();
		parentObj.html('<span>'+inputObj.val()+'</span>')
		parentObj.find('span').click(function(){
			e.stopPropagation();
			filters.editListGroupItem($(this));
		});
		$("#filtersUl, #filterGroupsUl").find("li").hover(function(){
			filters.addXbutton($(this));
		}, function(){
			$(this).find('.xButtonHolder').remove();
		});
		inputObj.remove();
	}
	
	this.removeListItem = function(xBtnObj){
		var itemName = xBtnObj.parent().parent().find('span').html();
		var nameArray = xBtnObj.parent().parent().attr("id").split('-');
		var delDialogTitle = (nameArray[0] == 'filter')?'Изтриване на филтър':'Изтриване на група';
		var delDialogMessage = (nameArray[0] == 'filter')?'Желаете ли да изтриете филтър '+itemName:'Желаете ли да изтриете група '+itemName;
		this.render.showMessage({messageType: 'confirm', messageTitle: delDialogTitle, message: delDialogMessage, 'z-index':180, titlebackground_color: '#ff6648'}, function(data){
			if (data) {
				$.post(jsVars.rootUrl+'admin/ajax/act/deleteFilter/', {itemsType: nameArray[0], itemId: nameArray[1]}, function(jsonData){
					$("#"+nameArray[0]+'-'+nameArray[1]).remove();
					var okResultMessage = (nameArray[0] == 'filter')?'Филтърът е успешно изтрит':'Групата е изтрита успешно. Филтрите са все още избрани.';
					filters.render.showSplashMessage((jsonData.message == 'ok')?okResultMessage:'Филтърът се използва и не може да бъде изтрит', 3000);
				}, 'json');
			}
		});
	}

	this.hidePopups = function(){
		
	}
	
	this.loadData = function(callback) {
		$.get(jsVars.rootUrl+'admin/ajax/act/filtersData/', function(jsonData){
			callback(jsonData);
		}, 'json');
	}
	
	this.prepareGroupFiltersData = function(filtersCommaList){
		var filtersArray = (filtersCommaList != null)?filtersCommaList.split(','):null;
		if (filtersArray == null) return filtersArray;
		var resultArray = new Array();
		for(var i = 0; i < filtersArray.length; i++){
			var filterData = this.render.findData(this.filtersData.filters, {searchProperty: 'filter_id', searchValue: filtersArray[i]});
			if (typeof filterData != 'undefined') resultArray.push(filterData);
		}
		return resultArray;
	}
	
	this.saveFilterGroupChanges = function(){
		var postObj = {filetrsGroupId: this.currentGroup, filters: new Array()};
		$("#filterInGroupsUl li.items").each(function(){
			var nameArray = $(this).attr("id").split('-');
			postObj.filters.push(nameArray[1]);
		});
		$.post(jsVars.rootUrl+'admin/ajax/act/saveGroupDetails/', postObj, function(jsonData){
			filters.loadData(function(jsonData){
				filters.filtersData = jsonData;
			});
		}, 'json');
	}
	
	this.showListItemDetails = function(liObj){
		if (this.grNeedsUpdate) this.saveFilterGroupChanges();
		var nameArray = liObj.attr("id").split('-');
		this.currentGroup = parseInt(nameArray[1]);
		var fgroupData = this.render.findData(this.filtersData.filtergroups, {searchProperty: 'group_id', searchValue: nameArray[1]});
		var filtersData = this.prepareGroupFiltersData(fgroupData.filteRids);
		this.render.printListGroup($("#contentsWrapper"), filtersData, 
			{
				elementId: 'filterInGroupsUl',
				controlTitle: 'Филтри за група '+liObj.find("span").html(), 
				liClickFunction: 'filters.removeFilterFromGroup($(this), '+nameArray[1]+')',
				additionalCSS: new Array('w200'),
				additionalLiCSS: new Array('active'),
				keyCol: 'filter_id',
				nameCol: 'filter_name',
				liidpart: 'groupfilter'
			}
		);
	}
	
	this.addToSelectedGroup = function(liObj) {
		this.grNeedsUpdate = true;
		var nameArray = liObj.attr("id").split('-');
		var itemName = liObj.find('span').html();
		if ($("#filterInGroupsUl").find("#groupfilter-"+nameArray[1]).length > 0) return;
		$(".emptyList").remove();
		$("#filterInGroupsUl").append('<li class="items active" id="groupfilter-'+nameArray[1]+'" onclick="javascript:filters.removeFilterFromGroup($(this))"><span>'+itemName+'</span></li>');
	}
	
	this.removeFilterFromGroup = function(liObj){
		this.grNeedsUpdate = true;
		if (liObj.parent().find("li").length == 1) liObj.parent().html('<li class="emptyList">Празен списък</li>');
		liObj.remove();
	}
}

var filters;
$(document).ready(function(){
	filters = new filtersObj();
	filters.init();
	$("body").click(filtersObj.hidePopups)
})