(function ( $ ) {
	$.fn.calendar = function(options) {
		var _self = this;
		var optionsObj = (typeof options != 'undefined')?options:{};
		if (typeof optionsObj.lang == 'undefined') optionsObj.lang = 'bg_BG';
		var monthNames = {
			'en_EN': {
				'full': ['January','February','March','April','May','June','July','August','September','October','November','December'],
				'long': ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
			},
			'bg_BG': {
				'full': ['Януари','Февруари','Март','Април','Май','Юни','Юли','Август','Септември','Октомври','Ноември','Декември'],
				'long': ['Яну','Фев','Мар','Апр','Май','Юни','Юли','Авг','Сеп','Окт','Ное','Дек']
			}
		};
		var weekNames = {
			'en_EN': {
				'full': ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
				'long': ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
				'short': ['Su','Mo','Tu','We','Th','Fr','Sa']
			},
			'bg_BG': {
				'full': ['Неделя','Понеделник','Вторник','Сряда','Четвъртък','Петък','Събота'],
				'long': ['Нед','Пон','Вто','Сря','Чет','Пет','Съб'],
				'short': ['Не','По','Вт','Ср','Че','Пе','Съ']
			}
		};
		var cDate = new Date();
		var cCalDate = new Date();
		var days = [];
		var usedWeekNames = weekNames[optionsObj.lang].short;
		var usedMonthNames = monthNames[optionsObj.lang].full;

		var side = Math.floor($(this).width()/8)-5;
		var size = {width:side, height:side};
		var html = '<div id="jqCalendar" class="jqCalendarWrapper">';
		html += '<div id="calNavigator" class="jqCalendarNavigator">';
		html += '<a href="javascript:;" id="jqCalendarPrevMonth" class="jqCalendarPrevMonth"><span></span></a>';
		html += '<div id="jqCalendarCurrentMonth" class="jqCalendarCurrentMonth">May 2014</div>';
		html += '<a href="javascript:;" id="jqCalendarNextMonth" class="jqCalendarNextMonth"><span></span></a>';
		html += '</div>';
		html += '<div id="jqCalendarWeekDaysNames" class="jqCalendarWeekDaysNames"></div>';
		html += '<div id="jqCalendarMonthDays" class="jqCalendarMonthDays"></div>';
		html += '</div>';
		$(this).html(html);
		
		var Day = function(params){
			var _self = this;
			var dayNum = '';
			
			this.css = {};
			this.currentDate = new Date();
			this.dayElObj = false;
			this.dayKeyId = 'mDday'+params.cd.getFullYear()+'-'+params.cd.getMonth()+'-'+params.cd.getDate();
			this.dayDate = new Date(params.cd.getFullYear(), params.cd.getMonth(),params.cd.getDate(), 0, 0, 0, 0);
			
			if (params.cl.getMonth() > params.cd.getMonth()) this.css['blured'] = 'blured';
			if (params.cl.getMonth() == params.cd.getMonth()) this.css['monthday'] = 'monthday';
			if (params.cl.getMonth() < params.cd.getMonth()) this.css['blured'] = 'blured';
			if (!params.activeDay) this.css['disabled'] = 'disabled';
			if (this.currentDate.getFullYear() == params.cd.getFullYear() && this.currentDate.getMonth() == params.cd.getMonth() && this.currentDate.getDate() == params.cd.getDate()) this.css['current'] = 'current';
			if ((params.cd.getDate() < this.currentDate.getDate() && this.currentDate.getMonth() == params.cd.getMonth() && params.cd.getFullYear() == this.currentDate.getFullYear()) 
				|| (params.cd.getFullYear() == this.currentDate.getFullYear() && params.cd.getMonth() < this.currentDate.getMonth())
				|| params.cd.getFullYear() < this.currentDate.getFullYear() ) this.css['disabled'] = 'disabled';
			
			this.appendHtmlTo = function(domContainer){
				var html = '<a href="javascript:;" id="'+this.dayKeyId+'" class="jqCalendarDays '+this.mergeClasses()+'" style="width:'+size.width+'px; height:'+size.height+'px"><span>'+params.cd.getDate()+'</span></a>';
				domContainer.append(html);
				this.dayElObj = $("#"+this.dayKeyId);
				if (params.activeDay && typeof params.dayEvents != 'undefined' && typeof params.dayEvents.mouseover != 'undefined') {
					this.dayElObj.mouseover(function(){
						params.dayEvents.mouseover(_self);
					});
				}
				if (typeof this.css.disabled == 'undefined' && typeof params.dayEvents != 'undefined' && typeof params.dayEvents.mouseout != 'undefined') {
					this.dayElObj.mouseout(function(){
						params.dayEvents.mouseout(_self);
					});
				}
			}
			
			this.mergeClasses = function(){
				var css = '';
				for(var i in this.css) {
					css += this.css[i]+' ';
				}
				return css;
			}
			
			this.remove = function(){
				this.dayElObj.remove();
			}
		}
		
		var calObj = $("#jqCalendar");
		var wdaysObj = $("#jqCalendarWeekDaysNames");
		var mdaysObj = $("#jqCalendarMonthDays");
		
		this.calcDementions = function(){
			wdaysObj.css({width: (side+4) * 7 });
			mdaysObj.css({width: (side+4) * 7 });
		}
		
		this.calcDateObject = function(){
			var firstMonthDay = new Date(cCalDate.getFullYear(), cCalDate.getMonth(), 1);
			optionsObj.startWeekDay = firstMonthDay.getDay();
			optionsObj.calStartDate = firstMonthDay;
			var correction = (firstMonthDay.getDay() === 0)?6:firstMonthDay.getDay()-1;
			optionsObj.calStartDate.setDate(firstMonthDay.getDate() - correction);
		}
		
		this.switchMonth = function(senderObj) {
			var offset = 0;
			var objId = senderObj.attr('id');
			if (objId == 'jqCalendarPrevMonth') offset = -1;
			if (objId == 'jqCalendarNextMonth') offset = 1;
		
			cCalDate.setMonth(cCalDate.getMonth()+offset, 1);
			this.updateCurentMonthYear();
			this.removeDays();
			this.calcDateObject();
			this.renderDays();
		}
		
		this.updateCurentMonthYear = function(){
			$("#jqCalendarCurrentMonth").html(usedMonthNames[cCalDate.getMonth()]+' '+cCalDate.getFullYear());
		}
		
		this.addDayNames = function(){
			for(var d = 1; d < usedWeekNames.length; d++){
				wdaysObj.append('<div class="jqCalendarWeekDays" style="width:'+size.width+'px;">'+usedWeekNames[d]+'</div>');
			}
			wdaysObj.append('<div class="jqCalendarWeekDays" style="width:'+size.width+'px;">'+usedWeekNames[0]+'</div>');
		}
		
		this.removeDays = function(){
			for(var i = 0; i < days.length; i++ ){
				days[i].remove();
				delete days[i];
			}
		}
		
		this.renderDays = function(){
			var dDate = optionsObj.calStartDate;
			for(var i = 0; i < 42; i++) {
				var dayOptions = {cl: cCalDate, cd: dDate, dayCnt: i};
				if (typeof options.activeDates != 'undefined') {
					var key = dDate.valueOf()/1000;
					dayOptions.activeDay = (typeof options.activeDates[key] != 'undefined');
				}
				if (typeof options.dayEvents != 'undefined') {
					dayOptions.dayEvents = options.dayEvents;
				}
				days[i] = new Day(dayOptions);
				days[i].appendHtmlTo(mdaysObj);
				dDate.setDate(dDate.getDate() + 1);
			}
			mdaysObj.height(7*32);
		}
		
		this.calcDementions();
		this.calcDateObject();
		this.updateCurentMonthYear();
		this.addDayNames();
		this.renderDays();
		
		$("#jqCalendarPrevMonth, #jqCalendarNextMonth").click(function(){ _self.switchMonth($(this)); });
		
		return _self;
	};
}( jQuery ));