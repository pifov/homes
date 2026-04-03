var renderObjects = function (varName){
	this.varRef = varName;
	this.overlay = {opacity: '0.6', 'background-color':'#000', position: 'absolute', top:0, left:0, 'z-index': 50};
	this.contentsWrapper = {'background-color':'#fff', position: 'absolute', left:40, 'z-index': 100, border: '1px solid #aaa', 'box-shadow': '0 0 6px #000', padding: '20px 10px'};
	this.images = {
		xbtnBlack: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAYAAAByDd+UAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAt5JREFUeNq8Vu9LU2EUPo4xiDHHAj820QYDU1GCmmPop4ZTMIogQehDJP4HRmMwgoFCf4AYfepTAylK5kQhSMZag6WofRgshbBPQXOOEcganXN538vxdnd/LOiBB/aee97nuffdufecrplYDCxgCHkHeQt5CTki4nvIX8ht5Ju3GxsHZkJdJoZksoQMgjWUkQk0XrNr6Ee+Qo5BZ/iInEXjb1YMJ5CvkZdlwOv1QjgSgVA4DB6PB/r6+5X48dER1Ot1KOTzkM/loFarcZ2fyLto+sHIkMy2kC4ZeDg/D7HpaXC5XIaP1Gw2IZvJwIvVVR4+R0a5KTfsQ35C9tDC090NTxIJuDY4aOssvxwewlIqBfWzMxn6gbyJpse0cLDcl9zsKW6ya0agPbSXNAR6hDZww3vIiAw+jsfhaiAAnYL2kgZD5PbUFHmAUwRS8sqjhQUYGh5WMzFR/Y3Homugl0MapMX+U/JYc4hCCcpqpAJpBy5sFJMgLdIUCGLuBBlOykgUC8jpdBoeFzcwMlOOD7WiF9+CSQd/uUdGR//apHeMZKRnpper0RwjwwG5uuL3695pu//OSo5Gc4AM1UN2u922Bc2uaTS9DvjPIEP1A9hoNGxVqJVrGs2aQ7QUBd9PTmwLmuVoNMtkmJOrz6WSJSH6z9pVrxZ7u7t8mSPDTbnaymah1WpZrkaz6iWtTewgDNvyCZVjpX6WvZhgWo1GpqTFemQZc9/TZ+U3Mik6PDxfWQF/b6/6Pe30HTzY31e0GJK8W6SRRXnl2fIyfK1UOi592ksaDEW8qbS2H86JZgm101NIYvOlZmoXtIf2kgZrwHPafkigR5oVY4HSseOLi5BZXzctJFkglEt7WLc/F8NUxdYQ5fP5IDI+DjdCId0hqlgoQG5nB6rVqu0hSiIgxoJ/GRMf8CdTW1abDZQYRt4XndrqvFERg3C6bY80EUgLXkfOmIz679CoZHZHfwQYAGGXKr/JcT9xAAAAAElFTkSuQmCC'
	}
	
	this.setDefaults = function(key, paramsObj) {
		if (typeof paramsObj == 'undefined') {
			if (typeof this[key] == 'undefined') return {};
			return this[key];
		}

		var obj = paramsObj;
		for(i in this[key]) {
			if (typeof obj[i] == 'undefined')
				obj[i] = this[key][i];
		}

		return obj;
	}
	
	this.renderTable = function(jsonData, paramsObj){
		if (paramsObj == undefined) {paramsObj = {};}
		var tablecss = (paramsObj.tablecss != undefined)?' class="'+paramsObj.tablecss+'"':'';
		var tableid = (paramsObj.tableid != undefined)?' id="'+paramsObj.tableid+'"':'';
		var tablestyle = (paramsObj.tablestyle != undefined)?' style="'+paramsObj.tablestyle+'"':'';
		var html = '<table'+tablecss+tableid+tablestyle+'>';
		var rowCss = ['odd', 'even'];
		if (jsonData.colgroup != undefined) {
			html += '<colgroup>';
			for (i in jsonData.colgroup.columns) {
				html += '<col';
				if (jsonData.colgroup.columns[i].style != undefined){html += ' style="'+jsonData.colgroup.columns[i].style+'"';}
				if (jsonData.colgroup.columns[i].css != undefined){html += ' class="'+jsonData.colgroup.columns[i].css+'"';}
				html += '/>'
			}
			html += '</colgroup>';
		}

		if (jsonData.tablehead != undefined) {
			html += '<tr>';
			for (i in jsonData.tablehead.columns) {
				html += '<th';
				if (jsonData.tablehead.columns[i].style != undefined){html += ' style="'+jsonData.tablehead.columns[i].style+'"';}
				if (jsonData.tablehead.columns[i].css != undefined){html += ' class="'+jsonData.tablehead.columns[i].css+'"';}
				html += '>'+jsonData.tablehead.columns[i].title+'</th>';
			}
			html += '</tr>';
		}
		
		if (jsonData.tablebody != undefined) {
			for (r = 0; r <= jsonData.tablebody.length; r++) {
				if (jsonData.tablebody[r] == undefined) {continue;}
				html += '<tr class="'+rowCss[Math.floor(r%2==0)]+'"'+((paramsObj.rowid != undefined)?' id="'+paramsObj.rowid.prefix+jsonData.tablebody[r][paramsObj.rowid.key]:'')+'"'+((paramsObj.rowonclick != undefined)?' onclick="javascript:'+paramsObj.rowonclick:'')+'">';
				for (i in jsonData.tablebody[r]) {
					if (jsonData.colgroup != undefined && jsonData.colgroup.columns[i] == undefined){
						continue;
					} else {
						if (jsonData.tablehead != undefined && jsonData.tablehead.columns[i] == undefined){
							continue;
						}
					}
					html += '<td>'+((jsonData.tablebody[r][i] != null)?jsonData.tablebody[r][i]:'')+'</td>';
				}
				html += '</tr>';
			}
		}	
		html += '</table>';
		return html;
	}
	
	this.renderSelect = function(optionsObj, paramsObj) {
		var html = '<select name="formData['+paramsObj.name+']" '+((typeof paramsObj.id != 'undefined')?paramsObj.id:paramsObj.name)+'>';	
		for(i in optionsObj) {
			html += '<option value="'+optionsObj[paramsObj.keyCol]+'"'
			html += ((typeof paramsObj.currentValue != 'undefined'&&paramsObj.currentValue == optionsObj[paramsObj.keyCol])?'selected="selected"':'')+'>';
			html += paramsObj.nameCol;
			html += '</option>';
		}
		html += '</select>';
	}
	
	this.fillSelect = function(optionsObj, paramsObj) {
		var html = '';	
		if (typeof paramsObj.emptyValue != 'undefined'){
			html += '<option value="'+paramsObj.emptyValue.value+'">'+paramsObj.emptyValue.listname+'</option>';
		}
		for(r in optionsObj) {
			html += '<option value="'+optionsObj[r][paramsObj.keyCol]+'"';
			html += ((typeof paramsObj.currentValue != 'undefined'&&paramsObj.currentValue == optionsObj[r][paramsObj.keyCol])?'selected="selected"':'')+'>';
			html += optionsObj[r][paramsObj.nameCol];
			html += '</option>';
		}
		if (typeof paramsObj.selectObj == 'undefined')
			return html;
		else
			paramsObj.selectObj.html(html);
	}
	
	this.createSimpleHTMLObject = function(paramsObj, appendToObj){
		var newElement = {};
		switch (paramsObj.elementType) {
			case 'input':
			case 'br':
				newElement = $('<'+paramsObj.elementType+' '+((typeof paramsObj.inputType != 'undefined')?'type="'+paramsObj.inputType+'"':'')+' />');
			break;
			default:
				newElement = $('<'+paramsObj.elementType+'></'+paramsObj.elementType+'>');
		}	
		
		
		if (typeof paramsObj.attr != 'undefined') newElement.attr(paramsObj.attr);
		if (typeof paramsObj.html != 'undefined') newElement.html(paramsObj.html);
		if (typeof paramsObj.css != 'undefined') newElement.css(paramsObj.css);
		if (typeof paramsObj.currentValue != 'undefined') newElement.val(paramsObj.currentValue);
		
		if (typeof appendToObj != 'undefined') { 
			newElement.appendTo(appendToObj);
			return newElement;
		} else 
			return {jqueryObj: newElement};
	}
	
	this.toggleOverlay = function(paramsObj) {
		paramsObj = this.setDefaults('overlay', paramsObj);
		if ($("#UIoverlay"+paramsObj['z-index']).length > 0) {
			$("#UIoverlay"+paramsObj['z-index']).remove();
			return null;
		}
		
		paramsObj['width'] = $(window).width();
		paramsObj['height'] = $(document).height();
		
		$("body").append('<div id="UIoverlay'+paramsObj['z-index']+'"></div>');
		$(window).resize(function(){
			$("#UIoverlay"+paramsObj['z-index']).css('width', $(window).width());
		});
		$("#UIoverlay"+paramsObj['z-index']).css(paramsObj);
	}
	
	this.toggleContentsWrapper = function(paramsObj){
		paramsObj = this.setDefaults('contentsWrapper', paramsObj);
		if ($("#UIcontents"+paramsObj['z-index']).length > 0) {
			$("#UIcontents"+paramsObj['z-index']).remove();
			return null;
		}
		if (typeof paramsObj.width == 'undefined') 
			paramsObj['width'] = $(window).width()-120;
		else {
			paramsObj.left = ($(window).width() - paramsObj.width)/2;
			if (paramsObj.left < 0) paramsObj.left = 0; 
		}	
		if (typeof paramsObj.height == 'undefined') 
			paramsObj['height'] = $(window).height()-120;
		paramsObj['top'] = $(document).scrollTop()+40;
		var html = '<div id="UIcontents'+paramsObj['z-index']+'">';
		html += '<a href="javascript:;" id="dialogXButton" title="Close window" style="position:absolute; background:#efefef; border:solid 1px #999; margin:-12px -16px 0 '+(paramsObj['width']-10)+'px; text-align:center; padding-top:1px; font-weight:bold; color:#666; width:20px; height:18px; border-radius:2px;">X</a>';
		html += '<div style="overflow:auto; margin-top:10px; height: '+(paramsObj.height-40)+'px; padding-right:4px;" id="innerWrapper"></div>';
		html += '<div class="UIbuttonsWrapper"><button type="button" style="display:none;" id="UIButtonsCopy">Copy</button><button type="button" id="UIButtonsSave">Save</button> <button type="button" id="UIButtonsCancel">Cancel</button></div>';
		html += '</div>';
		$("body").append(html);
		$("#UIcontents"+paramsObj['z-index']).css(paramsObj);
		$(window).resize(function(){
			var left = ($(window).width() - paramsObj.width)/2;
			if (left < 0) left = 0; 
			$("#UIcontents"+paramsObj['z-index']).css('left', left);
		});
		return $("#UIcontents"+paramsObj['z-index']);
	}
	
	this.showMessage = function(paramsObj, callBack){
		if ($("#msgBox").length > 0) {
			return;
		}
		if (paramsObj.messageType == undefined) { paramsObj.messageType = 'notice';}
		if (paramsObj == undefined) { paramsObj = {};}
		switch (paramsObj.messageType) {
			case 'notice':
				defaultParams = {boxbackground_color:'#f4eed7', titlebackground_color:'#bcd35f', titletext_color: '#000', message_color: '#502d16' };
				if (paramsObj.button == undefined){
					paramsObj.button = [{name: 'OK', retvalue: true}];
				}
			break;
			case 'confirm': 
				defaultParams = {boxbackground_color:'#f4eed7', titlebackground_color:'#bcd35f', titletext_color: '#000', message_color: '#502d16' };
				if (paramsObj.button == undefined){
					paramsObj.button = [{name: 'YES', retvalue: true}, {name: 'NO', retvalue: false}];
				}
			break;
		}
		
		for (i in defaultParams){
			if (paramsObj[i] == undefined) {
				paramsObj[i] = defaultParams[i];
			}
		}

		var html = '<div id="msgBox" style="background:'+paramsObj.boxbackground_color+'; display:none; position:absolute; padding:2px; border-radius:3px; border:solid 1px #292809; width:30px; height:30px; overflow:hidden; box-shadow: 0 0 5px #000; z-index: ">';
		html += '<h2 id="msgBoxTitleWrapper" style="background:'+paramsObj.titlebackground_color+'; padding:2px; display:none; font-weight:bold; font-size:16px; color:'+paramsObj.titletext_color+'">'+paramsObj.messageTitle+'</h2>';
		html += '<div id="msgBoxInnerWrapper" style="padding:20px; display:none; text-align:center; font-size:14px; font-weight:bold;">'+paramsObj.message+'</div>';
		html += '<div id="msgBoxButtonsWrapper" style="display:none; text-align:center">';
		for(i in paramsObj.button) {
			html += '<button id="msgBoxBtn'+paramsObj.button[i].retvalue+'">'+paramsObj.button[i].name+'</button>';
		}
		html += '</div></div>';
		$("body").prepend(html);
		
		preCallBack = function(btnObj, parentObj){
			$("#msgBox").remove();
			parentObj.toggleOverlay({'z-index': paramsObj['z-index']-10});
			callBack(eval(btnObj.attr("id").replace('msgBoxBtn', '')));
		}
		
		var thisObj = this;
		
		$("#msgBox button[id^='msgBoxBtn']").bind('click', function() { preCallBack($(this), thisObj); });
		this.toggleOverlay({'z-index': paramsObj['z-index']-10});
		$("#msgBox").css({left: ($(window).width()-30)/2, top: $(document).scrollTop()+(($(window).height()-30)/2)-100, 'z-index':paramsObj['z-index']}).show();
		$("#msgBox").animate({width: (paramsObj.message.length/2)*10, height:$("#msgBoxInnerWrapper").height()+30, left: ($(window).width()-(paramsObj.message.length/2)*10)/2, top: $(document).scrollTop()+(($(window).height()-($("#msgBoxInnerWrapper").height()+$("#msgBoxButtonsWrapper").height()))/2)-100}, function(){
			$("#msgBoxTitleWrapper").show();
			$("#msgBoxButtonsWrapper").show();
			$("#msgBoxInnerWrapper").fadeIn(200);
		});
	}
}