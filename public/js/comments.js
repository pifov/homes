var comments = function(){
	this.render = new renderObjects();

	this.postComment = function(){
		if ($("#comment").val() != ''){
			
		}
	}
}

var commentsObj = new comments();
$(document).ready(function(){
	commentsObj.init();
});