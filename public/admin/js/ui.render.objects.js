var renderObjects = function (varName){
	this.varRef = varName;
	this.overlay = {opacity: '0.6', 'background-color':'#000', position: 'fixed', top:0, left:0, 'z-index': 50};
	this.contentsWrapper = {'background-color':'#fff', position: 'absolute', left:40, 'z-index': 100, border: '1px solid #aaa', 'box-shadow': '0 0 6px #000', padding: '20px 10px'};
	this.errormessage = {css:{'background-color':'#FAC8C5', 'color':'#000', 'border': 'solid 1px #afafaf'}};
	this.activeTabs = {};
	
	this.imgData = {
		'greenCheck': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAAZiS0dEAP8A/wD/oL2nkwAAAAlwSFlzAAAN1wAADdcBQiibeAAAAAd0SU1FB9sMAQoDNM5v7ogAAAG8SURBVDjLY2AYAKBKtk4ODtYk+yS7NxzcHAkwMWZiNXMKcOZFd0dPNHEx5ZU3lvW+cezm09/ff58nxgBGbkHusqj2yA4lTWU2BgYGBgERQeYvnz+ZP770ZC0LAc3MQrICPdHtsTkSMhJwtUc2HHp7dMnxIAYGhgdMSIplGBgYchkYGGBiTLwSvB1BDcE5/BL8LN//fGf4/vs7w7EtR99vn7DTj4GB4TgDAwMDI1SxtLyLzD4ZZznly7MuTf90/0sJvwLvRP1s/RQOUS6IN/8zMNxZdfPJve0PAxkYGM7A/cfAwCAtYyO5QzNRW4eRmYnh26uvf67NuXpOJ13XmEOYE6r5P8Pddbef3t38wIuBgeESsh9ZGBgYOJjYmTlZmFkZeNh5GATkBFgkm6TMGKGO+/rzK8O1VVce3d/20IOBgeE6RiAxMDC8/3j/04Yf7795ShlKi0jxSTHwsfExcLNyM3z4/oHhwrxzNx/ufuzMwMBwB2soQ+mPnx5+3vz57UdPMQNxETl+OYa7b+4wnJh+/MKTw8/cGBgYnhCbXpSl7aRues3y/CdhLHoWGjMkA2VOEY6lDAwMEgxDAgAAcciJao3lk6IAAAAASUVORK5CYII=',
		'closeWindow': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAACNiR0NAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAYdJREFUeNqslb2ugkAQhQf8KaCgorCy4XF4BqkMhZhQaGdpTUlhxwNQ+zxUFFYWoILK9cx1CX+GRJlksou7++1h9rBKi8WCEEEQkGVZBX0Rr7XSa+3/A4BFUaAtvo33Wmb9DGtCB4FVoTINHOOuH/f7PcmyTM/nk9brNSmKQpPJhMds26bL5UK3240Oh0NtDNGpEDBJkrjveR6dTifK85wcx6EsyxiGjKKI0jTtV4jiIh+PB4MABQDKROL5fD7zBjUxXUAoud/vpRoAoES0SZLwHLzudDrtB2Licrlk4PV6LVOoc12XdF2n2WzGc3uBKDIWiFoJIPrYBBDAMKd6IB+BiM1mU1NVBW6324+26QSuVquyVkj0RQ0BRX1N0yxPvxfYhGGD3W7H6nDySLggjuOWbTqB4nTRwtiolWEYFIZh6dPRaMSwpm06fej7PpsWPqseAOJ4PJbKNE1r2Wb8yTbz+Zx3x4Lq5wWwqqq1sdZXMfT1NcgFKy5rfmVc3+9r/Ou/ANH/E2AAj+F52ZqVbuEAAAAASUVORK5CYII=',
		'editItem': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAltJREFUeNqEU19IU3EYPfduumG7d+1611qiDw7HyiwrpAg0jbCavkT1sKiHrKwkxKIiCMSXpMeeBtWL4aoF9VRGVNPCQKMkxsyQ0aDcrvtz87ZJa979ud1rJCw3/eB7+ME55zsfv+8QsVgMHo+nz2KxnGMYxoRVakGucDg85ff7Tzkcjk9wu919wWBQSiQSUiqVktLpdMH2vR+VIkP3pGQyKfE8L/l8PsHpdJrUVqu1m6Zp6HQ6EARRdDI3MYyqr4/B17XAbDZDFl1rNBqvknq93qDRaFYkvxl5i9bjZ6Cq34vItWZEQ0EoHK1WayMVAEmSRckdT97haWkF/PMkEkduYWvNNkyfbsL0+KjCW4Ep11n3MCYNFjzImXFobA6/hQjmW7sgHr0MqrJ6EVNUoPPRC4yXsCDEJHRCFHxpGW6MeOElKezv7EZlVdUiTv0/UZIknLjzGh80WujWZMHN8mDLVMiGvsNmNaJlV0MefpmD2wP9uM8ByZ8iwsEQ6Ow84v7PuFDD4Ep74zKneQ7SiQgOmwchGr7h4qt6MOtZ/IjOoHdPLboONBVcNU9AmHBhHZNCd8VDLMzGcf3jTtxs31iQrKy6JPDvUeK/C9BzyEwlcYyYRK3DAfu+gwXJSwLZv6XqudSPsplf6D3fAVV1OzZYmlFBqot+cSaTUTqh5jjuS3l5+ebmlu2osw2B2rRlxTApk+XMKKGCIAjP1IFA4CTLsp7G3Q20cp7xeLzoWedyOchuFwW8Xu/ztra2QUJOIVwul0l20UNR1I7V4iyKIi8PeWm32wdkPP4IMADreRRlC0WUTgAAAABJRU5ErkJggg==',
		'delItem': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAmpJREFUeNp8Uz9MGnEU/u44/lQpMdGSJk0NBQbLrOlkk0ITpdA2psapg9HEuDXp4OLG4NilUxOHzh3QBAMdtLY2sdUohkQaSUGKpASw4J8D4Q4O+n7X1NgA/SVveC/vfe/73n3HpebnkSwW8SmReNGl0w1rOM6E/7xqvZ6gePfY4Vi39faCW5+dRTSb3bb39Q1d1+txTasFz3Etg02KeqOBsizjrFpVIpnMHIG8Ej4nky/v9fcP3TWbYTYaoeF5cB22M5BqrcYYay5k2fd2Z+c1TxuHjTqdOhyORLDk90MslVSgqxGJRrEUCMBILG+aTOjSartpdpAnugYD0WZNR/E4jre28HVt7Z/Np2dn2A8GcbS7q+Z6jUbtR7Np4FmBaWa03V4vBlwupDY3EVpeVpvPRRGBxUVIBPJ0clKtcdTPZpgk4eomU3c3nKOjrAPx1VV8qFRwns+jSl/pwfQ07FZry12EdsdyjoxAT9e+2NiAlvKHMzO4Y7O1PSzfrlg4OUH+8BASaZUoT+zvk9xmW4AWBr8KBQRJs0xfgm3OpdMIr6wwA8EzPq7q7wiwvbeHaCgEhbQ7SbPFYoGFdEuKgm9U9xOLZxMTl564BGAOY4WfmQxKtOHR1BSsNPz33Xc6UZYkHMRiaq5Qf4PAGBehpig5Zk/msDGPB2DR5rndbjXYLUrUr/xZmhYoeUPefs7syRxmEISOPxIbYsMpOnJWFA/cAwNx4YnD8eV9LDZXkeUFAtELdPlO/4JC2xlIThS/p09Px1x2O7iiz4cfZJTjchkfE4lB6rvR7ADAgEly2Otw5G4R29s9PfgtwAAGrhesbzjEZAAAAABJRU5ErkJggg==',	
		'greenPlus': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAACNiR0NAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAehJREFUeNq0VM1KW0EU/mbu3GiqBrQoRVzYhZoX8BEsdNdHcNVVX6BQaHd9ga5Koe67LbirOwXdCBJQdBFsu1DSmOTm5v7MX8+kty5MrvcG9MA3M5wZvjnnzHyHdfU+JK4XA9nYjPSv50onHAVmjIVWBv0OGueHzw5al/OJc7s9we3cC87CbxUxV4P3lLy3e7lmrYK0HUiZYHH97FRj5dXN5UqTtigaZj9V2FKNowoGjyAI/r3gbBo+X8B01UOaynqKnx+IbIngC432mrExQnMChZ67H5OYoWTCMK7TcpnQIcI+lA2ILJiYjHHKyWOunsIDZslV4XZYL5Vbt89va0PkkjJXUzdSvQAuiqLQqnzAbuB4YBuJcHfnydiDd/0vtwflCJuN8VXI8xcSvv7YG3mUcf7ShF5OIF65AB/lUe7/zNVZW6DrO4ROdtQ7smBHP/f2+yCfjLqOTPVwviWM7Hmo0ZtRUg3b0iQa7nZSdNspjPb7WTRWXP25+JokgzdhX0JrSymUIKUjUhrctBK0W7Gp2PU98sZOw+LHTv3d6ubZ70EYbMWR8a35J6FCSRoOmfiRiOr7Jl4+Jte1I3WfIWwebXyh+TthPhN5WXPpuI7cIly5tchaTdsRE6b+i3wC01m60l3wV4ABAHIk3+/XOTF/AAAAAElFTkSuQmCC'	
	};	
	
	this.addLeadingZero = function(val) {
		return (val < 10)?'0'+val:val;
	}
	
	this.countObj = function(jsonObj) {
		var cnt = 0;
		for(var i in jsonObj) cnt++;
		return cnt;
	}
	
	this.findData = function(jsonObj, parameters){
		for(i in jsonObj){
			if (typeof jsonObj[i][parameters.searchProperty] != 'undefined' && jsonObj[i][parameters.searchProperty] == parameters.searchValue) return jsonObj[i];
		}
		return undefined;
	}
	
	this.dbDate = function(dateObj, parameters){
		var dateString = '';
		if (typeof parameters == 'undefined') parameters = {};
		if (typeof parameters.setTimeTo != 'undefined') {
			var timeParts = parameters.setTimeTo.split(':');
			dateObj.setHours((typeof timeParts[0] != 'undefined')?timeParts[0]:0,(typeof timeParts[1] != 'undefined')?timeParts[1]:0,(typeof timeParts[2] != 'undefined')?timeParts[2]:0,0); 
		}
		
		dateString = dateObj.getFullYear()+'-'+this.addLeadingZero(dateObj.getMonth()+1)+'-'+this.addLeadingZero(dateObj.getDate());
		if (typeof parameters.dateOnly != 'undefined' && !parameters.dateOnly)
			dateString += ' '+this.addLeadingZero(dateObj.getHours())+':'+this.addLeadingZero(dateObj.getMinutes())+':'+this.addLeadingZero(dateObj.getSeconds());
		
		return dateString;
	}

	this.switchTabs = function(paramsObj, callBack){
		if (this.activeTabs[paramsObj.prefix] == paramsObj.switchto) return;
		if ($("#"+paramsObj.prefix+"-"+paramsObj.addClass+"-activetab").length != 0) {
			$("#"+paramsObj.prefix+"-"+paramsObj.addClass+"-activetab").removeClass(paramsObj.addClass);
			$("#"+paramsObj.prefix+"-"+paramsObj.addClass+"-activetab").attr('id', '');
		}
		paramsObj.tabBtnObj.attr('id', paramsObj.prefix+'-'+paramsObj.addClass+'-activetab');
		paramsObj.tabBtnObj.addClass(paramsObj.addClass);
		if ($("#"+paramsObj.prefix+paramsObj.switchto).is(":visible")) {
			this.activeTabs[paramsObj.prefix] = paramsObj.switchto;
			return;
		}
		$("#"+paramsObj.prefix+this.activeTabs[paramsObj.prefix]).hide();
		$("#"+paramsObj.prefix+paramsObj.switchto).show();
		this.activeTabs[paramsObj.prefix] = paramsObj.switchto;
		if (typeof callBack != 'undefined') {
			callBack();
		}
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

		var colCount = 0;
		if (jsonData.tablehead != undefined) {
			html += '<tr>';
			for (i in jsonData.tablehead.columns) {
				html += '<th';
				if (jsonData.tablehead.columns[i].style != undefined){html += ' style="'+jsonData.tablehead.columns[i].style+'"';}
				if (jsonData.tablehead.columns[i].css != undefined){html += ' class="'+jsonData.tablehead.columns[i].css+'"';}
				html += '>'+jsonData.tablehead.columns[i].title+'</th>';
				colCount++;
			}
			html += '</tr>';
		}
		
		if (jsonData.tablebody != undefined||jsonData.tablebody) {
			for (r = 0; r <= jsonData.tablebody.length; r++) {
				if (jsonData.tablebody[r] == undefined) {continue;}
				
				html += '<tr class="'+rowCss[Math.floor(r%2==0)]+'"'+((paramsObj.rowid != undefined)?' id="'+paramsObj.rowid.prefix+jsonData.tablebody[r][paramsObj.rowid.key]:'')+'"'+((paramsObj.rowonclick != undefined)?' onclick="javascript:'+paramsObj.rowonclick+'"':'')+' '+((paramsObj.rowondblclick != undefined)?' ondblclick="javascript:'+paramsObj.rowondblclick+'"':'')+'>';	
				for (i in jsonData.tablehead.columns) {
					
					if (jsonData.colgroup != undefined && jsonData.colgroup.columns[i] == undefined){
						continue;
					} else {
						if (jsonData.tablehead != undefined && jsonData.tablehead.columns[i] == undefined){
							continue;
						}
					}

					html += '<td '+((typeof jsonData.tablehead.columns[i].cellStyle != 'undefined')?'style="'+jsonData.tablehead.columns[i].cellStyle+'"':'')+'>';
					if (typeof jsonData.tablehead.columns[i].type != 'undefined') {
						switch (jsonData.tablehead.columns[i].type) {
							case 'checkImage':
								html += ((jsonData.tablebody[r][i] != null&&jsonData.tablebody[r][i] > 0)?'<img src="'+this.imgData.greenCheck+'" alt="" />':''); 
							break;
							case 'rowTools':
								for(t=0;t<=jsonData.tablehead.columns[i].toolsOptions.length-1;t++) {
									html += '<a href="';
									var partialHtml = '';
									if (typeof jsonData.tablehead.columns[i].toolsOptions[t].linkBase != 'undefined') {
										partialHtml += jsonData.tablehead.columns[i].toolsOptions[t].linkBase;
										for(o in jsonData.tablehead.columns[i].toolsOptions[t].linkParams) {
											partialHtml+= '&'+jsonData.tablehead.columns[i].toolsOptions[t].linkParams[o]+'='+jsonData.tablebody[r][jsonData.tablehead.columns[i].toolsOptions[t].linkParams[o]];
										}
									}
									if (partialHtml != '') { 
										html += partialHtml;
										partialHtml = '';
									}	
									
									if (typeof jsonData.tablehead.columns[i].toolsOptions[t].jsEvent != 'undefined') {
										partialHtml += 'javascript:;" onclick="javascript:'+jsonData.tablehead.columns[i].toolsOptions[t].jsFunction+'(';
										var params = '';
										for(o in jsonData.tablehead.columns[i].toolsOptions[t].linkParams) {
											if (params != '') params += ',';
											params += jsonData.tablebody[r][jsonData.tablehead.columns[i].toolsOptions[t].linkParams[o]];
										}
										partialHtml += params+')';
									}
									if (partialHtml != '') { 
										html += partialHtml;
										partialHtml = '';
									}
									
									html += '"><img src="'+this.imgData[jsonData.tablehead.columns[i].toolsOptions[t].buttonType]+'" alt="" /></a>';
									
									
								}
							break;
							default:
								html += ((jsonData.tablebody[r][i] != null)?jsonData.tablebody[r][i]:'');
						}
					} else
						if (typeof jsonData.tablehead.columns[i].substituteList != 'undefined')
							html += ((jsonData.tablebody[r][i] != null)?jsonData.tablehead.columns[i].substituteList[jsonData.tablebody[r][i]]:'');
						else 
							html += ((jsonData.tablebody[r][i] != null)?jsonData.tablebody[r][i]:'');
					html += '</td>';
				}
				html += '</tr>';
			}
		} else {
			html += '<tr><td colspan="'+colCount+'" style="padding:40px 0; text-align:center; color:#999; font-size:15px; font-weight:bold;">Empty List</td></tr>';
		}	
		html += '</table>';
		return html;
	}
	
	this.renderSelect = function(optionsObj, paramsObj) {
		var html = '<select '+((typeof paramsObj.cssClass != 'undefined')?'class="'+paramsObj.cssClass+'"':'')+' '+((typeof paramsObj.name != 'undefined')?'name="'+paramsObj.name+'"':'')+' '+((typeof paramsObj.id != 'undefined')?'id="'+paramsObj.id+'"':'')+'>';	
		if (typeof paramsObj.defaultValue != 'undefined') html += '<option value="'+paramsObj.defaultValue.value+'">'+paramsObj.defaultValue.name+'</option>';
		for(i in optionsObj) {
			if (typeof optionsObj[i].childs != 'undefined') {
					html += '<optgroup label="'+optionsObj[i].branch_name+'">';
					for(var c in optionsObj[i].childs) {
						html += '<option value="'+optionsObj[i].childs[c].id+'"';
						html += ((typeof paramsObj.currentValue != 'undefined'&&paramsObj.currentValue == optionsObj[i].childs[c].id)?'selected="selected"':'')+'>';
						html += optionsObj[i].childs[c].branch_name;
						html += '</option>';
					}
					html += '</optgroup>';
			} else {
				html += '<option value="'+((typeof optionsObj[i].branch_name == 'undefined')?optionsObj[i][paramsObj.keyCol]:optionsObj[i].branch_name)+'"';
				html += ((typeof paramsObj.currentValue != 'undefined'&&paramsObj.currentValue == optionsObj[i][paramsObj.keyCol])?'selected="selected"':'')+'>';
				html += (typeof optionsObj[i].branch_name == 'undefined')?optionsObj[i][paramsObj.nameCol]:optionsObj[i].branch_name;
				html += '</option>';
			}	
		}
		html += '</select>';
		return html;
	}
	
	this.fillSelect = function(optionsObj, paramsObj) {
		var html = '';	
		if (typeof paramsObj.emptyValue != 'undefined'){
			html += '<option value="'+paramsObj.emptyValue.value+'">'+paramsObj.emptyValue.listname+'</option>';
		}
		for(r in optionsObj) {
			html += '<option value="'+optionsObj[r][paramsObj.keyCol]+'"';
			html += ((typeof paramsObj.currentValue != 'undefined'&&paramsObj.currentValue == optionsObj[r][paramsObj.keyCol])?' selected="selected"':'')+'>';
			html += optionsObj[r][paramsObj.nameCol];
			html += '</option>';
		}
		if (typeof paramsObj.selectObj == 'undefined')
			return html;
		else
			paramsObj.selectObj.html(html);
	}
	
	this.showErrorMessage = function(domObj, paramsObj){
		paramsObj = this.setDefaults('errormessage', paramsObj);
		if (typeof paramsObj.position == 'undefined') paramsObj.position = 'inside';
		if (typeof paramsObj.message == 'undefined') paramsObj.message = 'An error accurred.';
		switch(paramsObj.position) {
			case 'inside':
				domObj.css(paramsObj.css);
				domObj.val(paramsObj.message);
				domObj.bind('focus', function(){
					domObj.css(paramsObj.normalCss);
					domObj.val('');
				});
			break;
		}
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
		return $("#UIoverlay"+paramsObj['z-index']);
	}
	
	this.hideContentsWrapperPreloader = function(domObj){
		domObj.find("#innerWrapper").css({background: 'none'});	
	}
	
	this.showAdminSplashMessage = function(container, message, type, timeToStay){
		if ($("#splashMessageWrapper").length > 0) {
			$("#splashMessageWrapper").fadeOut('fast', function(){
				$("#splashMessageWrapper").remove();
			});
			return;
		}
		
		if (typeof timeToStay == 'undefined') timeToStay = 4000;
		switch(type){
			case 'success':
				var style = 'adminMessageSuccess';
			break;
			case 'error':
				var style = 'adminMessageError';
			break;
			case 'note':
				darkColor = '#F4F154';
				lightColor = '#FBFAB3';
			break;
			default:
				darkColor = '#7BEBE9';
				lightColor = '#B9FBFA';
		}
		
		container.append('<div id="splashMessageWrapper" class="adminMessage">'+message+'</div>');
		$("#splashMessageWrapper").css({'height': container.height()-12, 'width': container.width()-2});
		$("#splashMessageWrapper").addClass(style);
		
		$("#splashMessageWrapper").click(function(){
			if (typeof window.timoutHandle != 'undefined') clearTimeout(window.timoutHandle);
			$("#splashMessageWrapper").remove();
		});

		$("#splashMessageWrapper").fadeIn('fast', function(){
			window.removeSplash = function(){
				$("#splashMessageWrapper").fadeOut('fast', function(){
					$("#splashMessageWrapper").remove();
				});
			};
			window.timoutHandle = setTimeout('window.removeSplash()', timeToStay);
		});
		
	}
	
	this.showSplashMessage = function(message, timeToStay){
		if (typeof timeToStay == 'undefined') timeToStay = 4000;
		if ($("#splashMessageWrapper").length > 0) {
			$("#splashMessageWrapper").fadeOut('fast', function(){
				$("#splashMessageWrapper").remove();
			});
			return;
		}
		$("body").append('<div id="splashMessageWrapper" style="z-index:10000; position:absolute; font-weight:bold; font-size:15px; display:none; box-shadow:0 0 5px #666; width:400px; background:#fefefe; border:solid 3px #777; padding:10px; text-align:center;">'+message+'</div>');
		$("#splashMessageWrapper").css({top: (($(window).height() - $("#splashMessageWrapper").height())/2)+$(document).scrollTop(), left: ($(window).width() - $("#splashMessageWrapper").width())/2}).fadeIn('fast', function(){
			window.removeSplash = function(){
				$("#splashMessageWrapper").fadeOut('fast', function(){
					$("#splashMessageWrapper").remove();
				});
			};
			window.timoutHandle = setTimeout('window.removeSplash()', timeToStay);
		});
		$("#splashMessageWrapper").click(function(){
			if (typeof window.timoutHandle != 'undefined') clearTimeout(window.timoutHandle);
			$("#splashMessageWrapper").remove();
		});
	}
	
	this.showErrors = function(errObj, domObj){
		if (typeof domObj == 'undefined') domObj = $("#messageField");
		domObj.html('');
		for (i in errObj.errors){
			if (i != 'searchrules_id') {
				$("#pairs-"+i).removeClass('dataError').addClass('dataError');
			}
			for (k = 0; k <= errObj.errors[i].length-1; k++){
				domObj.append('<p>'+errObj.errors[i][k]+'</p>');
			}
		}
	}
	
	this.showInfoWindow = function(){
		var paramsObj = this.setDefaults('contentsWrapper', paramsObj);
		var html = '<div id="popupWindow"></div>';
		$("body").append(html);
		$("#popupWindow").css(paramsObj);
	}
	
	this.toggleContentsWrapper = function(paramsObj){
		paramsObj = this.setDefaults('contentsWrapper', paramsObj);
		if ($("#UIcontents"+paramsObj['z-index']).length > 0) {
			$("#UIcontents"+paramsObj['z-index']).remove();
			return null;
		}
		var preloaderCss = '';
		if (typeof paramsObj.showpreloader != 'undefined'&&paramsObj.showpreloader)
			preloaderCss = 'background: url(\'images/pairlist_preloader.gif\') center center no-repeat;';
			
		if (typeof paramsObj.width == 'undefined') 
			paramsObj.width = $(window).width()-100;
		else if ( paramsObj.width == 'auto' )  {
			paramsObj.left = 30;
			paramsObj.width = $(window).width() - 60;
		} else {
			paramsObj.left = ($(window).width() - paramsObj.width)/2;
			if (paramsObj.left < 0) paramsObj.left = 0; 
		}	
		
		if (typeof paramsObj.height == 'undefined') {
			paramsObj.height = $(window).height() - 120;
		} else if (paramsObj.height == 'auto') {
			paramsObj.height = $(window).height() - 120;
		}		
		paramsObj['top'] = $(document).scrollTop()+40;
		var html = '<div id="UIcontents'+paramsObj['z-index']+'">';
		html += '<a href="javascript:;" id="dialogXButton" title="Close window" style="position:absolute; top:4px; right:4px; width:20px; height:20px; background-image: url('+this.imgData.closeWindow+');"></a>';
		html += '<div id="innerWrapper'+paramsObj['z-index']+'" style="overflow: auto;"></div>';
		html += '<div class="UIbuttonsWrapper">';
		html += '<div id="errorsWrapper" style="float:left;"></div>';
		html += '<div style="position:absolute; bottom:7px; right:7px;"><img src="images/preloader.png" id="preloader" style="display:none; margin-right:5px;" alt="" />';
		html += '<button type="button" style="display:none;" id="UIButtonsCopy">Копиране</button>';
		html += '<button type="button" id="UIButtonsSave">Запис</button><button type="button" id="UIButtonsCancel">Отказ</button>';
		html += '</div></div>';
		html += '</div>';
		$("body").append(html);

		$("#UIcontents"+paramsObj['z-index']).css(paramsObj);
		var topPos = (typeof paramsObj.top != 'undefined')?paramsObj.top:$(document).scrollTop()+($(window).height()-$("#UIcontents"+paramsObj['z-index']).height())/2;
		if (topPos < $(document).scrollTop()) topPos = $(document).scrollTop();
		$("#UIcontents"+paramsObj['z-index']).css({top: topPos});
		
		$(window).resize(function(){
			var left = ($(window).width() - paramsObj.width)/2;
			if (left < 0) left = 0; 
			$("#UIcontents"+paramsObj['z-index']).css('left', left);
		});
		$("#errorsWrapper").css({width: $("#innerWrapper"+paramsObj['z-index']).width()-200});
		return $("#UIcontents"+paramsObj['z-index']);
	}
	
	this.showMessage = function(paramsObj, callBack){
		if ($("#msgBox").length > 0) return;
		if (typeof paramsObj['z-index'] == 'undefined') paramsObj['z-index'] = 100;
		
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

		var html = '<div id="msgBox" style="background:'+paramsObj.boxbackground_color+'; display:none; position:absolute; padding:2px; border-radius:3px; border:solid 1px #292809; width:30px; height:30px; overflow:hidden; box-shadow: 0 0 5px #000; ">';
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
		var toppx = $(document).scrollTop()+(($(window).height()-($("#msgBoxInnerWrapper").height()+$("#msgBoxButtonsWrapper").height()))/2)-100;
		var widthpx = (typeof paramsObj.width != 'undefined')?paramsObj.width:(paramsObj.message.length/2)*10;
		if (widthpx < 300) widthpx = 300;
		var leftpx = ($(window).width()-((typeof paramsObj.width != 'undefined')?paramsObj.width:widthpx))/2;
		var heightpx = (typeof paramsObj.height != 'undefined')?paramsObj.height:$("#msgBoxInnerWrapper").height()+45;
		$("#msgBox").animate({width: widthpx, height: heightpx, left: leftpx, top: toppx}, function(){
			$("#msgBox").css({height:'auto', 'padding-bottom':10});
			$("#msgBoxTitleWrapper").show();
			$("#msgBoxButtonsWrapper").show();
			$("#msgBoxInnerWrapper").fadeIn(200);
		});
	}
	
	this.printPaging = function(options){
		var halfPages = Math.floor(options.pageLinksCount / 2);
		var pageBounds = {};
		pageBounds.start = ((options.currentPage - halfPages) < 1)?1:(options.currentPage - halfPages);
		pageBounds.end = pageBounds.start + options.pageLinksCount;
		
		if (pageBounds.end > options.totalPages) {
			pageBounds.start -= pageBounds.end - options.totalPages;
			pageBounds.end = options.totalPages;
		}
		
		if (pageBounds.start < 1) pageBounds.start = 1;
		
		var html = '';
		if (pageBounds.start > 1) html += '<a href="javascript:;" onclick="javascript:admin.switchToPage(1)">1</a><span> ... </span>';
		for (var i = pageBounds.start; i <= pageBounds.end; i++){
			html += '<a href="javascript:;" '+((options.currentPage == i)?'class="current"':'')+' onclick="javascript:admin.switchToPage('+i+')">'+i+'</a>';
		}
		if (pageBounds.end < options.totalPages) html += '<span> ... </span><a href="javascript:;" onclick="javascript:admin.switchToPage('+options.totalPages+')">'+options.totalPages+'</a>';
		options.domContainer.html(html);
		if (html != '') options.domContainer.show();
	}
	
	this.printListGroup = function(container, itemsList, parameters){
		if (typeof parameters.elementId != 'undefined' && $("#"+parameters.elementId).length > 0) $("#"+parameters.elementId).parent().remove();
		var html = '<div class="listControl '+((typeof parameters.additionalCSS != 'undefined')?((typeof parameters.additionalCSS == 'string')?parameters.additionalCSS:parameters.additionalCSS.join(' ')):'')+'">';
		if (typeof parameters.addItemFunction != 'undefined')
			html += '<div style="float:right;"><a class="addButton" style="background:url('+this.imgData.greenPlus+') 0 0 no-repeat; position:absolute; margin-left:-20px; width:20px; height:20px;" href="javascript:;" onclick="javascript:'+parameters.addItemFunction+'"></a></div>';
		html += '<h5>'+parameters.controlTitle+'</h5><br class="c" />';
		html += '<ul '+((typeof parameters.elementId != 'undefined')?'id="'+parameters.elementId+'"':'')+'>';
		if (itemsList != null)
			for(var i = 0; i < itemsList.length; i++) {
				var liCSS = "items ";
				liCSS += (typeof parameters.activeCol != 'undefined' && typeof itemsList[i][parameters.activeCol] != 'undefined' && parseInt(itemsList[i][parameters.activeCol]) == 1)?'active ':'';
				liCSS += (typeof parameters.additionalLiCSS != 'undefined')?((typeof parameters.additionalLiCSS == 'string')?parameters.additionalLiCSS:parameters.additionalLiCSS.join(' ')):'';
				html += '<li class="'+liCSS+'" id="'+parameters.liidpart+'-'+itemsList[i][parameters.keyCol]+'" '+((typeof parameters.liClickFunction != 'undefined')?'onclick="javascript:'+parameters.liClickFunction+'"':'')+' '+((typeof parameters.lidblClickFunction != 'undefined')?'ondblclick="javascript:'+parameters.lidblClickFunction+'"':'')+'><span>'+itemsList[i][parameters.nameCol]+'</span></li>';
			}	
		else html += '<li class="emptyList">Празен списък</li>';
		html += '</ul>';
		html += '</div>';
		container.append(html);
	}	
	
	this.loadjscssfile = function(filename, filetype){
		if (filetype=="js"){ //if filename is a external JavaScript file
			var fileref=document.createElement('script')
			fileref.setAttribute("type","text/javascript")
			fileref.setAttribute("src", filename)
		}
		else if (filetype=="css"){ //if filename is an external CSS file
			var fileref=document.createElement("link")
			fileref.setAttribute("rel", "stylesheet")
			fileref.setAttribute("type", "text/css")
			fileref.setAttribute("href", filename)
		}
		if (typeof fileref!="undefined")
			document.getElementsByTagName("head")[0].appendChild(fileref)
	}
}

var render = new renderObjects();