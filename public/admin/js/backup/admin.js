var adminObj = function(){

	this.render = new renderObjects();
	this.formData;
	this.inGroup = false;
	this.groupedFieldsCnt = {};
	
	this.initTinyMCE = function(){
		$('textarea.tinyMce').tinymce({
			// Location of TinyMCE script
			script_url : jsVars.rootUrlFiles+'public/admin/js/tiny_mce/tiny_mce.js',

			// General options
			theme : "advanced",
			plugins : "autolink,lists,pagebreak,style,layer,table,save,advhr,advimage,advlink,emotions,iespell,inlinepopups,insertdatetime,preview,media,searchreplace,print,contextmenu,paste,directionality,fullscreen,noneditable,visualchars,nonbreaking,xhtmlxtras,template,advlist",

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
						tree.render.showSpalshMessage(jsonData.errors.message, 5000);
					} else {
						$("#dataRow"+itemId).remove();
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
		clearTimeout(tree.timeOutHandle);
		delete tree.timeOutHandle;
		if (formId != null) {
			this.formData = this.render.findData(jsVars.formsJson.forms, {searchProperty: 'form_id', searchValue: formId});
			$("#cinWrp").html('<div class="buttonRow"><button type="button" onclick="javascript:admin.showForm()">Добавяне</button></div>');
			//$("#cinWrp").html('<pre>'+JSON.stringify(this.formData, null, 4)+'</pre>');
		} else {
			$("#cinWrp").html('<div class="nodata">За този раздел няма добавена форма</div>');
			return;
		}
		this.loadItems(branchId, function(itemJson){
			admin.renderListTable(itemJson);
			admin.branchId = branchId;
		});
	}
	
	this.renderListTable = function(itemJson){
		var html = '<table class="listTable"><thead><tr>';
		var fldCnt = 0
		html += '<th style="width:15px;">ID</th>';
		for(i in this.formData.fields) {
			if (this.formData.fields[i].field_shown == '1') {
				html += '<th>'+this.formData.fields[i].field_name+'</th>';
				fldCnt++;
			}	
		}
		html += '<th></th>';
		html += '</tr></thead>';
		html += '<tbody>';
		var css = 'odd';
		if (itemJson != null) {
			for(i in itemJson) {
				if (itemJson[i].item_details_json == null) continue;
				css = (css == 'odd')?'even':'odd';
				html += '<tr class="'+css+'" id="dataRow'+itemJson[i].id+'"><td style="text-align:center;">'+itemJson[i].id+'</td>';
				for(f in this.formData.fields){
					if (this.formData.fields[f].field_shown == 0) continue;
					var fldKey = 'form'+this.formData.fields[f].form_id+'_field'+this.formData.fields[f].field_id;
					var data = itemJson[i].item_details_json[jsVars.defaultLanguage];
					html += '<td style="'+this.formData.fields[f].field_style+'">';
					switch(this.formData.fields[f].field_type_id){
						case '11':
							html += (typeof data != 'undefined')?'<input type="checkbox" id="'+fldKey+itemJson[i].id+'" '+((data[fldKey] == 1)?'checked="checked"':'')+' />':'error';
						break;
						case '6':
							html += '<img src="'+jsVars.galleryUrl+'/adminlist/'+data[fldKey]+'" alt="" style="width:100px;" />';
						break;
						default:
						html += (typeof data != 'undefined' && typeof data[fldKey] != 'undefined')?this.cutStr(data[fldKey], 350):'';
						//this.cutStr(data[fldKey], 350)
					}
					html += '</td>';	
				}
				html += '<td class="w40"><a href="javascript:;" onclick="javascript:admin.showForm('+itemJson[i].id+')" class="tbEdit"></a><a href="javascript:;" onclick="javascript:admin.delItem('+itemJson[i].id+')" class="tbDel"></a></td>';
				html += '</tr>';
			}
		} else 	
			html += '<tr><td colspan="'+fldCnt+'" class="nodata">Празен списък</td></tr>';
		html += '</tbody>';
		html += '</table>';
		//if (itemJson)
		$("#cinWrp").append(html);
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
				admin.renderForm(formWindow.find("#innerWrapper"), jsonData);	
			});
		} else this.renderForm(formWindow.find("#innerWrapper"));
		$("#dialogXButton").click(admin.closeForm);
		$("#UIButtonsCancel").click(admin.closeForm);
		if (typeof itemId == 'undefined') $("#UIButtonsSave").html('Добави')
		$("#UIButtonsSave").click(admin.postItemData);
	}
	
	this.renderForm = function(domContainerObj, jsonData){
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
		for(var l in jsVars.languagesJson) {
			if (typeof jsonData != 'undefined' && typeof jsonData[0] != 'undefined' && typeof jsonData[0].item_details_json[l]) var itemData = jsonData[0].item_details_json[l];
			html += '<div id="langWrapper_'+l+'" '+((cnt > 0)?'class="dn"':'')+'>';
			html += '<input type="hidden" value="'+admin.branchId+'" name="formdata['+l+'][tree_id]" />';
			if (typeof jsonData != 'undefined') html += '<input type="hidden" value="'+jsonData[0].id+'" name="formdata['+l+'][id]" />';
			for(var i in this.formData.fields) {
				var fldId = 'form'+this.formData.fields[i].form_id+'_field'+this.formData.fields[i].field_id;
				
				if (typeof this.formData.fields[i].groupStart != 'undefined' && this.formData.fields[i].groupStart) {
					html += '<div class="fieldsGroup fieldsContainer-'+l+'" id="fieldsGroup'+this.formData.fields[i].field_group+'-'+l+'"><div class="fieldsGroupWrapper">';
					this.inGroup = true;
				}
				html += '<div class="fieldWrapper '+((this.inGroup)?'mb5px':'')+'">';
				var fldValue = '';
				if (typeof itemData != 'undefined' && typeof itemData[fldId] != 'undefined') {
					if (typeof itemData[fldId] == 'object') {
						fldValue = itemData[fldId][1][0];
						multipleVals.push(fldId);
					} else fldValue = itemData[fldId];
				}
				var groupNum = (this.inGroup)?'-'+this.formData.fields[i].field_group:'';
				var groupName = (this.inGroup)?'['+this.formData.fields[i].field_group+']':'';
				var fldName = 'formdata['+l+']['+fldId+']'+groupName;
				var fldStyle = (this.formData.fields[i].field_style != '')?this.formData.fields[i].field_style:'width:690px;';
				var fldIdText = fldId+'-'+l+groupNum;
				html += '<label for="'+fldIdText+'">'+this.formData.fields[i].field_name+'</label> ';
				switch(this.formData.fields[i].field_type_id) {
					case '1':
						html += '<br /><input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" style="'+fldStyle+'" type="text" value="'+fldValue+'" />' ;
					break;
					case '5':
						html += '<br /><input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" style="width:145px;" type="text" value="'+fldValue+'" />' ;
					break;
					case '4':
						html += '<br /><input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" type="text" value="'+fldValue+'" />' ;
					break;
					case '3':
						html += '<br /><textarea id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" class="tinyMce">'+fldValue+'</textarea>' ;
					break;
					case '6':
						html += '<input id="'+fldIdText+'_current" type="hidden" value="'+fldValue+'" name="formdata['+l+']['+fldId+'_current]'+groupName+'" />';
						html += '<br /><input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" type="file" value="" style="display:none;" class="inputFileControl" />';
						html += '<input id="'+fldIdText+'_visible" class="inputFileNameShow" style="width:590px;" disabled="disabled" type="text" value="" /> <a href="javascript:;" onclick="javascript:admin.showFileDialog(\''+fldId+'-'+l+'\')">Избор на снимка</a>';
					break;
					case '9':
						html += '<br /><input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" type="text" value="'+fldValue+'" class="datePickerInput" />' ;
						dateFields.push(fldIdText);
					break;
					case '10':
						html += '<br /><select id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'"></select><div id="galleryPreview_'+fldId+'-'+l+'"></div>';
						posprocessList.push({fldtype: 10, fieldID: fldIdText, value: fldValue});
					break;
					case '11':
						html += '<input id="'+fldIdText+'" rel="'+fldId+'" name="'+fldName+'" type="checkbox" '+((fldValue == 1)?'checked="checked"':'')+' style="vertical-align:middle;" />' ;
					break;
				}
				html += '</div>';
				if (!this.inGroup) html += '<br class="c" />';
				if (typeof this.formData.fields[i].groupEnd != 'undefined' && this.formData.fields[i].groupEnd) {
					html += '<br class="c" /></div><a href="javascript:;" onclick="admin.addFieldDuplicates('+this.formData.fields[i].field_group+', \''+l+'\')" class="greenPlus"></a><br class="c" /></div>';
					this.inGroup = false;
				}	
			}
			html += '</div>';
			cnt++;
		}
		html += '</form><iframe style="display:none;" name="postIframe"></iframe>';
		domContainerObj.html(html);

		var fieldsJson = {};
		for(var l in jsVars.languagesJson) {
			admin.groupedFieldsCnt[l] = 2;
			if (typeof fieldsJson[l] == 'undefined') fieldsJson[l] = {};
			if (typeof admin.groupedFieldsCnt[l] == 'undefined') admin.groupedFieldsCnt[l] = {};
			if (typeof jsonData != 'undefined' && typeof jsonData[0] != 'undefined' && typeof jsonData[0].item_details_json[l]) var itemData = jsonData[0].item_details_json[l];
			if (typeof itemData == 'undefined') continue;
			for (var i = 0; i < multipleVals.length; i++) {
				var fieldInfo = this.getIds(multipleVals[i]);
				var fieldData = this.render.findData(this.formData.fields, {searchProperty: 'field_id', searchValue: fieldInfo.fieldId});
				var html = '';
				var cnt = 0;
				for(var m in itemData[multipleVals[i]]){
					cnt++;
					if (cnt == 1) continue;
					if (typeof fieldsJson[l][m] == 'undefined') fieldsJson[l][m] = {};
					var fldkey = multipleVals[i]+'-'+l+'-'+m;
					var fldName = 'formdata['+l+']['+multipleVals[i]+']['+m+']';
					admin.groupedFieldsCnt[l] = parseInt(m);
					fieldsJson[l][m][multipleVals[i]] = '<div class="fieldWrapper mb5px"><input id="'+fldkey+'" type="text" value="'+itemData[multipleVals[i]][m][0]+'" style="width:145px" name="'+fldName+'" rel="'+multipleVals[i]+'"></div>';
				}
			}
			admin.groupedFieldsCnt[l]++;
		}
		
		for(var l in fieldsJson){
			for(var n in fieldsJson[l]){
				var html = ''
				for(var f in fieldsJson[l][n]){
					html += fieldsJson[l][n][f];
				}
				var fieldInfo = this.getIds(f);
				html += '<a href="javascript:;" class="delBtn fr" onclick="admin.removeFieldDuplicates($(this))"></a><br class="c" />';
				var fieldData = this.render.findData(this.formData.fields, {searchProperty: 'field_id', searchValue: fieldInfo.fieldId});
				$("#fieldsGroup"+fieldData.field_group+'-'+l+" .fieldsGroupWrapper").append(html);
			}
		}
		
		for(var i = 0; i < posprocessList.length; i++){
			switch(posprocessList[i].fldtype){
				case 10:
					this.loadData('galleryList', {ctrlId: posprocessList[i].fieldID}, function(jsonData, postObj){
						admin.render.fillSelect(jsonData, 
							{
								currentValue: (typeof posprocessList[i].value != 'undefined')?posprocessList[i].value:'', id: fldId, emptyValue: {value: 0, listname: 'Изберете галерия'},
								keyCol: 'id', nameCol: 'gallery_title', cssClass:'imgSetsDropDown', selectObj: $("#"+postObj.ctrlId)
							}
						);
						if (typeof posprocessList[i].value != 'undefined') { 
							admin.loadData('loadMediaItems', {tree_id: posprocessList[i].value, mId:0, fsId: 2}, function(jsonData){
								admin.renderGalleryItemsList(jsonData, $("#galleryPreview_"+posprocessList[i].fieldID),2);
							});
						}	
					});
					$("#"+posprocessList[i].fieldID).change(function(){
						admin.loadData('loadMediaItems', {tree_id: $(this).val(), mId:0, fsId: 2}, function(jsonData){
							admin.renderGalleryItemsList(jsonData, $("#galleryPreview_"+posprocessList[i].fieldID),2);
						});
					});
				break;
			}
		}

		for(i = 0; i < dateFields.length; i++) $("#"+dateFields[i]).datepicker({dateFormat:'yy-mm-dd'});
		$('.inputFileControl').on('change', function(){ $("#"+$(this).attr('id')+"_visible").val($(this).val()); });
		this.initTinyMCE();
		this.correctWindowSize(domContainerObj);
	}
	
	this.correctWindowSize = function(domContainerObj){
		console.log($(window).height());
		domContainerObj.parent().css({height: $(window).height()-100});
		domContainerObj.css({height: $(window).height()-120});
	}
	
	this.renderGalleryItemsList = function(jsonData, containerObj, fileSizeid){
		containerObj.html('');
		var html = '';
		for(var i in jsonData){
			html += '<div class="mediaItemPreview"><img src="'+jsVars.galleryUrl+jsonData[i].files[fileSizeid].file_dir+'/'+jsonData[i].files[fileSizeid].file_name+'" alt="" /></div>'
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
	
	this.loadItems = function(branchId, callBack){
		$.post(jsVars.rootUrl+'admin/ajax/act/loadItems/branchId/'+branchId, function(jsonData){
			callBack(jsonData);
		}, 'json');
	}
	
	this.loadData = function(dataKey, postObj, callBack){
		if (typeof postObj == 'function') {
			callBack = postObj;
			postObj = {};
		}	
		$.post(jsVars.rootUrl+'admin/ajax/act/'+dataKey, postObj, function(jsonData){
			callBack(jsonData, postObj);
		}, 'json');
	}
	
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
/*
	this.loadData = function(dataKey, callback){
		$.post(jsVars.rootUrl+'admin/ajax/act/'+dataKey, function(jsonData){
			callback(jsonData);
		}, 'json');
	}
*/	
	this.showErrors = function(errDOMObj, errJSON) {
		errDOMObj.html('');
		for(i in errJSON){
			errDOMObj.append('<p>'+errJSON[i]+'</p>');
		}
	}
	
	this.tryLogin = function(user, pass){
		if (user.length == 0 || pass.length == 0) {
			admin.showErrors($("#errorsWrapper"), ['Моля въведете потребителско име и парола!']);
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
	
	this.showErrorsInSplash = function(errorJson){
		debugger;
		var errors = '';
		if (typeof errorJson.length != 'undefined') {		
			errors = '<p>'+errorJson.join('</p><p>')+'</p>';
		} else if (typeof errorJson == 'string') {
			errors = errorJson;
		} else {
			errors += '<p>'+errorJson.error_msg+'</p>';
		}
		admin.render.showSplashMessage(errors, 4000);
		
	}
}

var admin = new adminObj();

function getIframeResult(jsonString) {
	admin.closeForm();
	admin.showItemsList(jsonString.tree_id, jsonString.form_id);
	for(var l in jsVars.languagesJson) admin.groupedFieldsCnt[l] = 2;
	//if (typeof jsonString.error != 'undefined') {
		//admin.showErrorsInSplash(jsonString.error);
	//}
	//$("#uploadPreloader").hide();
}