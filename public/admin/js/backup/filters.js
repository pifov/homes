var filtersObj = function(){
	this.admin = new adminObj();
	this.render = new renderObjects();
	
	this.hidePopups = function(){
		
	}
}

var filtersObj = new filtersObj();
$(document).ready(function(){
	filtersObj.init();
	$("body").click(filtersObj.hidePopups)
})