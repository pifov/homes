function Field(val, child){
	this.value = val;
	var childCls = child;
	
	this.getValue = function(){
		return this.value;
	}
	
	this.setValue = function(val){
		if (this.value != val) {
			this.value = val;
			if (typeof childCls != 'undefined') childCls.setDirty();
		}	
	}
}