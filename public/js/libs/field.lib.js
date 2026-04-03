class Field {
	constructor(value) {
		this.value = value;
		this.new_value = null;
		this.dirty = false;
	}
		
	update(value){
		this.new_value = value != ""?value:null;
		if (this.new_value != this.value) {
			this.dirty = true;
		} else {
			this.new_value = null;
			this.dirty = false;
		}
	}
	
	isDirty(){
		return this.dirty;
	}
	
	get(){
		return this.value;
	}
}