class ComponentsBuilder {
	constructor() {
		this.component_type = '';
		this.classes = '';
		this.placeholder = '';
		this.label = '';
		this.value = '';
		this.style = {};
		this.component = null;
	}
	
	setType(cmp_type){
		this.component_type = cmp_type;
		return this;
	}
	
	setLabel(cmp_label){
		this.label = cmp_label;
		return this;
	}
	
	setPlaceholder(cmp_placeholder){
		this.placeholder = cmp_placeholder;
		return this;
	}
	
	setValue(val){
		this.value = val;
		return this;
	}
	
	setOptions(options){
		this.select_options = options;
		return this;
	}
	
	setClass(cmp_class){
		this.classes = cmp_class;
		return this;
	}
	
	buildInput(value, label, settings){
		this.setType('input');
		if (typeof label != 'undefined' && settings && settings.as_placeholder){
			this.setPlaceholder(label);
		} else if (typeof label != 'undefined') {
			this.label = label;
		}
		this.setValue(value);

		return this;
	}
	
	buildSelect(value, options, label, settings){
		this.setType('select');
		if (typeof label != 'undefined') {
			this.label = label;
		}
		this.setValue(value);
		this.setOptions(options);
		return this;
	}
	
	getWrapper(){
		let wrapperEl = $("<div>").addClass("input-component-wraper");
		return wrapperEl;
	}
	
	assembleComponent(){
		let wrapperEl = this.getWrapper();
		if (!$.isEmptyObject(this.style)){
			wrapperEl.css(this.style);
		}
		switch(this.component_type) {
			case 'input':
				if ( this.label != ''){
					wrapperEl.append($("<label>").text(this.label));
				}
				let inputEl = $("<input>").val(this.value.get());
				let inputValue = this.value;
				inputEl.keyup(function(){
					inputValue.update($(this).val());
				});
				if ( this.placeholder != ''){
					inputEl.attr('placeholder', this.placeholder);
				}
				wrapperEl.append(inputEl);
			break;
			case 'select':
				if ( this.label != ''){
					wrapperEl.append($("<label>").text(this.label));
				}
				let selectEl = $("<select>");
				for (let key in this.select_options) {
					selectEl.append($("<option>").attr("value", key).text(this.select_options[key]));
				}
				let selectValue = this.value;
				selectEl.change(function(){
					selectValue.update($(this).val());
				});
				
				selectEl.val(this.value.get());
				wrapperEl.append(selectEl);
			break;
		}

		this.component = wrapperEl;
		return this;
	}

	get(){
		this.assembleComponent();
		return this.component;
	}
}