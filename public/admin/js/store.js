var Store = function(autoload, autosave, params){
	//Record.apply(this);
	
	this.saveUrl = '';
	this.loadUrl = '';
	this.loadJson = {};
	this.autoSave = (typeof autosave != 'undefined')?autosave:true;
	this.autoLoad = (typeof autoload != 'undefined')?autoload:true;
	this.data = [];
	this.onLoadChain = [];
	this.onBeforeSaveChain = [];
	this.onAfterSaveChain = [];
	this.notSavedFunction = {};
	this.loadParameters = (typeof params != 'undefined')?params:{};

	this.addParams = function(params){
		$.extend( this.loadParameters, params );
		return this;
	}

	this.removeParams = function(params){
		for( i in params ) {
			if ( typeof this.loadParameters[i] != 'undefined' ) {
				delete this.loadParameters[i];
			}
		}
		return this;
	}
	
	this.setAddresses = function(options){
		if (options.saveUrl) this.saveUrl = jsVars.rootUrl+options.saveUrl;
		if (options.loadUrl) this.loadUrl = jsVars.rootUrl+options.loadUrl;
		if (this.autoLoad) this.loadData();
		return this;
	}
	
	this.loadData = function(){
		var slf = this;
		if (this.loadUrl == '') return false;
		$.post(this.loadUrl, this.loadParameters, function(jsonData){
			slf.data = [];
			for(var i = 0; i < jsonData.length; i++) {
				slf.data.push(new Record(jsonData[i], slf));
			}
			slf.execEventsChain(slf.onLoadChain);
		}, 'json');
		return this;
	}
	
	this.saveData = function(){
		var slf = this;
		var dirtyData = {};
		var hasDirtyData = false;
		for(var i = 0; i < this.data.length; i++){
			if (this.data[i].dirty)	dirtyData[i] = this.data[i].getData();
			hasDirtyData = true;
		}

		this.execEventsChain(slf.onBeforeSaveChain);
		if (hasDirtyData) {
			$.post(this.saveUrl, dirtyData, function(){
				slf.execEventsChain(slf.onAfterSaveChain);
				slf.loadData();
			}, 'json');
		} else {
			if (typeof this.notSavedFunction.func == 'function') this.notSavedFunction.func.call(this.notSavedFunction.scope, this);
		}	
	}
	
	this.ifNotSaved = function(scope, func){
		this.notSavedFunction = {scope: scope, func: func};
		return this;
	}
	
	this.execEventsChain = function(chainArray){
		if (chainArray.length == 0) return this;
		for(var i = 0; i < chainArray.length; i++) {
			chainArray[i].func.call(chainArray[i].scope, this);
		}
		return this;
	}
	
	this.getRecordBy = function(key, val) {
		for(var i = 0; i < this.data.length; i++) {
			if (this.data[i].data[key].value == val) return this.data[i].data; 
		}
		return false;
	}
	
	this.getRecordById = function( id ) {
		if ( this.data[ id ] ) {
			return this.data[ id ];
		}
		return null;
	}

	this.onLoad = function(scope, callback) {
		if (typeof callback == 'function') this.onLoadChain.push({scope: scope, func: callback});
		return this;
	}
	
	this.onAfterSave = function(scope, callback){
		if (typeof callback == 'function') this.onAfterSaveChain.push({scope: scope, func: callback});
		return this;
	}
	
	this.onBeforeSave = function(scope, callback){
		if (typeof callback == 'function') this.onBeforeSaveChain.push({scope: scope, func: callback});
		return this;
	}
	
	this.addItem = function(data){
		if ( typeof data == 'undefined' ) data = {};
		var item = {};
		for(var i in this.defaultDataStructure) {
			item[i] = (typeof data[i] != 'undefined')?data[i]:this.defaultDataStructure[i];
		}
		var record = new Record(item);
		this.data.push( record );
		return this;
	}
	
	this.setDefaultDataStructure = function(data){
		this.defaultDataStructure = data;
		return this;
	}
	
	this.deleteItem = function(itemId){
		this.data[itemId].data.deleted = new Field(true);
		this.data[itemId].setDirty();
		return this;
	}
	
	this.extractData = function(){
		var data = [];
		for(var i = 0; i < this.data.length; i++) {
			data[i] = this.data[i].getData();
		}
		return data;
	}

	return this;
}