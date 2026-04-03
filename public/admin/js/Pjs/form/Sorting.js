function Sorting(){
	var _self = this;
	this.sameToAllLanguages = true;

	this.store = new Store(false).setAddresses({
		loadUrl: 'admin/ajax/act/loadMaxSortValue'
	}).onLoad(this, function(){
		var data = this.store.getRecordById(0);
		if ( _self.cValue == "" ) {
			_self.setValue( parseInt( data.data.maxValue.value ) + 1 );
		}
	});
}

Sorting.prototype = {
	setData: function(fieldData, lang, value, treeId, allLangs) {
		this.treeId = treeId;
		this.cValue = value;
		this.fieldData = fieldData;
		this.fldKey = fieldData.field_key.value;
		this.lang = lang;
		this.allLangs = allLangs;
		for( var i in this.allLangs ) {
			this.firstLang = i;
			break;
		}
	},
	setValue: function( val ){
		this.cValue = val;
		this.inputEl.val( val );
		if ( this.sameToAllLanguages ) {
			this.setToAllLanguages();
		}
	},
	setToAllLanguages: function(){
		if ( this.lang == this.firstLang ) {
			for( var i in this.allLangs ) {
				if ( i != this.lang ) {
					var elId = this.fldKey+'-'+i;
					$("#"+elId).val( this.cValue );
				}
			}
		}
	},
	render: function( hackWrapper ){
		var _self = this;
		var fldUserName = this.fieldData.field_name.value;
		var elId = this.fldKey+'-'+this.lang;
		var elName = 'formdata['+this.lang+']['+this.fldKey+']';
		this.wrapper = $("<div>").addClass("sortingFormComponent");
		var fieldLabel = $("<label>").html( fldUserName ).attr("for", elId);
		this.inputEl = $("<input>").attr("type", "text").attr("name", elName).attr("id", elId);
		this.inputEl.blur(function(){
			_self.setValue( $(this).val() );
			if ( this.sameToAllLanguages ) {
				_self.setToAllLanguages();
			}
		});

		this.wrapper.append( fieldLabel );
		this.wrapper.append( this.inputEl );
		hackWrapper.append( this.wrapper );
		if ( this.cValue == "") {
			this.loadMaxSorting();
		}
		this.setValue( this.cValue );
	},
	loadMaxSorting: function(){
		this.store.addParams({ 
			treeId: this.treeId,
			fieldId: this.fieldData.field_id.value,
			lang: this.lang
		}).loadData();
	}
}