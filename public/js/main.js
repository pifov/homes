$(document).ready(function(){
	$("#show-locations-list").click(function(){
		
	});
	$(".locations-list, #show-locations-list").click(function(e){
		e.stopPropagation();
	});
	$("body").click(function(){
		if (typeof uiObj != 'undefined') {
			uiObj.hideLocationsList();
			uiObj.removeActionsMenu();
		}
	});
	$( ".locations-list" ).on( "swipeleft", function(){
		if (typeof uiObj != 'undefined') {
			uiObj.hideLocationsList();
		}
	});
	
	let ajaxObj = new AjaxRequest({
		'host': jsVars.rootUrl+'api'
	})
	
	let checkLists = new CheckLists($(".checklist-container"));
	checkLists.setAjaxLibrary(ajaxObj);
	checkLists.setChecklistId(jsVars.checklist_id);
	checkLists.setAddCheckListBtn($(".add_new_checklist"));
	checkLists.afterRender(function(){

	});
	checkLists.init($("#check_lists"), $(".checklist-cards")); 
	
		/*$.ajax({
		  method: "POST",
		  url: jsVars.rootUrl+'api/checklistitemstate',
		  data: { name: "John", location: "Boston" }
		}).done(function( msg ) {
			alert( "Data Saved: " + msg );
		 });
	*/
	
});