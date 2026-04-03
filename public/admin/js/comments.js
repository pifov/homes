var comment = function(){
	this.render = new renderObjects();
	
	this.toggleActive = function(comId, chObj){
		$.post(jsVars.rootUrl+'admin/ajax/act/toggleCommentActive', {com_id: comId, active: chObj.is(":checked")?1:0}, function(jsonData){
			
		}, 'json');
		
	}
	
	this.deleteComment = function(comId){
		this.render.showMessage({messageType: 'confirm', messageTitle: 'Изтриване', message: 'Потвърдете изтриването', 'z-index':80, titlebackground_color: '#ff6648'}, function(data){
			if (data) {
				$.post(jsVars.rootUrl+'admin/ajax/act/deleteComment', {com_id: comId}, function(jsonData){
					$("#com"+comId).remove();
				});
			}
		});
	}
}

var commentObj = new comment();