var adminObj = function(){
	this.render = new renderObjects();
	this.formData;
	this.inGroup = false;
	this.mediaField = false;
	this.mediaArray = new Array();
	this.groupedFieldsCnt = {};
	this.adminLang;

	this.initAdmin = function(){
		$("#menuOutsideWrapper").resizable({ handles: "e", resize: function(){
			$("#cinWrp").css({width: $(window).width() - ($("#menuOutsideWrapper").width() + 35)});
		}});
		$(window).resize(function(){
			$("#cinWrp").css({width: $(window).width() - ($("#menuOutsideWrapper").width() + 35)});
		});
		this.formsStore = new Store().setAddresses({
			loadUrl: 'admin/ajax/act/loadForms'
		});

		this.adminLang = new Localization(jsVars.adminLang);
		this.adminLang.setKey('adminJsText');
		this.sizeContentsWrapper();
	}
	
	this.sizeContentsWrapper = function(){
		var correctPixels = $("#contents").outerHeight() + 63 > $(window).height()?55:35;
		$("#cinWrp").css({width: $(window).width() - ($("#menuOutsideWrapper").width() + correctPixels)});;
		if ( correctPixels == 35 ) {
			$("#contents").height( $(window).height() - 63 );
		}
		$("#cinWrp").fadeIn('fast');
	}
	
	this.initTinyMCE = function(){
		if (typeof $('textarea.tinyMce').tinymce != 'function') return;
		$('textarea.tinyMce').tinymce({
			// Location of TinyMCE script
			script_url : jsVars.rootUrlFiles+'public/admin/js/tiny_mce/tiny_mce.js',

			// General options
			theme : "advanced",
			plugins : "autolink,lists,pagebreak,style,layer,table,save,advhr,advimage,advlink,emotions,iespell,inlinepopups,insertdatetime,preview,media,searchreplace,print,contextmenu,paste,directionality,fullscreen,noneditable,visualchars,nonbreaking,xhtmlxtras,template,advlist",
			relative_urls: false,
			remove_script_host: false,

			// Theme options
			theme_advanced_buttons1 : "save,newdocument,|,bold,italic,underline,strikethrough,|,justifyleft,justifycenter,justifyright,justifyfull,styleselect,formatselect,fontselect,fontsizeselect",
			theme_advanced_buttons2 : "cut,copy,paste,pastetext,pasteword,|,search,replace,|,bullist,numlist,|,outdent,indent,blockquote,|,undo,redo,|,link,unlink,anchor,image,cleanup,help,code,|,insertdate,inserttime,preview,|,forecolor,backcolor",
			//theme_advanced_buttons3 : "tablecontrols,|,hr,removeformat,visualaid,|,sub,sup,|,charmap,emotions,iespell,media,advhr,|,print,|,ltr,rtl,|,fullscreen",
			//theme_advanced_buttons4 : "insertlayer,moveforward,movebackward,absolute,|,styleprops,|,cite,abbr,acronym,del,ins,attribs,|,visualchars,nonbreaking,template,pagebreak",
			theme_advanced_toolbar_location : "top",
			theme_advanced_toolbar_align : "left",
			theme_advanced_statusbar_location : "bottom",
			theme_advanced_resizing : true,

			// Example content CSS (should be your site CSS)
			//content_css : "css/content.css",

			// Drop lists for link/image/media/template dialogs
			template_external_list_url : "lists/template_list.js",
			external_link_list_url : "lists/link_list.js",
			external_image_list_url : "lists/image_list.js",
			media_external_list_url : "lists/media_list.js",

			// Replace values for the template plugin
			template_replace_values : {
				username : "Some User",
				staffid : "991234"
			}
		});
	}

	this.getIds = function(fldNameStr){
		var nameArray = fldNameStr.split('_');
		return {formId: nameArray[0].replace('form', ''), fieldId: nameArray[1].replace('field', '')};
	}
	
	this.delItem = function(itemId){
		this.render.showMessage({messageType: 'confirm', messageTitle: 'Изтриване', message: 'Потвърдете изтриването', 'z-index':80, titlebackground_color: '#ff6648'}, function(data){
			if (data) {
				$.post(jsVars.rootUrl+'admin/ajax/act/deleteItems', {item_id: itemId}, function(jsonData){
					if (typeof jsonData.errors != 'undefined') {
						tree.render.showSplashMessage(jsonData.errors.message, 5000);
					} else {
						admin.reloadListTable(admin.branchId);
					}		
				}, 'json');
			}
		});
	}
	
	this.cutStr = function(stringObj, length) {
		if (typeof stringObj != 'string') return '';
		if (stringObj.length < length) return stringObj;
		return stringObj.substr(0, length)+' ...';
	}
	
	this.showItemsList = function(branchId, formId){
		var _self = this;
		$("#cinWrp").hide();
		if (formId != null) {
			//this.formData = this.render.findData(jsVars.formsJson.forms, {searchProperty: 'form_id', searchValue: formId});
			this.formData = this.formsStore.getRecordBy("form_id", formId);
			$("#cinWrp").html('<div class="buttonRow"><button type="button" onclick="javascript:admin.showForm()">Добавяне</button></div>');
			//$("#cinWrp").html('<pre>'+JSON.stringify(this.formData, null, 4)+'</pre>');
		} else {
			$("#cinWrp").html('<div class="nodata">За този раздел няма добавена форма</div>');
			return;
		}
		var postObj = {branchID: branchId};
		this.loadItemsObj(postObj, function(itemJson){
			admin.renderListTable((itemJson != null)?itemJson.items:null);
			if (itemJson != null && itemJson.pages > 1) admin.render.printPaging({totalPages: itemJson.pages, pageLinksCount: 15, currentPage: 1, domContainer: $("#paging")});
			admin.branchId = branchId;
			_self.sizeContentsWrapper();
		});
	}
	
	this.reloadListTable = function(branchId){
		var postObj = {branchID: branchId, filters: {}};
		$(".filterFields").each(function(){
			if ($(this).val() != '') {
				var nameArray = $(this).attr("id").split('-');
				postObj.filters[nameArray[1]] = $(this).val();
			}
		});
		
		this.loadItemsObj(postObj, function(itemJson){
			$("#listTableBody").html(admin.renderListTableBody((itemJson != null)?itemJson.items:null));
			$("#paging").html('');
			if (itemJson != null && itemJson.pages > 1) admin.render.printPaging({totalPages: itemJson.pages, pageLinksCount: 15, currentPage: 1, domContainer: $("#paging")});
			admin.branchId = branchId;
		});
	}
	
	this.switchToPage = function(pageNum){
		//$("#listTableBody").html('');
		this.loadItemsObj({branchID: admin.branchId, currentPage: pageNum}, function(itemJson){
			$("#listTableBody").html(admin.renderListTableBody((itemJson != null)?itemJson.items:null));
			$("#listTableBody").sortable();
			if (itemJson != null && itemJson.pages > 1) admin.render.printPaging({totalPages: itemJson.pages, pageLinksCount: 15, currentPage: pageNum, domContainer: $("#paging")});
		});
	}
	
	this.loadItemsObj = function(parameters, callBack){
		if (typeof parameters.currentPage == 'undefined') parameters.currentPage = 1;
		$.post(jsVars.rootUrl+'admin/ajax/act/loadItems/branchId/'+parameters.branchID+'/cpage/'+parameters.currentPage, parameters, function(jsonData){
			callBack(jsonData);
		}, 'json');
	}
	
	this.toggleDisplayLargeText = function(domObj){
		var targetHeight = domObj.find(".innerWrapper").height();
		if (domObj.height() == 95)
			domObj.animate({height: targetHeight}, 500);
		else
			domObj.animate({height: 95}, 500);
	}
	
	this.renderListTableBody = function(itemJson){
		$("#listTableBody").html('');
		var html = '';
		var css = 'odd';
		if (itemJson != null) {
			for(i in itemJson) {
				//if (itemJson.items[i].item_details_json == null) continue;
				css = (css == 'odd')?'even':'odd';
				html += '<tr class="'+css+'" id="dataRow'+itemJson[i].id+'"><td style="text-align:center;">'+itemJson[i].id+'</td>';
				for(var f = 0; f < this.formData.fields.length; f++){
					if (this.formData.fields[f].field_shown.value == 0) continue;
					var fldKey = (this.formData.fields[f].field_key.value != "")?this.formData.fields[f].field_key.value:'form'+this.formData.fields[f].form_id.value+'_field'+this.formData.fields[f].field_id.value;
					var data = itemJson[i].lngdata[jsVars.defaultLanguage];
					html += '<td style="'+this.formData.fields[f].field_style.value+'" data-field="'+fldKey+'">';
					switch(this.formData.fields[f].field_type_id.value){
						case '13':
							html += (typeof data[fldKey] != 'undefined' && typeof this.dropDownListsDetails[this.formData.fields[f].field_option_id.value][jsVars.defaultLanguage][data[fldKey]] != 'undefined')?this.dropDownListsDetails[this.formData.fields[f].field_option_id.value][jsVars.defaultLanguage][data[fldKey]].list_item_name:'';
						break;
						case '11':
							html += (typeof data != 'undefined' && typeof data[fldKey] != 'undefined')?'<input type="checkbox" id="'+fldKey+itemJson[i].id+'" '+((data[fldKey] == 1)?'checked="checked"':'')+' />':'';
						break;
						case '6':
							if (typeof data[fldKey] != 'undefined')
								html += '<img src="'+jsVars.galleryUrl+'/adminlist/'+data[fldKey]+'" alt="" style="width:100px;" />';
						break;
						case '7':
							if (typeof data[fldKey] != 'undefined')
								html += '<a href="'+jsVars.galleryUrl+'/files/'+data[fldKey]+'" title="'+data[fldKey]+'" target="_blank">Uploaded file</a>';
						break;
						case '15':
							if (typeof data[fldKey] != 'undefined' && data[fldKey] != null ) {
								var mediaIds = data[fldKey];
								if ( typeof mediaIds == 'string'){
									mediaIds = [mediaIds];
								}
								
								for(var mNum = 0; mNum < mediaIds.length; mNum++ ) {
									var mediaId = parseInt( mediaIds[mNum] );
									if ( typeof data[fldKey+'_medialist'] != 'undefined' ) {
										var imageData = data[fldKey+'_medialist'][ mediaId ];
										var imgUrl = jsVars.galleryUrl+imageData.files[1];
									} else {
										var imgUrl = jsVars.publicUrl+'admin/images/no_image.jpg';
									}
									html += '<img src="'+imgUrl+'" alt="" />';
								}
							}
						break;
						case '3':
							html += '<div id="textContainer'+itemJson[i].id+'" onclick="admin.toggleDisplayLargeText($(this))" class="textFieldWrapper"><div class="innerWrapper">'+((typeof data != 'undefined' && data[fldKey] != null && typeof data[fldKey] != 'undefined')?data[fldKey]:'')+'</div></div>';
						break;
						default:
							if ( typeof data != 'undefined' && typeof data[fldKey] != 'undefined' ) {
								if (data[fldKey] === null && typeof data[fldKey] === "object") {
									html += '';
								} else {
									html += data[fldKey];
								}
							} else {
								html += '';
							}
					}
					html += '</td>';	
				}
				
				//<a href="javascript:;" onclick="javascript:admin.showFiltersForm('+itemJson[i].id+')" class="tbFilter"></a><br/>
				
				html += '<td class="w27"><a href="javascript:;" onclick="javascript:admin.showForm('+itemJson[i].id+')" class="tbEdit"></a><br/><a href="javascript:;" onclick="javascript:admin.delItem('+itemJson[i].id+')" class="tbDel"></a></td>';
				html += '</tr>';
			}
		} else 	
			html += '<tr><td colspan="'+this.fldCnt+'" class="nodata">Празен списък</td></tr>';
		return html;	
	}
	
	this.renderListTable = function(itemJson){
		var _self = this;

		var html = '<table class="listTable"><thead><tr>';
		this.fldCnt = 2;
		html += '<th style="width:15px;">ID</th>';
		for(i in this.formData.fields) {
			if (this.formData.fields[i].field_shown.value == '1') {
				html += '<th>'+this.formData.fields[i].field_name.value+'</th>';
				this.fldCnt++;
			}	
		}
		html += '<th></th></tr>';
		html += '<tr><td></td>';
		for(i in this.formData.fields) {
			if (this.formData.fields[i].field_shown.value == '0') continue;
			html += '<td>';
			if (this.formData.fields[i].field_type_id.value  == 1) {
				html += '<input type="text" style="width:100%; border:solid 1px #999; height:20px;" class="filterFields" id="filter-'+this.formData.fields[i].field_id.value+'">';
			}
			if (this.formData.fields[i].field_type_id.value  == 16) {
				html += '<button type="button" style="cursot:pointer;border:solid 1px #999; height:20px;" class="sortFixButton" data-fieldId="'+this.formData.fields[i].field_id.value+'">'+this.adminLang.getText('Подреждане')+'</button>';
			}
			html += '</td>';
		}
		html += '<td></td></tr>';
		html += '</thead><tbody id="listTableBody">';
		html += this.renderListTableBody(itemJson);
		html += '</tbody>';
		html += '</table>';

		$("#cinWrp").append(html);
		$("#listTableBody").sortable({
			opacity: 0.7,
			tolerance: "pointer",
			scrollSensitivity: 140,
			axis:"y",
			placeholder: "sortable-placeholder",
			helper: "clone",
			update: function( event, ui ){
				var postJson = {
					treeId: admin.branchId,
					newPosition: ui.item.index() + 1,
					itemId: ui.item.attr("id").replace("dataRow", "")
				}
				$.post(jsVars.rootUrl+'admin/ajax/act/updateSortOrder/', postJson, function(jsonData){
					$("#listTableBody tr").each(function(){
						$(this).find("td[data-field='"+jsonData.sortField+"']").text( $(this).index() + 1 );
					});
				}, 'json');
			},
			start: function(event, ui){
				ui.item.show();
				ui.item.find("td").each(function(){
					ui.helper.find("td").eq( $(this).index() ).width( $(this).width() );
				});
				ui.item.hide();
			}
		});
		$(".filterFields").keyup(function(event){
			if(event.keyCode == 13) admin.reloadListTable(admin.branchId);
		});

		$(".sortFixButton").click(function(){
			var postJson = {
				treeId: admin.branchId
			}
			$.post(jsVars.rootUrl+'admin/ajax/act/fixSortOrder/', postJson, function(jsonData){
					$("#listTableBody tr").each(function(){
						$(this).find("td[data-field='"+jsonData.sortField+"']").text( $(this).index() + 1 );
					});
					_self.render.showSplashMessage(_self.adminLang.getText('Сортирането е поправено.'), 5000);
				}, 'json');
		});
	}
	
	this.showFileDialog = function(inputId){
		$('#'+inputId).click();
	}
	
	this.switchDescLangs = function(langKey){
		$("li[id^='lang_']").removeClass('current');
		$("#lang_"+langKey).addClass('current');
		$("div[id^='langWrapper']").hide();
		$("#langWrapper_"+langKey).show();
	}
	
	this.removeFieldDuplicates = function(xObj) {
		xObj.next().remove();
		xObj.prev().remove();
		xObj.prev().remove();
		xObj.remove();
	}
	
	this.addFieldDuplicates = function(groupId, langKey){
		var ghtml = '';
		$(".fieldsContainer-"+langKey).find("input[id^=form][id$='-1']").each(function(){
			ghtml += '<div class="fieldWrapper mb5px">';
			var fieldIdArray = $(this).attr('id').split('-');
			ghtml += '<input id="'+fieldIdArray[0]+'-'+langKey+'-'+admin.groupedFieldsCnt[langKey]+'" type="text" value="" style="'+$(this).attr('style')+'" name="formdata['+langKey+']['+fieldIdArray[0]+']['+admin.groupedFieldsCnt[langKey]+']" rel="'+fieldIdArray[0]+'">';
			ghtml += '</div>';
		});
		admin.groupedFieldsCnt[langKey]++;
		ghtml += '<a href="javascript:;" class="delBtn fr" onclick="admin.removeFieldDuplicates($(this))"></a>';
		ghtml += '<br class="c" />';
		$(".fieldsContainer-"+langKey+' .fieldsGroupWrapper').append(ghtml);
	}
	
	this.showForm = function(itemId){
		this.render.toggleOverlay();
		var formWindow = this.render.toggleContentsWrapper({width:740, top:30, height:'auto'});
		if (typeof itemId != 'undefined') {
			this.loadData('loadItems', {item_id: itemId}, function(jsonData){
				admin.renderForm(formWindow.find("div[id^='innerWrapper']"), jsonData.items[0], jsonData.thumbSize);
			});
		} else this.renderForm(formWindow.find("div[id^='innerWrapper']"));

		$("#dialogXButton").click(admin.closeForm);
		$("#UIButtonsCancel").click(admin.closeForm);
		if (typeof itemId == 'undefined') {
			$("#UIButtonsSave").html('Добави')
		} else {
			$("#UIButtonsCopy").show();
		}
		$("#UIButtonsSave").click(admin.postItemData);
		$("#UIButtonsCopy").click(function(){
			$(".itemIdInput").remove();
			admin.postItemData();
		});
	}

	this.escapeHtml = function( text ) {
		var map = {
			'&': '&amp;',
			'<': '&lt;',
			'>': '&gt;',
			'"': '&quot;',
			"'": '&#039;'
		};

		return text.replace(/[&<>"']/g, function(m) { return map[m]; });
	}

	this.renderForm = function(domContainerObj, jsonData, thumbSizeId){
		var _self = this;
		var posprocessList = new Array();
		var dateFields = new Array();
		var cnt = 0;
		var html = '<form name="postForm" id="postForm" enctype="multipart/form-data" method="POST" target="postIframe" action="'+jsVars.rootUrl+'admin/postdata">';
		if (admin.render.countObj(jsVars.languagesJson) > 1) {
			html += '<ul class="tabsUl">';
			for(var i in jsVars.languagesJson) {
				html += '<li '+((cnt == 0)?'class="current"':'')+' id="lang_'+i+'"><a href="javascript:;" onclick="admin.switchDescLangs(\''+i+'\')">'+jsVars.languagesJson[i]+'</a></li>';
				cnt++;
			}
			html += '</ul>';
			cnt = 0;
		}

		var multipleVals = new Array();
		var formObjs = {};
		var allLangsObjs = {};
		var langList = [];
		var firstLang = false;
		for(var l in jsVars.languagesJson) {
			langList.push(l);
			if (typeof jsonData != 'undefined') var itemData = jsonData.lngdata[l];
			html += '<div id="langWrapper_'+l+'" class="langWrapper '+((cnt > 0)?'dn':'')+'">';
			html += '<input type="hidden" value="'+admin.branchId+'" name="formdata['+l+'][tree_id]" />';
			if (typeof jsonData != 'undefined') html += '<input type="hidden" value="'+jsonData.id+'" name="formdata['+l+'][id]" class="itemIdInput" />';
			for(var i in this.formData.fields) {
				var formField = this.formData.fields[i];
				var fldId = (formField.field_key.value != "")?formField.field_key.value:'form'+formField.form_id.value+'_field'+formField.field_id.value;
				//if (typeof this.formData.fields[i].groupStart.value != 'undefined' && this.formData.fields[i].groupStart.value) {
				//	html += '<div class="fieldsGroup fieldsContainer-'+l+'" id="fieldsGroup'+this.formData.fields[i].field_group.value+'-'+l+'"><div class="fieldsGroupWrapper">';
				//	this.inGroup = true;
				//}
				html += '<div class="fieldWrapper '+((this.inGroup)?'mb5px':'')+'">';
				var fldValue = '';
				if (typeof itemData != 'undefined' && typeof itemData[fldId] != 'undefined') {
					if (typeof itemData[fldId] == 'object') {
						fldValue = (itemData[fldId] != null)?itemData[fldId]:'';
						multipleVals.push(fldId);
					} else fldValue = itemData[fldId];
				}
				var groupNum = (this.inGroup)?'-'+formField.field_group.value:'';
				var groupName = (this.inGroup)?'['+formField.field_group.value+']':'';
				var fldName = 'formdata['+l+']['+fldId+']'+groupName;
				var fldStyle = (formField.field_style.value != '')?formField.field_style.value:'width:690px;';
				var fldIdText = fldId+'-'+l+groupNum;
				var excluded = {15: 'YES', 16: 'YES', 17: 'YES'};
				if ( !excluded[formField.field_type_id.value] ) {
					html += '<label for="'+fldIdText+'">'+formField.field_name.value+'</label> ';
				}
				switch(formField.field_type_id.value) {
					case '1':
						html += '<br /><input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" style="'+fldStyle+'" type="text" value="'+this.escapeHtml( fldValue )+'" />' ;
					break;
					case '5':
						html += '<br /><input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" style="width:145px;" type="text" value="'+this.escapeHtml( fldValue )+'" />' ;
					break;
					case '4':
						html += '<br /><input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" type="text" value="'+this.escapeHtml( fldValue )+'" />' ;
					break;
					case '3':
						html += '<br /><textarea id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" class="tinyMce">'+fldValue+'</textarea>' ;
					break;
					case '6':
						html += '<input id="'+fldIdText+'_current" type="hidden" value="'+this.escapeHtml( fldValue )+'" name="formdata['+l+']['+fldId+'_current]'+groupName+'" />';
						html += '<br /><input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" type="file" value="" style="display:none;" class="inputFileControl" />';
						html += '<input id="'+fldIdText+'_visible" class="inputFileNameShow" disabled="disabled" type="text" value="" style="width:500px;" />';
						if (fldValue != '') {
							html += '<img src="'+jsVars.galleryUrl+'/adminlist/'+fldValue+'" alt="" class="formImagePreview" id="imagePreview-'+l+'-'+fldId+'" />';
							html += '<a href="javascript:;" onclick="javascript:admin.removeCurrentImage(\''+fldId+'-'+l+'\')" class="removeCurrentImageButton" id="imageDelButton-'+l+'-'+fldId+'" title="Изтриване на текущата снимка"></a>';
						}	
						html += '<a href="javascript:;" onclick="javascript:admin.showFileDialog(\''+fldId+'-'+l+'\')" class="linkButton">Избор на снимка</a>';
					break;
					case '7':
						html += '<input id="'+fldIdText+'_current" type="hidden" value="'+this.escapeHtml( fldValue )+'" name="formdata['+l+']['+fldId+'_current]'+groupName+'" />';
						html += '<br /><input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" type="file" value="" style="display:none;" class="inputFileControl" />';
						html += '<input id="'+fldIdText+'_visible" class="inputFileNameShow" disabled="disabled" type="text" value="" />';
						if (fldValue != '') {
							html += '<a href="'+jsVars.galleryUrl+'/files/'+fldValue+'" id="fileLink-'+l+'-'+fldId+'" />'+fldValue+'</a>';
							html += '<a href="javascript:;" onclick="javascript:admin.removeCurrentfile(\''+fldId+'-'+l+'\')" class="removeCurrentImageButton" id="imageDelButton-'+l+'-'+fldId+'" title="Изтриване на текущия файл"></a>';
						}	
						html += '<a href="javascript:;" onclick="javascript:admin.showFileDialog(\''+fldId+'-'+l+'\')" class="linkButton">'+this.adminLang.getText('Избор на файл')+'</a>';
					break;
					case '8':
						html += '<br /><a href="javascript:;" onclick="javascript:admin.showImageManager(\''+fldId+'-'+l+'\')" class="linkButton">'+this.adminLang.getText('Избор на снимки')+'</a>';
						html += '<br class="c" /><div id="imagesListPreview_'+fldId+'-'+l+'" class="imageListContainer">';
						_self.mediaArray = new Array();
						if (fldValue != '') {
							html += '<ul>';
							for (var m in itemData['media']){
								if (itemData['media'][m] == null) continue;
								_self.mediaArray.push(m);
								html += '<li id="selectedListItem-'+m+'">';
								if (typeof itemData['media'][m].files != 'undefined') {
									var url = jsVars.galleryUrl+itemData['media'][m].files[thumbSizeId];
								} else {
									var url = 'http://img.youtube.com/vi/'+itemData['media'][m].media_link+'/default.jpg';
								}
								html += '<img src="'+url+'" alt="" />';
								html += '</li>';
							}
							html += '</ul>';
						}
						html += '</div>';
						html += '<input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" type="hidden" value="'+this.escapeHtml( fldValue )+'" />';
						posprocessList.push({fldtype: 8, fieldID: fldIdText, value: fldValue});
					break;
					case '9':
						html += '<br /><input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" type="text" value="'+this.escapeHtml( fldValue )+'" class="datePickerInput" style="width:120px;" />' ;
						dateFields.push(fldIdText);
					break;
					case '10':
						html += '<br /><select id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'"></select><div id="galleryPreview_'+fldId+'-'+l+'"></div>';
						posprocessList.push({fldtype: 10, fieldID: fldIdText, value: fldValue});
					break;
					case '11':
						html += '<input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" type="checkbox" '+((fldValue == 1)?'checked="checked"':'')+' style="vertical-align:middle;" />' ;
					break;
					case '12':
						html += '<input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" type="checkbox" '+((fldValue == 1)?'checked="checked"':'')+' style="vertical-align:middle;" />' ;
					break;
					case '13':
						html += this.render.renderSelect(this.dropDownListsDetails[this.formData.fields[i].field_option_id.value][l], 
									{	
										currentValue: fldValue,
										id: fldIdText, 
										name: fldName,
										rel: fldId,
										defaultValue: {value: 0, name: '---- '},
										keyCol: 'list_item_num', 
										nameCol: 'list_item_name', 
										style: 'width:400px;'
									}
								);
					break;
					case '14':
					case '15':
					case '16':
					case '17':
						var hkKey = formField.field_key.value+'-'+l+'-hackwrapper';
						html +='<div id="'+hkKey+'"></div>';
						formObjs[hkKey] = Pjs.newObject( 'Pjs.form.'+formField.js_object_name.value );
						if ( fldValue == "" && langList.length > 1 ) {
							var firstLangKey = hkKey.replace(l, langList[0]);
							fldValue = formObjs[firstLangKey].cValue;
						}
						formObjs[hkKey].setData( formField, l, fldValue, admin.branchId, jsVars.languagesJson );
						if ( formObjs[hkKey].initialLangSet && !firstLang && fldValue == "" ){
							allLangsObjs[formField.field_key.value] = formObjs[hkKey];
						}
					break;
				}
				html += '</div>';
				if (!this.inGroup) html += '<br class="c" />';
			}
			html += '</div>';
			firstLang = true;
			cnt++;
		}
		html += '</form><iframe style="display:none;" name="postIframe"></iframe>';
		domContainerObj.html(html);
		for( var o in formObjs ) {
			formObjs[o].render( $("#"+o) );
		}
		for( var o in allLangsObjs ) {
			allLangsObjs[o].setToAllLanguages();
		}

		for(var pId = 0; pId < posprocessList.length; pId++){
			switch(posprocessList[pId].fldtype){
				case 10:
					this.loadData('galleryList', {ctrlId: posprocessList[pId].fieldID, processId: pId}, function(jsonData, postObj){
						admin.render.fillSelect(jsonData, 
							{
								currentValue: (typeof posprocessList[postObj.processId] != 'undefined' && typeof posprocessList[postObj.processId].value != 'undefined')?posprocessList[postObj.processId].value:'', id: postObj.ctrlId, emptyValue: {value: 0, listname: 'Изберете галерия'},
								keyCol: 'id', nameCol: 'gallery_title', cssClass:'imgSetsDropDown', selectObj: $("#"+postObj.ctrlId)
							}
						);
						if (typeof posprocessList[postObj.processId] != 'undefined' && typeof posprocessList[postObj.processId].value != 'undefined' && posprocessList[postObj.processId].value != '') { 
							admin.loadData('loadMediaItems', {tree_id: posprocessList[postObj.processId].value, mId:0, fsId: 2}, function(jsonData){
								admin.renderGalleryItemsList(jsonData, $("#galleryPreview_"+posprocessList[postObj.processId].fieldID),2);
							});
						}	
					});
					$("#"+posprocessList[pId].fieldID).change(function(){
						var fieldId = $(this).attr('id');
						admin.loadData('loadMediaItems', {tree_id: $(this).val(), mId:0, fsId: 2}, function(jsonData){
							admin.renderGalleryItemsList(jsonData, $("#galleryPreview_"+fieldId),2);
						});
					});
				break;
				case 8:
					var container = $("#imagesListPreview_"+posprocessList[pId].fieldID);
					container.find("li").click(function(){
						_self.removeMediaItem($(this));
					});
				break;
			}
		}

		for(var i = 0; i < dateFields.length; i++) $("#"+dateFields[i]).datepicker({dateFormat:'yy-mm-dd'});
		$('.inputFileControl').on('change', function(){ $("#"+$(this).attr('id')+"_visible").val($(this).val()); });
		$(".removeCurrentImageButton").hover(function(){
			var nameArray = $(this).attr("id").split('-');
			$("#imagePreview-"+nameArray[1]+'-'+nameArray[2]).show();
		}, function(){
			var nameArray = $(this).attr("id").split('-');
			$("#imagePreview-"+nameArray[1]+'-'+nameArray[2]).hide();
		});
		this.initTinyMCE();
		this.correctWindowSize(domContainerObj);
	}
	
	this.loadGalleryList = function(branchId, callBack){
		$.post(jsVars.rootUrl+'admin/ajax/act/loadGalleryItems/branchId/'+branchId, function(jsonData){
			callBack(jsonData);
		}, 'json');
	}

	this.showMediaList = function(branchId){
		var _self = this;
		$("#treeid").val(branchId);
		admin.loadGalleryList(branchId, function(data){
			_self.renderMediaList(data);
		});
	}
	
	this.showFileDialogue = function(){
		$("#fileFldPopup").click();
	}
	
	this.showImageManager = function(fieldId) {
		var _self = this;
		_self.mediaField = fieldId;
		var cont = '<div id="imagesManagerTreeOutsideWrapper" style="height:92%; position:absolute; width:250px;"><div id="imagesManagerTree" style="float:left; overflow-x:hidden; height:100%; width:100%;"></div></div>';
		cont += '<div id="imagesManagerImagesList" style="float:right; height:92%; background:#efefef; overflow:auto;"></div>';
		cont += '<div style="position:absolute; padding:5px; bottom:0; height:20px; left:0; right:0; border: solid 1px #ccc" id="buttonsWrapper">';
		cont += '<form id="postFormPopUp" action="'+jsVars.rootUrlFiles+'admin/addmedia" target="uploadIframePopUp" method="POST" enctype="multipart/form-data" name="postForm">';
		cont += '<input name="fileFld1" type="file" id="fileFldPopup" class="dn" /><input name="tree_id" type="hidden" id="treeid" /><input name="callback" type="hidden" value="" />';
		cont += '</form>';
		cont += '<span style="float:left; padding:2px 5px 0 5px; font-weight:bold;">'+this.adminLang.getText('Добави:')+'</span>';
		cont += '<button onclick="javascript:admin.showFileDialogue()" class="fl">'+this.adminLang.getText('Снимка')+'</button>';
		cont += '<button onclick="javascript:gallery.addVideoItem(\'youtube\', $(this))" class="fl">'+this.adminLang.getText('Видео от Youtube')+'</button>';
		cont += '<div id="uploadPreloaderPopUp" class="preloader20x20 dn fl"></div>';
		cont += '</div>';
		cont += '<iframe name="uploadIframePopUp" id="uploadIframePopUp" class="dn"></iframe>'; 
			
		var popupwindow = $.showPopUpWindow({
			width: 'auto',
			height:'auto',
			contents: cont,
			events:{
				onSaveClick: function(el){
					_self.fillMediaListPreview();
					el.closeWindow();
				},
				afterRender: function(el){
					_self.popupTree = new treeManager('gallery_tree');
					_self.popupTree.gallery = true;
					_self.popupTree.popupWindow = true;
					_self.popupTree.instanceVar = 'admin.popupTree';
					_self.popupTree.init({
						container: $("#imagesManagerTree"), 
						expandedLevels: 3, 
						afterRender: function(){

						}
					});
					_self.popupTree.clickMethod = 'admin.showMediaList';
					var containerHeight = el.windowInnerWrapper.height() - (el.windowButtonsWrapper.height() + 15);
					$("#imagesManagerTreeOutsideWrapper, #imagesManagerImagesList").css({height: containerHeight});
					
					$("#imagesManagerTreeOutsideWrapper").resizable({ handles: "e", resize: function(){
						$("#imagesManagerImagesList").css({width: el.windowInstance.width() - ($("#imagesManagerTreeOutsideWrapper").width() + 5)});
					}});
					$("#imagesManagerImagesList").css({width: el.windowInstance.width() - ($("#imagesManagerTreeOutsideWrapper").width() + 5)});
					
					$("#fileFldPopup").on('change', function(){
						if ($("#treeid").val() != '') {
							$("#postFormPopUp").submit();
							$("#uploadPreloaderPopUp").removeClass("dn");
						} else _self.render.showSplashMessage(this.adminLang.getText('Моля изберете галерия.'), 5000);
					});
				}
			}
		});
	}
	
	this.uploadComplete = function(newImage){
		if (typeof newImage.error != 'undefined') {
			this.render.showSplashMessage(newImage.error.error_msg, 5000);
		} else {
			if (typeof newImage.youtubeKey != 'undefined') {
				 var html =  '<div class="mediaItemPopUp" id="mediaItem-'+newImage.id+'">';
				 html += '<span id="greenCheckmark"></span>';
				 html += '<a href="javascript:;" onclick="javascript:youtubeObj.playVideo(\''+newImage.youtubeKey+'\')" class="playVideo"></a>';
				 html += '<a href="javascript:;" onclick="javascript:gallery.delMedia('+newImage.id+')" class="delMediaBtn"></a><img src="http://img.youtube.com/vi/'+newImage.youtubeKey+'/default.jpg" alt="" />';
				 html += '<p class="imageTitle"><span>без заглавие</span></p></div>';
				 html += '<div class="mediaButtonsWrapper"><a href="javascript:;" class="imgSizes" onclick="javascript:gallery.showSizesPopup('+newImage.id+', $(this))"></a></div>';
				 html += '<input type="hidden" value="'+newImage.youtubeKey+'" class="youtube" />';
				 html += '</div>';
			} else {
				var html = '<div class="mediaItemPopUp dn" id="mediaItem-'+newImage.id+'">';
				html += '<span id="greenCheckmark"></span>';
				html += '<a href="javascript:;" onclick="javascript:gallery.delMedia('+newImage.id+')" class="delMediaBtn"></a><img src="'+jsVars.galleryUrl+newImage.adminThumbnail.file_dir+'/'+newImage.adminThumbnail.file_name+'" alt="" />';
				html += '<p class="imageTitle"><span>без заглавие</span></p>';
				html += '<input type="hidden" value="'+newImage.adminThumbnail.file_dir+'/'+newImage.adminThumbnail.file_name+'" class="youtube" />';
				html += '</div>';
				$("#imagesManagerImagesList .nodata").remove();
			}
			$("#imagesManagerImagesList").prepend(html);
			$("#mediaItem-"+newImage.id).fadeIn("slow");
			$("#mediaItem-"+newImage.id).click(function(){
				admin.addMediaToList($(this));
			});
		}	
		$("#uploadPreloaderPopUp").addClass("dn");
	}

	this.renderMediaList = function(jsonData){
		if (!jsonData) {
			$("#imagesManagerImagesList").html('<div class="nodata">Тази галерия е празна</div>');
		} else {
			var html = '';
			for(var i in jsonData){
				switch(jsonData[i].media_type) {
				 case 'video/youtube':
					 html += '<div class="mediaItemPopUp" id="mediaItem-'+jsonData[i].id+'">';
					 html += '<span id="greenCheckmark"></span>';
					 html += '<a href="javascript:;" onclick="javascript:youtubeObj.playVideo(\''+jsonData[i].media_link+'\')" class="playVideo"></a>';
					 html += '<a href="javascript:;" onclick="javascript:gallery.delMedia('+jsonData[i].id+')" class="delMediaBtn"></a><img src="http://img.youtube.com/vi/'+jsonData[i].media_link+'/default.jpg" alt="" />';
					 html += '<p class="imageTitle">'+((jsonData[i].media_title == '')?'<span>без заглавие</span>':jsonData[i].media_title)+'</p>';
					 html += '<div class="mediaButtonsWrapper"><a href="javascript:;" class="imgSizes" onclick="javascript:gallery.showSizesPopup('+jsonData[i].id+', $(this))"></a></div>';
					 html += '<input type="hidden" value="'+jsonData[i].media_link+'" class="youtube" />';
					 html += '</div>';
				 break;
				 default:
					 for(var f in jsonData[i].files) {
						if ( jsonData[i].files[f].is_set_id == 0 ) {
							var fileData = jsonData[i].files[f];
							break;
						}	
					}
					html += '<div class="mediaItemPopUp" id="mediaItem-'+jsonData[i].id+'">';
					html += '<span id="greenCheckmark"></span>';
					html += '<a href="javascript:;" onclick="javascript:gallery.delMedia('+jsonData[i].id+')" class="delMediaBtn"></a><img src="'+jsVars.galleryUrl+fileData.file_dir+'/'+fileData.file_name+'" alt="" />';
					html += '<p class="imageTitle">'+((jsonData[i].media_title == '' || jsonData[i].media_title == null )?'<span>без заглавие</span>':jsonData[i].media_title)+'</p>';
					html += '<div class="mediaButtonsWrapper"><a href="javascript:;" class="imgSizes" onclick="javascript:gallery.showSizesPopup('+jsonData[i].id+', $(this))"></a></div>';
					html += '<input type="hidden" value="'+fileData.file_dir+'/'+fileData.file_name+'" class="image" />'; 
					html += '</div>';
				}
			}
			$("#imagesManagerImagesList").html(html);
			$(".imgSizes").click(function(e){
				e.stopPropagation();
			});
			$(".mediaItemPopUp").click(function(){
				admin.addMediaToList($(this));
			});
		}
	}
	
	this.addMediaToList = function(mediaEl){
		var _self = this;
		mediaEl.toggleClass("selected");
		var mediaId = mediaEl.attr("id").split('-')[1];
		if (mediaEl.hasClass("selected") && $.inArray(mediaId, this.mediaArray) == -1) {
			this.mediaArray.push(mediaId);
		} else {
			this.mediaArray.splice($.inArray(mediaId, this.mediaArray));
		}
		$("#"+_self.mediaField).val(this.mediaArray.join());
	}
	
	this.fillMediaListPreview = function(){
		var _self = this;
		var container = $("#imagesListPreview_"+_self.mediaField);
		container.html('');
		var	html = '<ul>';
		$(".mediaItemPopUp.selected").each(function(){
			var mediaId = $(this).attr("id").split('-')[1];
			var thumbLink = $(this).find("input").hasClass("youtube")?'http://img.youtube.com/vi/'+$(this).find("input").val()+'/default.jpg':jsVars.galleryUrl+$(this).find("input").val();
			html += '<li id="selectedListItem-'+mediaId+'"><img src="'+thumbLink+'" alt="" /></li>';
		});
		html += '</ul>';
		container.html(html);
		container.find("li").click(function(){
			_self.removeMediaItem($(this));
		});
	}
	
	this.removeMediaItem = function(el){
		var _self = this;
		var mediaId = el.attr("id").split('-')[1];
		_self.mediaArray.splice($.inArray(mediaId, _self.mediaArray));
		el.parent().parent().parent().find("input").val(_self.mediaArray.join());
		el.remove();
	}

	this.removeCurrentImage = function(fieldId){
		this.render.showMessage({messageType: 'confirm', messageTitle: 'Изтриване на снимка', message: 'Желаете ли да изтриете текущата снимка', 'z-index':180, titlebackground_color: '#ff6648'}, function(data){
			if (data) {
				var nameArray = fieldId.split('-');
				$("#"+fieldId+"_current").val('');
				$("#imageDelButton-"+nameArray[1]+"-"+nameArray[0]).remove();;
			}
		});
	}
	
	this.correctWindowSize = function(domContainerObj){
		domContainerObj.parent().css({height: $(window).height()-100});
		domContainerObj.css({height: $(window).height()-120});
	}
	
	this.renderGalleryItemsList = function(jsonData, containerObj, fileSizeid){
		containerObj.html('');
		var html = '';
		for(var i in jsonData){
			switch(jsonData[i].media_type){
				case 'video/youtube':
					html += '<div class="mediaItemPreview"><img src="http://img.youtube.com/vi/'+jsonData[i].media_link+'/default.jpg" alt="" /></div>';
				break;
				default:
				html += '<div class="mediaItemPreview"><img src="'+jsVars.galleryUrl+jsonData[i].files[fileSizeid].file_dir+'/'+jsonData[i].files[fileSizeid].file_name+'" alt="" /></div>';
			}
		}
		containerObj.html(html);
		if (html != '') containerObj.addClass('galleryPreviewWrapper'); else containerObj.removeClass('galleryPreviewWrapper');
	}
	
	this.postItemData = function(){
		$("#postForm").submit();
	}
	
	this.closeForm = function() {
		admin.render.toggleContentsWrapper();
		admin.render.toggleOverlay();
	}
	
	this.loadData = function(dataKey, postObj, callBack){
		if (typeof postObj == 'function') {
			callBack = postObj;
			postObj = {};
		}	
		$.post(jsVars.rootUrl+'admin/ajax/act/'+dataKey, postObj, function(jsonData){
			admin[dataKey] = jsonData;
			if (typeof callBack != 'undefined') callBack(jsonData, postObj);
		}, 'json');
	}
	/*
	this.showMediaList = function(branchId){
		clearTimeout(tree.timeOutHandle);
		delete tree.timeOutHandle;
		this.loadGalleryList(branchId, function(jsonData){
			admin.renderMediaList(jsonData);
		})
	}
	
	this.renderMediaList = function(jsonData){
		if (!jsonData) {
			$("#mediaListWrapper").html('<div class="nodata">Тази галерия е празна</div>');
		}
	}
	*/
	this.setLoginDialog = function() {
		var top = (($(window).height()-$(".loginForm").height())/2)-50;
		$(".loginForm").css({'margin-top': top});
		$(window).resize(function(){
			var top = (($(window).height()-$(".loginForm").height())/2)-50;
			$(".loginForm").css({'margin-top': top});
		});
		
		$("#tryLoginBtn").click(function(){
			admin.tryLogin($("#username").val(), $("#userpassword").val());
		});
		
		$("#tryLoginBtn, #username, #userpassword").keydown(function(event){
			if(event.keyCode==13) admin.tryLogin($("#username").val(), $("#userpassword").val());
		});
		
		$("#username").focus();
	}
	
	this.objlen = function(obj){
		var cnt = 0;
		for (i in obj) cnt++;
		return cnt;
	}

	this.showErrors = function(errDOMObj, errJSON) {
		errDOMObj.html('');
		for(i in errJSON){
			errDOMObj.append('<p>'+errJSON[i]+'</p>');
		}
	}
	
	this.tryLogin = function(user, pass){
		if (user.length == 0 || pass.length == 0) {
			admin.showErrors($("#errorsWrapper"), [this.adminLang.getText('Моля въведете потребителско име и парола!')]);
			return;
		}
		$.post(jsVars.rootUrl+'admin/ajax/act/trylogin', {username: user, password: this.sha1(pass)}, function(jsonData){
			if (typeof jsonData.errors != 'undefined')
				admin.showErrors($("#errorsWrapper"), jsonData.errors);
			else 
				document.location.href = jsVars.rootUrl+'admin/home';
		}, 'json');
	}
	
	this.sha1 = function(s){
	
		function rotate_left(n,s) {
			var t4 = ( n<<s ) | (n>>>(32-s));
			return t4;
		};
 
		function lsb_hex(val) {
			var str="";
			var i;
			var vh;
			var vl;
	 
			for( i=0; i<=6; i+=2 ) {
				vh = (val>>>(i*4+4))&0x0f;
				vl = (val>>>(i*4))&0x0f;
				str += vh.toString(16) + vl.toString(16);
			}
			return str;
		};
 
		function cvt_hex(val) {
			var str="";
			var i;
			var v;
	 
			for( i=7; i>=0; i-- ) {
				v = (val>>>(i*4))&0x0f;
				str += v.toString(16);
			}
			return str;
		};

		function Utf8Encode(string) {
			string = string.replace(/\r\n/g,"\n");
			var utftext = "";
	 
			for (var n = 0; n < string.length; n++) {
	 
				var c = string.charCodeAt(n);
	 
				if (c < 128) {
					utftext += String.fromCharCode(c);
				}
				else if((c > 127) && (c < 2048)) {
					utftext += String.fromCharCode((c >> 6) | 192);
					utftext += String.fromCharCode((c & 63) | 128);
				}
				else {
					utftext += String.fromCharCode((c >> 12) | 224);
					utftext += String.fromCharCode(((c >> 6) & 63) | 128);
					utftext += String.fromCharCode((c & 63) | 128);
				}
	 
			}
	 
			return utftext;
		};
 
		var blockstart;
		var i, j;
		var W = new Array(80);
		var H0 = 0x67452301;
		var H1 = 0xEFCDAB89;
		var H2 = 0x98BADCFE;
		var H3 = 0x10325476;
		var H4 = 0xC3D2E1F0;
		var A, B, C, D, E;
		var temp;
 
		msg = Utf8Encode(s);
 
		var msg_len = msg.length;
 
		var word_array = new Array();
		for( i=0; i<msg_len-3; i+=4 ) {
			j = msg.charCodeAt(i)<<24 | msg.charCodeAt(i+1)<<16 |
			msg.charCodeAt(i+2)<<8 | msg.charCodeAt(i+3);
			word_array.push( j );
		}
 
		switch( msg_len % 4 ) {
			case 0:
				i = 0x080000000;
			break;
			case 1:
				i = msg.charCodeAt(msg_len-1)<<24 | 0x0800000;
			break;
	 
			case 2:
				i = msg.charCodeAt(msg_len-2)<<24 | msg.charCodeAt(msg_len-1)<<16 | 0x08000;
			break;
	 
			case 3:
				i = msg.charCodeAt(msg_len-3)<<24 | msg.charCodeAt(msg_len-2)<<16 | msg.charCodeAt(msg_len-1)<<8	| 0x80;
			break;
		}
 
		word_array.push( i );
	 
		while( (word_array.length % 16) != 14 ) word_array.push( 0 );
	 
		word_array.push( msg_len>>>29 );
		word_array.push( (msg_len<<3)&0x0ffffffff );

		for ( blockstart=0; blockstart<word_array.length; blockstart+=16 ) {
	 
			for( i=0; i<16; i++ ) W[i] = word_array[blockstart+i];
			for( i=16; i<=79; i++ ) W[i] = rotate_left(W[i-3] ^ W[i-8] ^ W[i-14] ^ W[i-16], 1);
	 
			A = H0;
			B = H1;
			C = H2;
			D = H3;
			E = H4;
	 
			for( i= 0; i<=19; i++ ) {
				temp = (rotate_left(A,5) + ((B&C) | (~B&D)) + E + W[i] + 0x5A827999) & 0x0ffffffff;
				E = D;
				D = C;
				C = rotate_left(B,30);
				B = A;
				A = temp;
			}
	 
			for( i=20; i<=39; i++ ) {
				temp = (rotate_left(A,5) + (B ^ C ^ D) + E + W[i] + 0x6ED9EBA1) & 0x0ffffffff;
				E = D;
				D = C;
				C = rotate_left(B,30);
				B = A;
				A = temp;
			}
	 
			for( i=40; i<=59; i++ ) {
				temp = (rotate_left(A,5) + ((B&C) | (B&D) | (C&D)) + E + W[i] + 0x8F1BBCDC) & 0x0ffffffff;
				E = D;
				D = C;
				C = rotate_left(B,30);
				B = A;
				A = temp;
			}
	 
			for( i=60; i<=79; i++ ) {
				temp = (rotate_left(A,5) + (B ^ C ^ D) + E + W[i] + 0xCA62C1D6) & 0x0ffffffff;
				E = D;
				D = C;
				C = rotate_left(B,30);
				B = A;
				A = temp;
			}
	 
			H0 = (H0 + A) & 0x0ffffffff;
			H1 = (H1 + B) & 0x0ffffffff;
			H2 = (H2 + C) & 0x0ffffffff;
			H3 = (H3 + D) & 0x0ffffffff;
			H4 = (H4 + E) & 0x0ffffffff;
	 
		}
 
		var temp = cvt_hex(H0) + cvt_hex(H1) + cvt_hex(H2) + cvt_hex(H3) + cvt_hex(H4);
		return temp.toLowerCase();
	}
	
	this.renderFilters = function(jsonData){
		var html = '';
		for(var g in jsonData) {
			html += '<fieldset class="fieldSetClass">';
			if (jsonData[g].group_name != null)	html += '<legend>'+jsonData[g].group_name+'</legend>';
			for(var f = 0; f < jsonData[g].filters.length; f++){
				html += '<div class="filterItem"><input type="checkbox" '+((jsonData[g].filters[f].checked == 1)?'checked="checked"':'')+' id="filter-'+jsonData[g].filters[f].filter_id+'" class="filterChecks" /> <label for="filter-'+jsonData[g].filters[f].filter_id+'" class="filterLabels">'+jsonData[g].filters[f].filter_name+'</label></div>';
			}
			html += '</fieldset>';
		}
		return html;
	}
	
	this.showFiltersForm = function(itemId){
		admin.currentItemId = itemId;
		this.render.toggleOverlay();
		var formWindow = this.render.toggleContentsWrapper({width:740, top:30, height:'auto'});
		this.loadData('filters', {storage_id: itemId}, function(jsonData){
			formWindow.find("div[id^='innerWrapper']").html(admin.renderFilters(jsonData));
		});
		$("#dialogXButton").click(admin.closeForm);
		$("#UIButtonsCancel").click(admin.closeForm);
		$("#UIButtonsSave").click(admin.postFiltersData);
	}
	
	this.postFiltersData = function(){
		var postObj = {storageId: admin.currentItemId, filters: new Array()};
		$("input.filterChecks").each(function(){
			if ($(this).is(":checked")) {
				var nameArray = $(this).attr("id").split('-');
				postObj.filters.push(nameArray[1]);
			}
		});
		$.post(jsVars.rootUrl+'admin/ajax/act/saveItemFilters/', postObj, function(jsonData){
			admin.closeForm();
		});
	}
	
	this.showGMapsLocator = function(gMapBtn, fldKey){
		if (typeof google == 'undefined')
			this.render.loadjscssfile('https://maps.googleapis.com/maps/api/js?key=AIzaSyBv1xTbJ79WSyXqEksqxJAAbQCl6MttD6g&sensor=true&callback=gMapsCallback', 'js');
		$("body").append('<div id="gmapsContainer"><div id="gMaps"></div><div style="float:right"><button type="button" onclick="javascript:admin.closeGmapChooser()">Затвори</button></div></div>');
		$("#gmapsContainer").css({
			position: 'absolute',  width: 800, height: 400, background: '#ffffff', 'z-index': 100, left: ($(window).width()-800)/2,
			top: ($(window).height()-400)/2, 'box-shadow': '0 0 6px #000000'
		});
		$("#gMaps").css({width: 800, height: 370});
		if (typeof google != 'undefined')
			admin.initGmap();
		this.gMapsKey = fldKey;
	}
	
	this.updateMarker = function(map, latlng){
		if (typeof this.marker == 'undefined')
			this.marker = new google.maps.Marker({
				  position: latlng,
				  map: map
			});
		else	
			this.marker.setPosition(latlng);
		$("#"+this.gMapsKey+"_lat").val(latlng.lat());	
		$("#"+this.gMapsKey+"_lng").val(latlng.lng());	
	}
	
	this.closeGmapChooser = function(){
		$("#gmapsContainer").remove();
		delete this.marker;
	}

	this.initGmap = function(){
		var latlng = new google.maps.LatLng(42.593533, 25.356445);
		var markerSet = false;
		if ($("#"+this.gMapsKey+"_lat").val() != '' && $("#"+this.gMapsKey+"_lng").val()) {
			var latlng = new google.maps.LatLng($("#"+this.gMapsKey+"_lat").val(), $("#"+this.gMapsKey+"_lng").val());
			markerSet = true;
		}

		var mapOptions = {
			zoom: 7,
			center: latlng,
			panControl: false,
			zoomControlOptions: {
				style: google.maps.ZoomControlStyle.SMALL
			},
			streetViewControl: false
		};
		map = new google.maps.Map(document.getElementById('gMaps'), mapOptions);
		if (markerSet) this.updateMarker(map, latlng);
		google.maps.event.addListener(map, 'click', function(e) {
			admin.updateMarker(map, e.latLng);
		});
	}

	this.clearDbStep = function(step) {
		var _self = this;
		$.post(jsVars.rootUrl+'admin/ajax/act/resetDataBase/', {startStep:step}, function(jsonData){
			if (jsonData.nextStep == 0) {
				$(".clearDBPreloader").hide();
			} else {
				_self.clearDbStep(jsonData.nextStep);
				$("#clearDbSteps").html(jsonData.nextStep);
			}	
		}, 'json');
	}

	this.startClearDB = function(domObj, step){
		var _self = this;
		if (typeof step == 'undefined') step = 1; 
		this.render.showMessage({messageType: 'confirm', messageTitle: this.adminLang.getText('Изтриване на базата данни'), message: this.adminLang.getText('Всички данни от базата ще бъдат изтрити'), 'z-index':180, titlebackground_color: '#ff6648'}, function(data){
			if (data) {
				$(".clearDBPreloader").show();
				_self.clearDbStep(step);
			}
		});
	}

	this.startDBFix = function(domObj){
		var _self = this;
		this.render.showMessage({messageType: 'confirm', messageTitle: this.adminLang.getText('Промени по базата данни'), message: this.adminLang.getText('Необходимите по базата данни ще бъдат направени'), 'z-index':180, titlebackground_color: '#ff6648'}, function(data){
			if (data) {
				domObj.closest("tr").find(".fixDBPreloader").show();
				_self.applyDbQuery( domObj );
			}
		});
	}

	this.startDefaultDataFix = function(domObj){
		var _self = this;
		this.render.showMessage({messageType: 'confirm', messageTitle: this.adminLang.getText('Данни по подразбиране'), message: this.adminLang.getText('Да се поправят ли данните по подразбиране'), 'z-index':180, titlebackground_color: '#ff6648'}, function(data){
			if (data) {
				var preloader = domObj.closest("tr").find(".fixDBPreloader");
				preloader.show();
				$.post(jsVars.rootUrl+'admin/ajax/act/fixDefaultData/', {}, function(jsonData){
					if ( jsonData.result == 'ok' ) {
						document.location.href = document.location.href;
					} else {
						_self.render.showAdminSplashMessage($(".mainMenu"), 'Грешка при поправката на данните по подразбиране.', 'error');
					}
					preloader.hide();
				}, 'json');
			}
		});
	}

	this.applyDbQuery = function( domObj ){
		var _self = this;
		$.post(jsVars.rootUrl+'admin/ajax/act/fixDataBase/', {}, function(jsonData){
			if (jsonData.result == 'ok' && jsonData.queriesleft < 2) {
				domObj.closest("tr").find(".fixDBPreloader").hide();
				document.location.href = document.location.href;
			} else {
				_self.applyDbQuery();
				$("#fixDbSteps").html( jsonData.queriesleft - 1 );
			}
		}, 'json');
	}
}

var admin = new adminObj();
$(document).ready(function(){
	admin.loadData('dropDownListsDetails');
	admin.initAdmin();
});

function getIframeResultItem(jsonString) {
	admin.closeForm();
	admin.showItemsList(jsonString.tree_id, jsonString.form_id);
	for(var l in jsVars.languagesJson) admin.groupedFieldsCnt[l] = 2;
}

function gMapsCallback(){
	admin.initGmap();
}

function getIframeResultMedia(jsonString) {
	admin.uploadComplete(jsonString);
}