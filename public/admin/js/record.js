var Record = function(data, parent){
	this.dirty = false;
	this.data;
	this.timeoutHandler = false;
	
	this.parseData = function(data) {
		if (typeof data == 'undefined' || !data ) return this;
		var result = (typeof data.length != 'undefined')?[]:{};
		for( var i in data) {
			if ( data[i] == null  ) {
				result[i] = new Field(data[i], this);
			} else if (typeof data[i] == 'object') {
				result[i] = this.parseData(data[i]);
			} else {
				result[i] = new Field(data[i], this);
			}
		}
		return result;
	}
	
	this.getData = function(arrayData){
		var inData = (typeof arrayData != 'undefined')?arrayData:this.data;
		var dataObj = {};
		for(var i in inData){
			if ( typeof inData[i].length == 'undefined' || ( typeof inData[i].value != 'object' && typeof inData[i].value != 'undefined' ) ) {
				dataObj[i] = inData[i].value;
			} else {
				if (inData[i].length) {
					dataObj[i] = [];
					for(var c = 0; c < inData[i].length; c++) dataObj[i][c] = this.getData(inData[i][c]);
				} else {
					dataObj[i] = this.getData(inData[i]);
				}
			}
		}
		return dataObj;
	}
	
	this.setDirty = function(state){
		if (typeof state == 'undefined') state = true;
		this.dirty = state;
		pClass = parent;
		if (parent.autoSave && !this.timeoutHandler) this.timeoutHandler = setTimeout(function(){
			pClass.saveData();
		}, 500);
	}
	
	this.save = function(){
		console.log('save current');
		console.log(this.data)
	}
	
	this.data = this.parseData(data);
}
