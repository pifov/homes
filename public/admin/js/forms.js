var formsObj = function(){
	this.admin = new adminObj();
	this.render = new renderObjects();
	this.treeMngr = new treeManager();
	
	this.domContainer;
	this.fieldsFormOver = false;
	this.cForm = 0;
	this.lastID = 1;
	this.errors = [];
	this.loaded = {};
	this.sortChanged = false;

	this.init = function(){
		var _self = this;
		this.domContainer = $("#formsContainer");
		this.admin.loadData('formAdditionalData', function(dataJson){
			_self.imageSets = dataJson.imgSets;
			_self.dropDownList = dataJson.dropDownLists;
			_self.fieldTypes = new Store().setAddresses({
				loadUrl: 'admin/ajax/act/fieldTypes'
			}).onLoad(_self, function(){
				this.store.loadData();
			});
		});
		this.adminLang = new Localization(jsVars.adminLang);
		this.adminLang.setKey('adminJsText');
	}
	
	this.saveForms = function(){
		if (this.hasDataErrors()) {
			this.admin.showErrors($("#errorsWrapper"), this.errors); 
			return;
		}

		this.store.saveData();
	}
	
	this.hasDataErrors = function(){
		var _self = this;
		_self.errors = new Array();
		$(".fieldNameInput").each(function(){
			if ($(this).val() == '' || $(this).val() == _self.adminLang.getText('Име на полето')) {
				$(this).addClass('fieldError');
				_self.errors[0] = _self.adminLang.getText('Моля въведете имена на всички полета.');
			}
		});
		return (_self.errors.length > 0);
	}
	
	this.renderForms = function() {
		var _self = this,
		store = this.store;
		if (typeof store.data.length != 'undefined' && store.data.length == 0) {
			this.domContainer.html('<table class="w720"><tr><td class="nodata">'+this.adminLang.getText('Няма добавени форми.')+'</td></tr></table>');
			$("#buttonsRow").hide();
			return;
		} 
		$("#buttonsRow").show();
		this.domContainer.html('');
		for(var i = 0; i < store.data.length; i++) {
			if (typeof store.data[i].data.deleted != 'undefined' && store.data[i].data.deleted ) continue;
			this.renderForm(store.data[i], i);
		}
		this.treeMngr.autoSetMenuSize();
		$(".formTable").sortable({items: "tr.dragRow", containment: "parent", helper: "clone", forceHelperSize: true, 
			start: function(event, ui){
				ui.helper.addClass('draggedRow');
			},
			change: function(event, ui){
				_self.sortChanged = true;
			},
			stop: function(event, ui){
				ui.item.parent().find("tr[id^='form']").each(function(id){
					var nameParts = $(this).attr('id').split('_');
					formId = nameParts[0].replace('form', '');
					fieldId= nameParts[1].replace('field', '');
					_self.store.data[formId].data.fields[fieldId].field_order.setValue(id*10);	
				});
			}
		});
	}
	
	this.showNameEdit = function(spanObj){
		var _self = this;
		var formId = spanObj.attr('id').replace('formName', '');
		spanObj.hide().after('<input type="text" class="nameEditInput" id="nameEditInput" value="'+spanObj.html()+'" />');
		$("#nameEditInput").select();
		$("#nameEditInput").keyup(function(e){
			if (e.keyCode==13){
				_self.store.data[formId].data.form_name.setValue($(this).val());
				$(this).remove();
				spanObj.text(jsVars.formsJson.forms[formId].form_name).show();
			}
		});
	}
	
	this.renderForm = function(fromJson, jsonId){
		var _self = this;
		var html = '<table class="formTable" id="formTable'+jsonId+'">';
		html += '<thead><tr><th colspan="9">'+this.adminLang.getText('Форма')+': <span id="formName'+jsonId+'" class="formNameSpan">'+fromJson.data.form_name.value+'</span> <a href="javascript:;" class="tableLink deleteLink" onclick="javascript:fObj.deleteForm('+jsonId+')">'+this.adminLang.getText('Изтриване на форма')+'</a> <a href="javascript:;" class="tableLink" onclick="javascript:fObj.showFieldTypes($(this), '+jsonId+')">'+this.adminLang.getText('Добави поле')+'</a></th>';
		html += '<tr><th class="subtitles"></th><th class="subtitles">'+this.adminLang.getText('Име на полето')+'</th><th class="subtitles">Тип</th><th class="subtitles">Ключ</th><th class="subtitles">'+this.adminLang.getText('Други настройки')+'</th><th class="subtitles tc">Mu</th><th class="subtitles tc">TБ</th><th class="subtitles tc">ЗД</th><th class="subtitles"></th></tr>';
		html += '</thead><tbody>';
		if (typeof fromJson.data.fields != 'undefined' && fromJson.data.fields != null)
			for(var i = 0; i < fromJson.data.fields.length; i++) {
				if (typeof fromJson.data.fields[i].deleted == 'undefined' || fromJson.data.fields[i].deleted == false) html += this.renderFormFields(fromJson.data.fields[i], jsonId, i);
			}	
		else 
			html += '<tr><td colspan="9" class="nodata">'+this.adminLang.getText('Няма добавени полета')+'</td></tr>';
		html += '</thead></tbody></table>';
		this.domContainer.append(html);
		$(".tableLink").click(function(e){
			e.stopPropagation();
		});
		
		$(".formNameSpan").click(function(){
			_self.showNameEdit($(this));
		});
		
		$(".multiplyCheckBoxes").click(function(){
			_self.setMultiply($(this));
		});
		
		$(".inTableCheckBoxes").click(function(){
			_self.setShowInTable($(this));
		});
		
		$(".mandatoryCheckBoxes").click(function(){
			_self.setMandatoryField($(this));
		});

		$(".fieldNameInput").focus(function(){
			$(this).removeClass('fieldError');
		});
		
		$(".fieldNameInput").placeholder(this.adminLang.getText('Име на полето'));
		$(".fieldKeyInput").placeholder(this.adminLang.getText('DB ключ'));
	
		$(".fieldNameInput").blur(function(){
			var nameParts = $(this).attr('id').split('_');
			formId = nameParts[1].replace('form', '');
			fieldId = nameParts[0].replace('namefld', '');
			if ($(this).hasClass('placeholder-emptyvalue')){ 
				_self.store.data[formId].data.fields[fieldId].field_name.setValue('');
			} else
				_self.store.data[formId].data.fields[fieldId].field_name.setValue($(this).val());
		});
		
		$(".fieldKeyInput").blur(function(){
			var nameParts = $(this).attr('id').split('_');			
			formId = nameParts[1].replace('form', '');
			fieldId = nameParts[0].replace('keyfld', '');
			if ($(this).hasClass('placeholder-emptyvalue')){ 
				_self.store.data[formId].data.fields[fieldId].field_key.setValue('');
			} else
				_self.store.data[formId].data.fields[fieldId].field_key.setValue($(this).val());
		});
		
		$(".imgSetsDropDown").change(function(){
			var nameArray = $(this).attr('id').split('-')[0];
			var formId = nameArray.split('_')[0].replace('form', '');
			var fieldId = nameArray.split('_')[1].replace('field', '');
			_self.store.data[formId].data.fields[fieldId].field_option_id.setValue($(this).val());

		});
	}
	
	this.setMultiply = function(checkBoxObj){
		var nameParts = checkBoxObj.attr('id').split('_');			
		formId = nameParts[1].replace('form', '');
		fieldId = nameParts[0].replace('multiply', '');
		this.store.data[formId].data.fields[fieldId].field_multiply.setValue(checkBoxObj.is(":checked")?1:0);
	}
	
	this.setShowInTable = function(checkBoxObj){
		var nameParts = checkBoxObj.attr('id').split('_');			
		formId = nameParts[1].replace('form', '');
		fieldId = nameParts[0].replace('inTable', '');
		this.store.data[formId].data.fields[fieldId].field_shown.setValue(checkBoxObj.is(":checked")?1:0);
	}
	
	this.setMandatoryField = function(checkBoxObj){
		var nameParts = checkBoxObj.attr('id').split('_');			
		formId = nameParts[1].replace('form', '');
		fieldId = nameParts[0].replace('mandatory', '');
		this.store.data[formId].data.fields[fieldId].field_mandatory.setValue(checkBoxObj.is(":checked")?1:0);
	}
	
	this.renderFormFields = function(fieldJson, formId, fieldId){
		var html = '<tr id="form'+formId+'_field'+fieldId+'" class="dragRow"><td class="dragHolder"></td><td class="w30p"><input class="tableInputs '+((fieldJson.field_name.value == '')?'noFldtext':'')+' w100p fieldNameInput" type="text" id="namefld'+fieldId+'_form'+formId+'" value="'+fieldJson.field_name.value+'" /></td>';
		html += '<td>'+(this.fieldTypes.getRecordBy('id', fieldJson.field_type_id.value).field_type_name.value?this.fieldTypes.getRecordBy('id', fieldJson.field_type_id.value).field_type_name.value:' --- ')+'</td>';
		html += '<td class="w10p"><input class="tableInputs '+((fieldJson.field_name.value == '')?'noFldtext':'')+' w100p fieldKeyInput" type="text" id="keyfld'+fieldId+'_form'+formId+'" value="'+fieldJson.field_key.value+'" /></td>';
		html += '<td class="w200">';
		switch(parseInt(fieldJson.field_type_id.value)) {
			case 6:
			case 15:
				html += this.render.renderSelect(this.imageSets, {currentValue: fieldJson.field_option_id.value,
						id: 'form'+formId+'_field'+fieldId+'-field_option_id', defaultValue: {value: 0, name: 'Изберете комплект'},
						keyCol: 'set_id', nameCol: 'set_name', cssClass:'imgSetsDropDown', style: 'width:190px;'
					}
				);
			break;
			case 13:
			case 17:
				html += this.render.renderSelect(this.dropDownList, {currentValue: fieldJson.field_option_id.value,
						id: 'form'+formId+'_field'+fieldId+'-field_option_id', defaultValue: {value: 0, name: 'Изберете Списък'},
						keyCol: 'list_id', nameCol: 'list_name', cssClass:'imgSetsDropDown', style: 'width:190px;'
					}
				);
			break;
		}
		
		html += '</td>';
		html += '<td class="w20 tc"><input type="checkbox" '+((fieldJson.field_multiply.value == '1')?'checked="checked"':'')+' id="multiply'+fieldId+'_form'+formId+'" class="multiplyCheckBoxes"></td>';
		html += '<td class="w20 tc"><input type="checkbox" '+((fieldJson.field_shown.value == '1')?'checked="checked"':'')+' id="inTable'+fieldId+'_form'+formId+'" class="inTableCheckBoxes"></td>';
		html += '<td class="w20 tc"><input type="checkbox" '+((fieldJson.field_mandatory.value == '1')?'checked="checked"':'')+' id="mandatory'+fieldId+'_form'+formId+'" class="mandatoryCheckBoxes"></td>';
		html += '<td class="w20"><a href="javascript:;" onclick="javascript:fObj.deleteField('+formId+', '+fieldId+')" class="delBtn ma"></a></td>';
		html += '</tr>';
		return html;
	}

	this.showFieldTypes = function(linkObj, formId){
		var _self = this;
		this.cForm = formId;
		if ($("#fieldTypes").length == 0){ 
			var html = '<ul id="fieldTypes">';
			for(var i = 0; i < this.fieldTypes.data.length; i++) html += '<li><a href="javascript:;" onclick="javascript:fObj.addField('+this.cForm+', '+this.fieldTypes.data[i].data.id.value+')">'+this.fieldTypes.data[i].data.field_type_name.value+'</li>';
			html += '</ul>';	
			$("body").append(html);
			$("#fieldTypes").hover(function(){ _self.fieldsFormOver = true; }, function(){ _self.fieldsFormOver = false; })
		}
		var pos = linkObj.position();
		$("#fieldTypes").css({left: pos.left - 182, top: pos.top + 15}).show();
	}
	
	this.addField = function(formId, fldType){
		var cnt = this.store.data[formId].data.fields.length;
		this.store.data[formId].data.fields.push({
			"field_key": new Field(""),
			"field_name": new Field(""),
			"field_type_id": new Field(fldType),
			"field_option_id": new Field(0),
			"field_shown": new Field(0),
			"field_mandatory": new Field(0),
			"field_multiply": new Field(0),
			"field_order": new Field(cnt*10),
			"field_group": new Field(0),
			"field_style": new Field(0),
			"form_id": new Field(this.store.data[formId].data.form_id.value)
		});
		
		this.store.data[formId].dirty = true;

		$("#fieldTypes").remove();
		$("#formTable"+formId).find(".nodata").parent().remove();
		this.renderForms();
	}

	this.addForm = function(){
		if ($("#formName").val() == '') return;
		if ($(".nodata").length > 0) this.domContainer.html('');
		this.store.addItem({"form_id": 0, "form_name": $("#formName").val(), "fields" : []});
		this.renderForms();
	}
	
	this.deleteField = function(formId, fieldId){
		var _self = this;
		this.render.showMessage({
			messageType: 'confirm',
			messageTitle: 'Question',
			message: this.adminLang.getText('Потвърдете изтриването') + '<br />' + this.adminLang.getText('Данните за това поле ще бъдат загубени след натискане на бутона "Запис"'),
			'z-index':80,
			titlebackground_color: '#FE3D20'
			}, function(data){
			if (data) {
				_self.store.data[formId].data.fields[fieldId].deleted = new Field(true);
				_self.store.data[formId].setDirty();
				_self.renderForms();
			}
		});
	}

	this.deleteForm = function(formId){
		var _self = this;
		this.render.showMessage({messageType: 'confirm', messageTitle: 'Question', message: this.adminLang.getText('Потвърдете изтриването'), 'z-index':80, titlebackground_color: '#FE3D20'}, function(data){
			if (data) {
				_self.store.deleteItem(formId);
				_self.renderForms();
			}
		});
	}
	
	this.hidePopups = function(){
		var _self = this;
		if (!_self.fieldsFormOver) $("#fieldTypes").remove();
	}

	var _self = this;
	this.store = new Store(false, false).setAddresses({
		saveUrl: 'admin/ajax/act/saveForms',
		loadUrl: 'admin/ajax/act/loadForms'
	}).setDefaultDataStructure({
		"form_id": 0,
		"form_name": "",
		"fields" : []	
	}).onLoad(this, function(data){
		this.renderForms();
	}).onAfterSave(this, function(){
		_self.render.showAdminSplashMessage($(".mainMenu"), 'Формите са записани.', 'success');	
	}).ifNotSaved(this, function(){
		_self.render.showAdminSplashMessage($(".mainMenu"), 'Няма променени данни.', 'error');	
	});
}

var fObj = new formsObj();
$(document).ready(function(){
	fObj.init();
	$("body").click(fObj.hidePopups)
})