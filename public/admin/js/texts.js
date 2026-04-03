var texts = function(){
	this.render = new renderObjects();
	
	this.init = function(){
		$(".textInputs").keyup(function(){
			$(this).addClass('dirtyField');
		});
		
		$(".textInputs").blur(function(){
			if ($(this).val() == '') $(this).removeClass('dirtyField');
		});
	}
	
	this.saveTexts = function(){
		var postObj = {localization: new Array()};
		$(".dirtyField").each(function(){
			if ($(this).val() != ''){
				var nameArr = $(this).attr("id").split('-');
				var item = {group: nameArr[1], langKey: nameArr[2], parentHash: nameArr[3]};
				if (nameArr[4] != '') {
					item.id = nameArr[4];
				}
				item.value = $(this).val();
				postObj.localization.push(item);
			}	
	});
		$.post(jsVars.rootUrl+'admin/ajax/act/saveTexts', postObj, function(result){
			for(var i = 0; i < result.length; i++){
				var fldId = "lang-"+result[i].group+"-"+result[i].lang+"-"+result[i].key+"-";
				if (result[i].action == 'inserted') $("#"+fldId).removeClass("dirtyField").attr("id", fldId+result[i].id);
				if (result[i].action == 'updated') $("input[id$='-"+result[i].id+"']").removeClass("dirtyField");
			}
			textsObj.render.showAdminSplashMessage($(".mainMenu"), 'Текстовете за записани.', 'success');
		}, 'json');
	}
}

var textsObj = new texts();
$(document).ready(function(){
	textsObj.init();
	
});