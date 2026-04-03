var formsObj = function(){
	this.admin = new adminObj();
	this.render = new renderObjects();
	
	this.domContainer;
	this.fieldsFormOver = false;
	this.cForm = 0;
	this.lastID = 1;
	this.errors = [];

	this.init = function(){
		this.domContainer = $("#formsContainer");
		this.admin.loadData('imageSets', function(dataJson){
			formsObj.imageSets = dataJson;
			this.admin.loadData('fieldTypes', function(dataJson){
				formsObj.fieldTypes = dataJson;
				formsObj.renderForms();
			});
		});	
		
		if (typeof jsVars.formsJson.forms.length != 'undefined' && jsVars.formsJson.forms.length == 0) 
			jsVars.formsJson.forms = {};
		else 
			this.lastID = jsVars.formsJson.forms.length;
	}
	
	this.saveForms = function(){
		if (this.hasDataErrors()) {
			this.admin.showErrors($("#errorsWrapper"), this.errors); 
			return;
		}
		$.post(jsVars.rootUrl+'admin/ajax/act/saveForms', jsVars.formsJson, function(){
			formsObj.render.showSplashMessage('Информацията е записана', 2000);
		}, 'json');
	}
	
	this.hasDataErrors = function(){
		formsObj.errors = new Array();
		$(".fieldNameInput").each(function(){
			if ($(this).val() == '' || $(this).val() == 'Име на полето') {
				$(this).addClass('fieldError');
				formsObj.errors[0] = 'Моля въведете имена на всички полета.';
			}
		});
		return (formsObj.errors.length > 0);
	}
	
	this.renderForms = function() {
		if (typeof jsVars.formsJson.forms.length != 'undefined' && jsVars.formsJson.forms.length == 0) {
			this.domContainer.html('<table class="w720"><tr><td class="nodata">Няма добавени форми</td></tr></table>');
			$("#buttonsRow").hide();
			return;
		} 
		$("#buttonsRow").show();
		this.domContainer.html('');
		for(i in jsVars.formsJson.forms) {
			this.renderForm(jsVars.formsJson.forms[i], i);
		}
	}
	
	this.showNameEdit = function(spanObj){
		var formId = spanObj.attr('id').replace('formName', '');
		spanObj.hide().after('<input type="text" class="nameEditInput" id="nameEditInput" value="'+spanObj.html()+'" />');
		$("#nameEditInput").select();
		$("#nameEditInput").keyup(function(e){
			if (e.keyCode==13){
				jsVars.formsJson.forms[formId].form_name = $(this).val();
				$(this).remove();
				spanObj.text(jsVars.formsJson.forms[formId].form_name).show();
			}
		});
	}
	
	this.renderForm = function(fromJson, jsonId){
			var html = '<table class="w720 formTable" id="formTable'+jsonId+'">';
			html += '<thead><tr><th colspan="7">Форма: <span id="formName'+jsonId+'" class="formNameSpan">'+fromJson.form_name+'</span> <a href="javascript:;" class="tableLink deleteLink" onclick="javascript:formsObj.deleteForm('+jsonId+')">Изтриване на форма</a> <a href="javascript:;" class="tableLink" onclick="javascript:formsObj.showFieldTypes($(this), '+jsonId+')">Добави поле</a></th>';
			html += '<tr><th class="subtitles">Име на полето</th><th class="subtitles">Тип</th><th class="subtitles">Други настройки</th><th class="subtitles tc">Mu</th><th class="subtitles tc">TБ</th><th class="subtitles tc">ЗД</th><th class="subtitles"></th></tr>';
			html += '</thead><tbody>';
			if (typeof fromJson.fields != 'undefined' && fromJson.fields != null)
				for(i in fromJson.fields) html += this.renderFormFields(fromJson.fields[i], jsonId, i);
			else 
				html += '<tr><td colspan="7" class="nodata">Няма добавени полета</td></tr>';
			html += '</thead></tbody></table>';
			this.domContainer.append(html);
		$(".tableLink").click(function(e){
			e.stopPropagation();
		});
		
		$(".formNameSpan").click(function(){
			formsObj.showNameEdit($(this));
		});
		
		$(".multiplyCheckBoxes").click(function(){
			formsObj.setMultiply($(this));
		});
		
		$(".inTableCheckBoxes").click(function(){
			formsObj.setShowInTable($(this));
		});
		
		$(".mandatoryCheckBoxes").click(function(){
			formsObj.setMandatoryField($(this));
		});

		$(".fieldNameInput").focus(function(){
			if ($(this).val() == 'Име на полето') $(this).removeClass('noFldtext').val('');
			$(this).removeClass('fieldError');
		});
		$(".fieldNameInput").blur(function(){
			var nameParts = $(this).attr('id').split('_');			
			formId = nameParts[1].replace('form', '');
			fieldId = nameParts[0].replace('namefld', '');
			if ($(this).val() == ''){ 
				$(this).addClass('noFldtext').val('Име на полето');
				jsVars.formsJson.forms[formId].fields[fieldId].field_name = '';
			} else
				jsVars.formsJson.forms[formId].fields[fieldId].field_name = $(this).val();
		});
		
		$(".imgSetsDropDown").change(function(){
			var nameArray = $(this).attr('id').split('-')[0];
			var formId = nameArray.split('_')[0].replace('form', '');
			var fieldId = nameArray.split('_')[1].replace('field', '');
			jsVars.formsJson.forms[formId].fields[fieldId].field_option_id = $(this).val();
		});
	}
	
	this.setMultiply = function(checkBoxObj){
		var nameParts = checkBoxObj.attr('id').split('_');			
		formId = nameParts[1].replace('form', '');
		fieldId = nameParts[0].replace('multiply', '');
		jsVars.formsJson.forms[formId].fields[fieldId].field_multiply = checkBoxObj.is(":checked")?1:0;
	}
	
	this.setShowInTable = function(checkBoxObj){
		var nameParts = checkBoxObj.attr('id').split('_');			
		formId = nameParts[1].replace('form', '');
		fieldId = nameParts[0].replace('inTable', '');
		jsVars.formsJson.forms[formId].fields[fieldId].field_shown = checkBoxObj.is(":checked")?1:0;
	}
	
	this.setMandatoryField = function(checkBoxObj){
		var nameParts = checkBoxObj.attr('id').split('_');			
		formId = nameParts[1].replace('form', '');
		fieldId = nameParts[0].replace('mandatory', '');
		jsVars.formsJson.forms[formId].fields[fieldId].field_mandatory = checkBoxObj.is(":checked")?1:0;
	}
	
	this.renderFormFields = function(fieldJson, formId, fieldId){
		var html = '<tr id="form'+formId+'_field'+fieldId+'"><td class="w150"><input class="tableInputs '+((fieldJson.field_name == '')?'noFldtext':'')+' w150 fieldNameInput" type="text" id="namefld'+fieldId+'_form'+formId+'" value="'+((fieldJson.field_name == '')?'Име на полето':fieldJson.field_name)+'" /></td>';
		html += '<td>'+((typeof this.fieldTypes[fieldJson.field_type_id] != 'undefined')?this.fieldTypes[fieldJson.field_type_id].field_type_name:' --- ')+'</td>';
		html += '<td class="w200">';
		switch(parseInt(fieldJson.field_type_id)) {
			case 6:
				html += this.render.renderSelect(this.imageSets, {currentValue: fieldJson.field_option_id,
						id: 'form'+formId+'_field'+fieldId+'-field_option_id', defaultValue: {value: 0, name: 'Изберете комплект'},
						keyCol: 'set_id', nameCol: 'set_name', cssClass:'imgSetsDropDown'
					}
				);
			break;
		}
		
		html += '</td>';
		html += '<td class="w20 tc"><input type="checkbox" '+((fieldJson.field_multiply == '1')?'checked="checked"':'')+' id="multiply'+fieldId+'_form'+formId+'" class="multiplyCheckBoxes"></td>';
		html += '<td class="w20 tc"><input type="checkbox" '+((fieldJson.field_shown == '1')?'checked="checked"':'')+' id="inTable'+fieldId+'_form'+formId+'" class="inTableCheckBoxes"></td>';
		html += '<td class="w20 tc"><input type="checkbox" '+((fieldJson.field_mandatory == '1')?'checked="checked"':'')+' id="mandatory'+fieldId+'_form'+formId+'" class="mandatoryCheckBoxes"></td>';
		html += '<td class="w20"><a href="javascript:;" onclick="javascript:formsObj.deleteField('+formId+', '+fieldId+')" class="delBtn ma"></a></td>';
		html += '</tr>';
		return html;
	}

	this.showFieldTypes = function(linkObj, formId){
		this.cForm = formId;
		if ($("#fieldTypes").length == 0){ 
			var html = '<ul id="fieldTypes">';
			for(i in this.fieldTypes) html += '<li><a href="javascript:;" onclick="javascript:formsObj.addField('+this.cForm+', '+this.fieldTypes[i].id+')">'+this.fieldTypes[i].field_type_name+'</li>';
			html += '</ul>';	
			$("body").append(html);
			$("#fieldTypes").hover(function(){ formsObj.fieldsFormOver = true; }, function(){ formsObj.fieldsFormOver = false; })
		}
		var pos = linkObj.position();
		$("#fieldTypes").css({left: pos.left - 182, top: pos.top + 15}).show();
	}
	
	this.addField = function(formId, fldType){
		$("#fieldTypes").remove();
		$("#formTable"+formId).find(".nodata").parent().remove();
		if (typeof jsVars.formsJson.forms[formId].fields == 'undefined' || jsVars.formsJson.forms[formId].fields == null) jsVars.formsJson.forms[formId].fields = [];
		var cnt = jsVars.formsJson.forms[formId].fields.length;
		jsVars.formsJson.forms[formId].fields[cnt] = {field_type_id: fldType, field_name: '', field_shown: 1, field_order: cnt*10};
		this.renderForms();
	}

	this.addForm = function(){
		if ($("#formName").val() == '') return;
		if ($(".nodata").length > 0) this.domContainer.html('');
		var formId = this.lastID++;
		jsVars.formsJson.forms[formId.toString()] = {'form_name': $("#formName").val()};
		this.renderForms();
	}
	
	this.deleteField = function(formId, fieldId){
		this.render.showMessage({messageType: 'confirm', messageTitle: 'Question', message: 'Потвърдете изтриването', 'z-index':80, titlebackground_color: '#FE3D20'}, function(data){
			if (data) {
				if (typeof jsVars.formsJson.forms[formId].fields[fieldId].field_id != 'undefined') {
					if (typeof jsVars.formsJson.deleted == 'undefined') jsVars.formsJson.deleted = {};
					if (typeof jsVars.formsJson.deleted.fields == 'undefined') jsVars.formsJson.deleted.fields = new Array();
					jsVars.formsJson.deleted.fields.push(jsVars.formsJson.forms[formId].fields[fieldId].field_id);
				}	
				delete jsVars.formsJson.forms[formId].fields[fieldId];
				if (this.admin.objlen(jsVars.formsJson.forms[formId].fields) == 0) delete jsVars.formsJson.forms[formId].fields;
				formsObj.renderForms();
			}
		});
	}

	this.deleteForm = function(formId){
		this.render.showMessage({messageType: 'confirm', messageTitle: 'Question', message: 'Потвърдете изтриването', 'z-index':80, titlebackground_color: '#FE3D20'}, function(data){
			if (data) {
				if (typeof jsVars.formsJson.forms[formId].form_id != 'undefined') {
					if (typeof jsVars.formsJson.deleted == 'undefined') jsVars.formsJson.deleted = {};
					if (typeof jsVars.formsJson.deleted.forms == 'undefined') jsVars.formsJson.deleted.forms = new Array();
					jsVars.formsJson.deleted.forms.push(jsVars.formsJson.forms[formId].form_id);
				}
				delete jsVars.formsJson.forms[formId];
				if (this.admin.objlen(jsVars.formsJson.forms) == 0) jsVars.formsJson.forms = new Array();
				formsObj.renderForms();
			}
		});
	}
	
	this.hidePopups = function(){
		if (!formsObj.fieldsFormOver) $("#fieldTypes").remove();
	}
}

var formsObj = new formsObj();
$(document).ready(function(){
	formsObj.init();
	$("body").click(formsObj.hidePopups)
})