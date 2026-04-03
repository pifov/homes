var treeManager = function(){
	this.render = new renderObjects();
	this.timeOutHandle;

	this.treeJSON;
	this.treeHTML;
	this.overPopMenu = false;
	this.currentBranchId = 0;
	this.treetype = 'main_tree';
	

	this.init = function(params){
		if (typeof params == 'object') {
			for(i in params){
				this[i] = params[i];
			}
		}
		
		this.loadTreeData(function(jsonData){
			tree.treeJSON = jsonData;
			tree.renderTreeMenu(jsonData, 1, $("#menuWrapper"), {"expanded": true});
			tree.bindContextMenu();	
		});
		
		this.loadTreeSettings();

		$("body").click(function(){
			if (!tree.overPopMenu) $("#contextMenu").remove();
		});
	}
	
	this.bindContextMenu = function() {
		$("#menuWrapper .branchName").bind("contextmenu",function(e) {
			$("#contextMenu").remove();
			e.preventDefault();
			tree.currentBranchId = $(this).attr('id').replace('branchName', '');
			tree.curentBranchParentId = $(this).attr('rel');
			if ($("#contextMenu").length == 0) {
				$(this).after(tree.showContextMenu());
				$("#contextMenu").hover(function(){
					tree.overPopMenu = true;
				}, function(){
					tree.overPopMenu = false;
				});
			}
			$("#contextMenu").css({top: e.pageY, left: e.pageX});
		});
	}
	
	this.loadTreeSettings = function(){
		$.get(jsVars.rootUrl+'admin/ajax/act/loadTreeSettings', function(jsonData){
			tree.treeSettings = jsonData;
		}, 'json');
	}
	
	this.loadTreeData = function(callback) {
		$.get(jsVars.rootUrl+'admin/ajax/act/loadTreeJSON/treeType/'+this.treetype, function(jsonData){
			callback(jsonData);
		}, 'json');
	}
	
	this.removeBranch = function(){
		this.render.showMessage({messageType: 'confirm', messageTitle: 'Question', message: 'Сигурни ли сте в изтриването <br /> на "'+$("#branchName"+this.currentBranchId).html()+'"', 'z-index':80, titlebackground_color: '#00a2ff'}, function(data){
			if (data) {
				$.post(jsVars.rootUrl+'admin/ajax/act/removeBranch', {treeid: tree.currentBranchId}, function(jsonData){
					if (typeof jsonData.errors != 'undefined') {
						tree.render.showSplashMessage(jsonData.errors.message, 5000);
					} else {
						if ($("#branchLi"+tree.currentBranchId).parent().find("li").length == 1) {
							var parentId = $("#branchLi"+tree.currentBranchId).parent().attr("id").replace('treeMenu', '');
							$("#treeMenu"+parentId).remove();
							$("#branchImage"+parentId).removeClass('withChilds').addClass('noChilds');
							$("#branchLi"+tree.currentBranchId).parent().remove();
						} else	
							$("#branchLi"+tree.currentBranchId).remove();
					}		
				}, 'json');
			}
		});
		$("#contextMenu").remove();
	}
	
	this.selectBranchForm = function(formId){
		$.post(jsVars.rootUrl+'admin/ajax/act/branchForm', {tree_id: tree.currentBranchId, form_id: formId}, function(jsonData){
			if (typeof tree.treeSettings[tree.currentBranchId] == 'undefined') tree.treeSettings[tree.currentBranchId] = {};
			tree.treeSettings[tree.currentBranchId].form_id = formId;	
			$("#contextMenu").remove();
		}, 'json');
	}
	
	this.renameBranch = function(isNew){
		var branchId = this.currentBranchId;
		if (isNew) branchId = '_new';
		if ($("#branchRename").length > 0) $("#branchRename").remove();
		$("#branchName"+branchId).after('<input id="branchRename" type="text" value="'+$("#branchName"+branchId+" span").html()+'" />');
		var pos = $("#branchLi"+branchId).position();
		$("#branchRename").css({
			position: "absolute", 
			width: $("#branchLi"+branchId).width()-35, 
			top: pos.top, 
			left: pos.left, 
			margin: "1px 0 0 36px",
			border: "solid 1px #efefef",
			height: 21
		});
		$("#branchRename").focus();
		$("#branchRename").select();
		$("#contextMenu").remove();
		$("#branchRename").click(function(e){ e.stopPropagation(); });
		$("#branchRename").blur(function(e){ $(this).remove(); });
		$('#branchRename').bind('keypress', function(e) {
			if(e.keyCode==13){
				if ($("#branchLi_new").length == 0) {
					tree.updateBranchName()
				} else {
					$.post(jsVars.rootUrl+'admin/ajax/act/createBranch/treeType/'+tree.treetype, {parent_id: tree.currentBranchId, branchName: $("#branchRename").val()}, function(jsonData){
						if ($("#branchImage"+tree.currentBranchId).hasClass('noChilds')) $("#branchImage"+tree.currentBranchId).removeClass('noChilds').addClass('withChilds expandedBranch');
						$("#contextMenu").remove();
					//	tree.currentBranchId = jsonData.tree_id;
						tree.bindContextMenu();
						$("#branchImage_new").attr("onclick", "tree.toggleChilds("+jsonData.tree_id+")");
						$("#branchName_new").attr("onclick", "javascript:tree.onClickTimeOut("+jsonData.tree_id+", null)").find("span").html($("#branchRename").val());
						$("#branchLi_new").attr("id", "branchLi_"+jsonData.tree_id);
						$("#branchImage_new").attr("id", "branchImage_"+jsonData.tree_id);
						$("#branchName_new").attr("id", "branchName_"+jsonData.tree_id);
						$("#branchRename").remove();
					}, 'json');
				}	
			}
			if(e.keyCode==27){
				if ($("#branchLi_new").parent().find('li').length == 1) 
					$("#treeMenu"+tree.currentBranchId).remove();
				else
					$("#branchLi_new").remove();
				$("#branchRename").remove();
			}
		});
		
	}
	
	this.addChildBranch = function(){
		if ($("ul.treeMenu"+tree.currentBranchId).length == 0) $("#branchLi"+tree.currentBranchId).append('<ul id="treeMenu'+tree.currentBranchId+'" class="treeMenu"></ul>');
		var html = '<li id="branchLi_new">';
		html += '<a id="branchImage_new" class="branchImage noChilds"  href="javascript:;"></a>';
		html += '<a id="branchName_new" class="branchName" rel="'+tree.currentBranchId+'" href="javascript:;"><span>Нова папка</span></a>';
		html += '</li>';
		$("#treeMenu"+tree.currentBranchId).append(html);
		tree.renameBranch(true);
		
	}
	
	this.updateBranchName = function(){
		$("#branchName"+this.currentBranchId+" span").html($("#branchRename").val());
		$.post(jsVars.rootUrl+'admin/ajax/act/updateBranchName', {treeid: this.currentBranchId, branchName: $("#branchRename").val()}, function(jsonData){
			
		}, 'json');
		$("#branchRename").remove();
	}

	this.showContextMenu = function(){
		$("#contextMenu").remove();
		var html = '<div id="contextMenu">';
		html += '<ul>';
		html += '<li><a href="javascript:;" onclick="tree.addBaseBranch()">Добави основна папка</a></li>';
		html += '<li><a href="javascript:;" onclick="tree.addChildBranch()">Добави папка</a></li>';
		html += '<li><a href="javascript:;" onclick="tree.renameBranch()">Преименуване</a></li>';
		html += '<li><a href="javascript:;" onclick="tree.sortBranch(\'up\')">Сортиране нагоре</a></li>';
		html += '<li><a href="javascript:;" onclick="tree.sortBranch(\'down\')">Сортиране надолу</a></li>';
		html += '<li><a href="javascript:;" onclick="tree.removeBranch()">Изтриване</a></li>';
		if (typeof gallery != 'undefined') {
			html += '<li class="separator"><hr /></li>';
		/*	html += '<li><a href="javascript:;" class="withSubMenu">Изображения</a>';
			if (typeof jsVars.imageSetsJson != 'undefined') {
				html += '<ul class="submenu">';	
				for(var i in jsVars.imageSetsJson){
					html += '<li><a href="javascript:;" onclick="tree.selectImagesSet('+jsVars.imageSetsJson[i].set_id+')">'+jsVars.imageSetsJson[i].set_name+'</a></li>';
				}
				html += '</ul>';
			}

			html += '</li>';
		*/	
			html += '<li><a href="javascript:;" onclick="gallery.showGalleryDialog('+tree.currentBranchId+')">Описание на галерия</a></li>';
			html += '<li><a href="javascript:;" '+((tree.treeSettings[tree.currentBranchId].visible == 1)?'class="activated"':'')+' onclick="gallery.toggleActivateGallery($(this), '+tree.currentBranchId+')">'+((tree.treeSettings[tree.currentBranchId].visible == 0)?'Активиране':'Деактивиране')+'</a></li>';
		}
		if (typeof jsVars.formsJson != 'undefined' && typeof jsVars.formsJson.forms != 'undefined') {
			html += '<li class="separator"><hr /></li>';
			html += '<li><a href="javascript:;" class="withSubMenu">Избор на форма</a>';
			html += '<ul class="submenu">';	
			for(var i in jsVars.formsJson.forms){
				html += '<li><a href="javascript:;" '+((typeof tree.treeSettings[tree.currentBranchId] != 'undefined' && jsVars.formsJson.forms[i].form_id == tree.treeSettings[tree.currentBranchId].form_id)?'class="selected"':'')+' onclick="tree.selectBranchForm('+jsVars.formsJson.forms[i].form_id+')">'+jsVars.formsJson.forms[i].form_name+'</a></li>';
			}
			html += '</ul></li>';
		}
		html += '</ul>';
		html += '</div>';
		return html;
	}
	
	this.toggleChilds = function(branchId){
		if ($("#treeMenu"+branchId).is(":visible")) {
			$("#treeMenu"+branchId).hide();
			$("#branchImage"+branchId).removeClass('expandedBranch');
		} else {
			$("#treeMenu"+branchId).show();
			$("#branchImage"+branchId).addClass('expandedBranch');
		}		
	}
	
	this.onClickTimeOut = function(branchId, formId){
		$("span.selected").removeClass("selected");
		$("#branchName"+branchId+" span").addClass("selected");
		if (typeof this.timeOutHandle != 'undefined') {
			clearTimeout(this.timeOutHandle);
			delete this.timeOutHandle;
			return;
		}	
		this.timeOutHandle = setTimeout(((typeof tree.clickMethod != 'undefined')?tree.clickMethod:'admin.showItemsList')+'('+branchId+', '+formId+')', 200);
	}
	
	this.renderTreeMenu = function(branchJSON, level, domContainer, params) {
		var html = '<ul class="treeMenu" id="treeMenu'+((typeof params.parentId != 'undefined')?params.parentId:'')+'" '+((typeof params.hideSumbenu != 'undefined' && params.hideSumbenu)?'style="display:none"':'')+'>';
		var branchCnt = 1;
		if (typeof params == 'undefined') params = {};
		for(i in branchJSON) {
			var css = '';
			var expCss = ' ';
			css += (typeof branchJSON[i].childs != 'undefined')?' withChilds':'noChilds';
			expCss += (typeof branchJSON[i].childs != 'undefined' && typeof params.expanded != 'undefined' && params.expanded)?' expandedBranch':'';
			if (typeof this.expandedLevels != 'undefined' && this.expandedLevels <= level){
				expCss = '';
				params.hideSumbenu = true;
			} else params.hideSumbenu = false;
			var jsDblClickChilds = (typeof branchJSON[i].childs != 'undefined')?'ondblclick="javascript:tree.toggleChilds('+branchJSON[i].id+')"':'';
			var jsClickChilds = (typeof branchJSON[i].childs != 'undefined')?'onclick="javascript:tree.toggleChilds('+branchJSON[i].id+')"':'';
			var jsClick = 'onclick="javascript:tree.onClickTimeOut('+branchJSON[i].id+', '+branchJSON[i].form_id+')"';
			html += '<li id="branchLi'+branchJSON[i].id+'"><a href="javascript:;" '+jsClickChilds+' id="branchImage'+branchJSON[i].id+'" class="branchImage '+css+expCss+'"></a><a href="javascript:;" id="branchName'+branchJSON[i].id+'" rel="'+branchJSON[i].parent_id+'" class="branchName" '+jsDblClickChilds+' '+jsClick+'><span>'+branchJSON[i].branch_name+'</span></a>';
			html += '<br class="clr" />';
			if (typeof branchJSON[i].childs != 'undefined') {
				params.parentId = i;
				html += this.renderTreeMenu(branchJSON[i].childs, level+1, undefined, params);
			}
			html += '</li>';
			branchCnt++;
		}
		html += '</ul>';
		if (typeof domContainer != 'undefined')
			domContainer.html(html);
		else 
			return html;
	}
}

var tree = new treeManager();