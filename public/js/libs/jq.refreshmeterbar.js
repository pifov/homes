class Metriccard {
	constructor(cardEl, opt) {
		this.options = opt;
		this.refresh_seconds = [0, 5, 600];
		for( let sec in this.options.css ){
			this.refresh_seconds.push(sec);
		}
		this.card_el = cardEl;
		this.seconds_picker = this.card_el.find(".seconds-picker");
		this.progress_bar_holder_el = this.card_el.find(".progress-bar-holder");
		this.progress_bar_el = this.card_el.find(".progress-bar");
		this.amount_el = this.card_el.find(".measure_value");
		this.price_el = this.card_el.find(".price_value");
		
		this.current_refresh_idx = 0;
		this.metric_id = this.card_el.data("metricid");
		this.time_out_handler;
		this.setRefreshRate();
		this.setEvents();
	}
	
	toggleRefreshRate(){
		this.current_refresh_idx++;
		this.setRefreshRate()
	}

	setEvents(){
		let _self = this;
		this.seconds_picker.click(function(){
			_self.toggleRefreshRate()
		});
	}
	
	setWaitTime(){
		let _self = this;
		this.time_out_handler = setTimeout(function(){
			_self.updateValue();
			_self.setWaitTime();
		}, this.refresh_seconds[this.current_refresh_idx] * 1000);
	}

	setRefreshRate(){
		let _self = this;
		if ( this.current_refresh_idx > this.refresh_seconds.length - 1) {
			this.current_refresh_idx = 0;
		}
		this.seconds_picker.text(this.refresh_seconds[this.current_refresh_idx] == 0?"off":this.refresh_seconds[this.current_refresh_idx]+"s");
		this.progress_bar_el.css({
			"-webkit-animation": "none",
			"animation": "none"
		});
		if (this.time_out_handler) {
			clearTimeout(this.time_out_handler);
		}
		if ( this.refresh_seconds[this.current_refresh_idx] > 0 ) {
			let cssString = `progress-bar-animation ${this.refresh_seconds[this.current_refresh_idx]}s linear infinite`;
			setTimeout(function(){
				_self.progress_bar_el.css( {
					"-webkit-animation": cssString,
					"animation": cssString
				});
			}, 1);
		}
		
		if (this.current_refresh_idx == 0) {
			this.seconds_picker.next().removeClass('on');
		} else {
			this.seconds_picker.next().addClass('on');
		}
		if (this.current_refresh_idx > 0) {
			this.setWaitTime();
		}
	}
	
	updateValue(){
		let _self = this;
		$.get(this.options.endpoint + this.metric_id, function(jsonResult){
			if ( jsonResult.result == 'ok' ) {
				let info = jsonResult.data;
				let amount_val = info.last_value.metric_value * info.metric_multiplier;
				_self.amount_el.text(amount_val.toFixed(info.metric_percision)).attr("title", info.last_value.metric_stamp);
				if ( info.price_applicable ) {
					let price_val = amount_val * info.last_value.price_per_unit;
					_self.price_el.text(price_val.toFixed(2));
				}
			}
		}, 'json');
	}
}

(function ( $ ) {
	$.fn.refreshMeterBar = function(options) {
		this.each(function(){
			let cardObj = new Metriccard($(this), options);
		});
		return this;
	};
}( jQuery ));