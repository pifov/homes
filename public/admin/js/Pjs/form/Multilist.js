function Multilist(){
	var _self = this;
	this.sameToAllLanguages = true;

	this.store = new Store(false).setAddresses({
		loadUrl: 'admin/ajax/act/dropDownListsData'
	}).onLoad(this, function(){
		var listItems = _self.store.extractData();
		var multiWrap = $('<div>').addClass('wrapper_multilist');
		multiWrap.append( _self.renderMultiList( listItems ) );
		this.wrapper.append( multiWrap );
		this.fixVisual();
	});
}

Multilist.prototype = {
	setData: function(fieldData, lang, value, treeId, allLangs) {
		this.treeId = treeId;
		this.cValue = value;
		this.fieldData = fieldData;
		this.fldKey = fieldData.field_key.value;
		this.lang = lang;
		this.allLangs = allLangs;
		this.autoParent = true;
	},
	setValue: function( val ){
		var _self = this;
		this.cValue = val;
	},
	setToAllLanguages: function( switchEl, state ){
		var _self = this;
		for( var i in this.allLangs ) {
			if ( i != this.lang ) {
				var listId = switchEl.data("listid");
				$("div.checkboxSwitch[data-listid="+listId+"]").not(switchEl).each(function(){
					_self.setState( $(this), state, true );
				});
			}
		}
	},
	fixVisual: function(){
		var largestLi = 0;
		$(".multiListSelectFormComponent:visible").find("label").each(function(){
			if ( $(this).width() > largestLi ) {
				largestLi = $(this).width();
			}
		});

		this.wrapper.find("label").width( largestLi ).css({"margin-right": 30});
	},
	render: function( hackWrapper ){
		var _self = this;
		this.wrapper = $("<fieldset>").addClass("multiListSelectFormComponent");
		let legendEl = $("<legend>").text(this.fieldData.field_name.value);
		this.wrapper.append(legendEl);
		hackWrapper.append( this.wrapper );
		this.setValue( this.cValue );
		this.store
			.addParams({
				listItemId: this.fieldData.field_option_id.value,
				lang: this.lang
			})
			.loadData();
	},
	findParentSwitch: function( switchEl ){
		var parentElLi = switchEl.closest(".multiListUl").parent();
		var parentEl = parentElLi.find("> .checkboxSwitch");
		if ( parentEl.length ) {
			return parentEl;
		}
		return false;
	},
	valueExists: function( value ){
		for( var i = 0; i < this.cValue.length; i++ ){
			if ( this.cValue[i] == value ) {
				return true;
			}
		}
		return false;
	},
	setState: function( switchEl, state, current ) {
		var _self = this;
		if ( typeof current == 'undefined' ) {
			current = false;
		}
		if ( typeof state == 'undefined' ) {
			switchEl.toggleClass("switched_on");
			if ( switchEl.hasClass("switched_on") ) {
				state = 'on';
			} else {
				state = 'off';
			}
		}
		if ( state == 'on' ) {
			switchEl.addClass("switched_on");
			switchEl.parent().find("> input").prop("checked", true);
			if ( parentEl = this.findParentSwitch( switchEl ) ) {
				this.setState( parentEl, 'on' );
			}
		} else if ( state == 'off' ) {
			switchEl.removeClass("switched_on");
			switchEl.parent().find("> input").prop("checked", false);
			switchEl.parent().find("> ul .checkboxSwitch").each(function(){
				_self.setState( $(this), 'off' );
			});
		}
		if ( this.sameToAllLanguages && !current ) {
			_self.setToAllLanguages( switchEl, state );
		}
	},
	renderVisibleElements: function( data, inputEl ){
		var _self = this;
		var wrapper = $("<div>").addClass("checkboxSwitch").attr("data-listId", data.list_item_num );
		wrapper.click(function(){
			_self.setState( $(this) );
		});
		return wrapper;
	},
	renderMultiList: function( listItems ){
		var _self = this;
		var ulEl = $("<ul>").addClass('multiListUl');
		for(var i = 0; i < listItems.length; i++) {
			var elName = 'formdata['+this.lang+']['+this.fldKey+']['+listItems[i].list_item_num+']';
			var liEl = $("<li>");
			var labelEl = $("<label>").text( listItems[i].list_item_name );
			var inputEl = $("<input>").attr("type", "checkbox").attr("value", listItems[i].list_item_num).attr("name", elName );
			liEl.append(labelEl);
			liEl.append(inputEl);
			var visibleEl = this.renderVisibleElements( listItems[i], inputEl )
			if ( this.valueExists( listItems[i].list_item_num ) ) {
				inputEl.prop("checked", true);
				visibleEl.addClass("switched_on");
			}
			liEl.append( visibleEl );
			if ( typeof listItems[i].childs != 'undefined' ) {
				liEl.append( this.renderMultiList( listItems[i].childs ) );
			}
			ulEl.append(liEl);
		}
		return ulEl;
	}
}