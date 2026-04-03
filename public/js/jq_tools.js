(function ( $ ) {
	$.fn.fancycheckbox = function() {
		return this.filter("input[type='radio'], input[type='checkbox']").each(function(){
			$(this).css({"opacity": 0});
			if ($(this).is(":checked")) {
				$(this).parent().find('label').addClass('checked');
			}
			$(this).click(function(){
				if(!$(this).parent().find('label').hasClass('checked')){
					$(this).parent().find('label').addClass('checked')
				} else {
					$(this).parent().find('label').removeClass('checked')
				}
			});
		});
	};
}( jQuery ));

(function ( $ ) {
	$.fn.placeholder = function(pltext) {
		return this.filter("input, textarea").each(function(indexInArray){
			var cvalue = (typeof pltext == 'string')?pltext:pltext[indexInArray];
			if ($(this).val() == '') $(this).css({color:'#777777', 'font-style':'italic'}).val(cvalue).addClass('placeholder-emptyvalue');
			$(this).focus(function(){
				if ($(this).val() == cvalue) $(this).css({color:'#333333', 'font-style':'normal'}).val('').removeClass('placeholder-emptyvalue');
			});
			
			$(this).blur(function(){
				if ($(this).val() == '') $(this).css({color:'#777777', 'font-style':'italic'}).val(cvalue).addClass('placeholder-emptyvalue');
			});
		});
	};
}( jQuery ));

(function ( $ ) {
	$.fn.mailcheck = function() {
		var emailPattern = /^([A-Za-z0-9_\-\.])+\@([A-Za-z0-9_\-\.])+\.([A-Za-z]{2,4})$/;
		return emailPattern.test(this.val()); 
	};
}( jQuery ));

(function ( $ ) {
	$.fn.crossDisolve = function(params) {
		$(this).find("ul li").hide();
		$(this).find("ul li").first().show();
		var cObj = $(this);
		var disabled = false;

		var tmHandle = setInterval(function(){
			if (!disabled) {
				cObj.find("ul li:visible").fadeOut("slow");
				if (cObj.find("ul li:visible").next().length == 0)
					cObj.find("ul li").first().fadeIn("slow");
				else
					cObj.find("ul li:visible").next().fadeIn("slow");
			}		
		}, params.switchtime);
		var cnt = cObj.find("ul li").length;
		var navHtml = '<div class="nav">';
		for (var i = 1; i <= cnt; i++){
			navHtml += '<a href="javascript:;">'+i+'</a>';
		}
		navHtml += '</div>';
		cObj.append(navHtml);
		$("div.nav a").click(function(){
  			var elNum = $("div.nav a").length - $(this).nextAll().length;
			cObj.find("ul li:visible").fadeOut("slow");
			cObj.find("ul li:nth-child("+elNum+")").fadeIn("slow");
		});
		cObj.hover(function(){
			disabled = true;
		}, function(){
			disabled = false;
		})
	};
}( jQuery ));

(function ( $ ) {
	$.showPopUpWindow = function(params) {
		if (typeof params == 'undefined') params = {};
		if (typeof params.backgroundColor == 'undefined') params.backgroundColor = "#ffffff";
		
		this.calcDimensions = function(){
			if (typeof params.zIndex == 'undefined') {
				params.zIndex = 100;
				$("div[id^='UIcontents']").each(function(){
					var zInd = parseInt($(this).css("z-index"));
					if (zInd >= params.zIndex) params.zIndex = zInd + 100;
				});
			}	
			
			var correction = ($(window).width() < 850)?60:120;
			if (typeof params.width == 'undefined' || params.width == 'auto') {
				
				params.width = $(window).width() - correction;
				params.left = correction / 2;
			} else {
				if ( params.width > ($(window).width() - correction)) params.width = ($(window).width() - correction);
				params.left = ($(window).width() - (params.width + 60)) / 2;
			}

			var correction = ($(window).height() < 650)?60:120;
			if (typeof params.height == 'undefined' || params.height == 'auto') {
				params.height = $(window).height() - correction;
				params.top = correction / 2;
			} else {
				if ( params.height > ($(window).height() - correction)) params.height = ($(window).height() - correction);
				params.top = ($(window).height() - (params.height + 30)) / 2;
			}
			params.top += $(document).scrollTop();
		}
	
		this.generateHTML = function(){
			this.calcDimensions();
			var html = '<div id="UIPopUpWindow'+params.zIndex+'" style="width: '+params.width+'px; top: '+params.top+'px; left: '+params.left+'px; height: '+params.height+'px; position: absolute; z-index: '+params.zIndex+'; border: 1px solid #aaaaaa; box-shadow: 0px 0px 6px #000000; background-color:'+params.backgroundColor+'; padding: 10px;">';
			html += '<a href="javascript:;" id="dialogXButton'+params.zIndex+'" title="Close window" style="position:absolute; top:4px; right:4px; width:20px; height:20px; background-image: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAACNiR0NAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAYdJREFUeNqslb2ugkAQhQf8KaCgorCy4XF4BqkMhZhQaGdpTUlhxwNQ+zxUFFYWoILK9cx1CX+GRJlksou7++1h9rBKi8WCEEEQkGVZBX0Rr7XSa+3/A4BFUaAtvo33Wmb9DGtCB4FVoTINHOOuH/f7PcmyTM/nk9brNSmKQpPJhMds26bL5UK3240Oh0NtDNGpEDBJkrjveR6dTifK85wcx6EsyxiGjKKI0jTtV4jiIh+PB4MABQDKROL5fD7zBjUxXUAoud/vpRoAoES0SZLwHLzudDrtB2Licrlk4PV6LVOoc12XdF2n2WzGc3uBKDIWiFoJIPrYBBDAMKd6IB+BiM1mU1NVBW6324+26QSuVquyVkj0RQ0BRX1N0yxPvxfYhGGD3W7H6nDySLggjuOWbTqB4nTRwtiolWEYFIZh6dPRaMSwpm06fej7PpsWPqseAOJ4PJbKNE1r2Wb8yTbz+Zx3x4Lq5wWwqqq1sdZXMfT1NcgFKy5rfmVc3+9r/Ou/ANH/E2AAj+F52ZqVbuEAAAAASUVORK5CYII=);"></a>';
			html += '<div id="UIPopUpWindowInnerWrapper'+params.zIndex+'" style="position:absolute; top:30px; left:10px; right:10px; bottom:40px">';
			if (typeof params.contents != 'undefined') html += params.contents;
			html += '</div>';
			html += '<div id="UIPopUpWindowMessages'+params.zIndex+'" style="position:absolute; left:7px; bottom:7px; height:25px;"></div>';
			html += '<div id="UIPopUpWindowButtons'+params.zIndex+'" style="position:absolute; right:7px; bottom:7px">';
			html += '<button type="button" id="UIButtonsSave'+params.zIndex+'">Запис</button> <button type="button" id="UIButtonsCancel'+params.zIndex+'">Отказ</button>';
			html += '</div></div>';
			return html;
		}
		
		this.closeWindow = function(){
			this.windowInstance.remove();
		}
		
		$("body").append(this.generateHTML());
		
		var _self = this;
		_self.windowInstance = $("#UIPopUpWindow"+params.zIndex);
		_self.windowInnerWrapper = $("#UIPopUpWindowInnerWrapper"+params.zIndex);
		_self.windowButtonsWrapper = $("#UIPopUpWindowButtons"+params.zIndex);
		_self.windowMessages = $("#UIPopUpWindowMessages"+params.zIndex);
		_self.windowMessages.css({width: _self.windowInstance.width() - (_self.windowButtonsWrapper.width() + 10)});
		if (typeof params.events != 'undefined' && typeof params.events.afterRender == 'function') params.events.afterRender(_self);
		
		$("#UIButtonsCancel"+params.zIndex+", #dialogXButton"+params.zIndex).click(function(){
			_self.closeWindow();
		});
		
		$("#UIButtonsSave"+params.zIndex).click(function(){
			if (typeof params.events != 'undefined' && typeof params.events.onSaveClick == 'function') params.events.onSaveClick(_self);
		});
		
		$(window).resize(function(){
			var t = ($(window).height() - _self.windowInstance.height()) / 2;
			var l = ($(window).width() - _self.windowInstance.width()) / 2;
			_self.windowInstance.css({top: t, left: l});
		});
		
		return this;
	};
}( jQuery ));