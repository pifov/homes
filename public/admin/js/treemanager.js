var treeManager = function(treeType){
	this.render = new renderObjects();
	this.timeOutHandle;

	this.treeJSON;
	this.treeHTML;
	this.overPopMenu = false;
	this.currentBranchId = 0;
	this.treetype = (typeof treeType != 'undefined')?treeType:'main_tree';
	this.instanceVar = 'tree';
	this.local = new Localization(jsVars.adminLang);

	this.init = function(params){
		var _self = this;
		if (typeof params == 'object') {
			for(i in params){
				this[i] = params[i];
			}
		} else if (typeof params == 'undefined'){
			params = {};
		}

		if (typeof params.container == 'undefined') {
			this.menuContainer = params.container = $("#menuWrapper");
		}
		_self.container = params.container;
		_self.loadTreeData(function(jsonData){
			_self.treeJSON = jsonData;
			_self.renderTreeMenu(jsonData, 1, params.container, {"expanded": true, onFinish: function(){
					_self.autoSetMenuSize();
				}
			});

			_self.bindContextMenu();	
			if (typeof params.afterRender == 'function') params.afterRender(_self);
			$(".treeMenu li").draggable({
				revert: function(){
					return true;
				},
				revertDuration: 100
			});
			$( ".treeMenu a.branchName" ).droppable({
				drop: function( event, ui ) {
				 /* $( this )
					.addClass( "ui-state-highlight" )
					.find( "p" )
					  .html( "Dropped!" );
					*/
				}
			});
		});

		_self.loadTreeSettings();

		$("body").click(function(){
			if (!_self.overPopMenu) $("#contextMenu").remove();
		});

		$("body").keypress(function(e){
			if(e.keyCode==27){
				_self.destroyLanguagesSubmenu();
			}
		});
	}

	this.autoSetMenuSize = function(){
		var _self = this;
		var maxWidth = 0;
		$("#menuWrapper").find("span").each(function(){
			var w = $(this).width() + $(this).offset().left;
			if ( maxWidth < w ) {
				maxWidth = w;
			}
		});
		if ( maxWidth < 230 ){
			maxWidth = 230;
		}
		$("#menuWrapper").parent().animate({'width': maxWidth + 20 }, 200, function(){
			var correctPixels = $("#contents").outerHeight() > $(window).height()?55:35;
			$("#cinWrp").css({width: $(window).width() - (maxWidth + correctPixels + 20 )}).fadeIn();
		});
	}

	this.bindContextMenu = function() {
		var _self = this;
		_self.container.find(".branchName").bind("contextmenu",function(e) {
			$("#contextMenu").remove();
			e.preventDefault();
			var pos = $(this).offset();
			_self.currentBranchId = $(this).attr('id').replace('branchName', '');
			_self.curentBranchParentId = $(this).attr('rel');
			if ($("#contextMenu").length == 0) {
				$("body").append( _self.showContextMenu() );
				$("#contextMenu").css({
					top: pos.top,
					left: e.pageX
				}).fadeIn(200);
				$("#contextMenu").hover(function(){
					_self.overPopMenu = true;
				}, function(){
					_self.overPopMenu = false;
				});
			}
		});
	}

	this.loadTreeSettings = function(){
		var _self = this;
		$.get(jsVars.rootUrl+'admin/ajax/act/loadTreeSettings', function(jsonData){
			_self.treeSettings = jsonData;
		}, 'json');
	}

	this.loadTreeData = function(callback) {
		$.get(jsVars.rootUrl+'admin/ajax/act/loadTreeJSON/treeType/'+this.treetype, function(jsonData){
			callback(jsonData);
		}, 'json');
	}

	this.removeBranch = function(){
		var _self = this;
		this.render.showMessage({messageType: 'confirm', messageTitle: 'Question', message: this.local.getText('Сигурни ли сте в изтриването <br /> на', 'adminJsText')+' "'+$("#branchName"+this.currentBranchId).html()+'"', 'z-index':80, titlebackground_color: '#00a2ff'}, function(data){
			if (data) {
				$.post(jsVars.rootUrl+'admin/ajax/act/removeBranch', {treeid: _self.currentBranchId}, function(jsonData){
					if (typeof jsonData.errors != 'undefined') {
						_self.render.showSplashMessage(jsonData.errors.message, 5000);
					} else {
						if ($("#branchLi"+_self.currentBranchId).parent().find("li").length == 1) {
							var parentId = $("#branchLi"+_self.currentBranchId).parent().attr("id").replace('treeMenu', '');
							$("#treeMenu"+parentId).remove();
							$("#branchImage"+parentId).removeClass('withChilds').addClass('noChilds');
							$("#branchLi"+_self.currentBranchId).parent().remove();
						} else	
							$("#branchLi"+_self.currentBranchId).remove();
					}		
				}, 'json');
			}
		});
		$("#contextMenu").remove();
	}

	this.selectBranchForm = function(formId){
		var _self = this;
		$.post(jsVars.rootUrl+'admin/ajax/act/branchForm', {tree_id: _self.currentBranchId, form_id: formId}, function(jsonData){
			if (typeof _self.treeSettings[_self.currentBranchId] == 'undefined') _self.treeSettings[_self.currentBranchId] = {};
			_self.treeSettings[_self.currentBranchId].form_id = formId;	
			var jsClick = 'javascript:'+_self.instanceVar+'.onClickTimeOut('+_self.currentBranchId+', '+formId+')';
			$("#branchName"+_self.currentBranchId).attr("onclick", jsClick);
			$("#contextMenu").remove();
		}, 'json');
	}

	this.finishEditing = function(){
		var _self = this;
		if ($("#branchLi_new").length == 0) {
			_self.updateBranchName()
		} else {
			$.post(jsVars.rootUrl+'admin/ajax/act/createBranch/treeType/'+_self.treetype, {parent_id: _self.currentBranchId, branchName: $("#branchRename").val()}, function(jsonData){
				if ($("#branchImage"+_self.currentBranchId).hasClass('noChilds')) $("#branchImage"+_self.currentBranchId).removeClass('noChilds').addClass('withChilds expandedBranch');
				$("#contextMenu").remove();
			//	tree.currentBranchId = jsonData.tree_id;
				$("#branchImage"+jsonData.parent_id).attr("onclick", _self.instanceVar+".toggleChilds("+jsonData.parent_id+")");
				var parentBranchArr = $("#branchName_new").parent().parent().parent().find("> .branchName").attr("onclick").replace(/[^0-9\,]+/g, '').split(',');
				var parentBranchFormId = parentBranchArr[1];
				$("#branchName_new").attr("onclick", "javascript:"+_self.instanceVar+".onClickTimeOut("+jsonData.tree_id+", "+parentBranchFormId+")").find("span").html($("#branchRename").val());
				$("#branchLi_new").attr("id", "branchLi"+jsonData.tree_id);
				$("#branchImage_new").attr("id", "branchImage"+jsonData.parent_id);
				$("#branchName_new").attr("id", "branchName"+jsonData.tree_id);
				$("#branchRename").remove();
				_self.bindContextMenu();
				_self.autoSetMenuSize();
			}, 'json');
		}
	}

	this.renameBranch = function(isNew){
		var _self = this;
		var branchId = _self.currentBranchId;
		if (isNew) branchId = '_new';
		if ($("#branchRename").length > 0) $("#branchRename").remove();
		$("#branchName"+branchId).after('<input id="branchRename" type="text" value="'+$("#branchName"+branchId+" span").html()+'" />');
		var pos = $("#branchLi"+branchId).position();
		$("#branchRename").css({
			position: "absolute", 
			width: $("#branchLi"+branchId).width()-35, 
			top: 3,
			left: 2,
			margin: "1px 0 0 36px",
			border: "solid 1px #efefef",
			height: 21
		});
		$("#branchRename").focus();
		$("#branchRename").select();
		$("#contextMenu").remove();
		$("#branchRename").click(function(e){ e.stopPropagation(); });
		$("#branchRename").blur(function(e){
			_self.finishEditing();
		});
		$('#branchRename').bind('keypress', function(e) {
			if(e.keyCode==13){
				_self.finishEditing();
			}
			if(e.keyCode==27){
				if ($("#branchLi_new").parent().find('li').length == 1) 
					$("#treeMenu"+_self.currentBranchId).remove();
				else
					$("#branchLi_new").remove();
				$("#branchRename").remove();
			}
		});
		
	}

	this.addChildBranch = function(){
		var _self = this;
		if ($("#branchLi"+_self.currentBranchId+" ul.treeMenu").length == 0) $("#branchLi"+_self.currentBranchId).append('<ul id="treeMenu'+_self.currentBranchId+'" class="treeMenu"></ul>');
		var html = '<li id="branchLi_new">';
		html += '<a id="branchImage_new" class="branchImage noChilds"  href="javascript:;"></a>';
		html += '<a id="branchName_new" class="branchName" rel="'+_self.currentBranchId+'" href="javascript:;"><span>'+this.local.getText('Нова папка', 'adminJsText')+'</span></a>';
		html += '</li>';
		$("#treeMenu"+_self.currentBranchId).append(html);
		_self.autoSetMenuSize();
		_self.renameBranch(true);
	}

	this.updateBranchName = function(){
		var _self = this;
		$("#branchName"+_self.currentBranchId+" span").html($("#branchRename").val());
		$.post(jsVars.rootUrl+'admin/ajax/act/updateBranchName', {treeid: _self.currentBranchId, branchName: $("#branchRename").val()}, function(jsonData){
			_self.autoSetMenuSize();
		}, 'json');
		$("#branchRename").remove();
	}

	this.sortBranch = function( dir ) {

	}

	this.treeLanguagesSave = function( btnObj ){
		if ( btnObj.hasClass('saving') ) {
			return;
		}
		var _self = this;
		var postObject = {
			'tree_id': this.currentBranchId,
			'localizations': {}
		}
		$(".languagesOverlay input").each(function(){
			var inputIdArr = $(this).attr("id").split('-');
			var t = $(this).val().trim();
			postObject.localizations[inputIdArr[1]] = t;
			_self.treeSettings[ _self.currentBranchId ].localization[ inputIdArr[1] ] = t;
		});
		btnObj.text('').addClass('saving');
		$.post(jsVars.rootUrl+'admin/ajax/act/updateBranchLocalizations', postObject, function(){
			_self.destroyLanguagesSubmenu();
		});
	}

	this.showLanguagesSubmenu = function( submenuLiObj ){
		var _self = this;
		wrapper = $("<div>").addClass('languagesOverlay');
		closeBnt = $("<a>").addClass('xButton');
		closeBnt.click(function(){
			$(this).parent().remove();
			$(".treePopupSubmenu").show();
		});
		wrapper.append(	closeBnt );
		for ( key in jsVars.languagesJson ){
			var labelObj = $("<label>").attr("for", "lang-"+key).text( jsVars.languagesJson[ key ] );
			var inputObj = $("<input>").attr("type", "text").attr("id", "lang-"+key).val( this.treeSettings[ this.currentBranchId ].localization[ key ] );
			wrapper.append(	labelObj );
			wrapper.append(	inputObj );
		}
		var preloader = $("<span>").addClass("saveIndicator");
		wrapper.append(	preloader );

		saveBtn = $("<button>").addClass('langsSaveBtn').text(this.local.getText('Запис', 'adminJsText'));
		saveBtn.click(function(){
			_self.treeLanguagesSave( $(this) );
		});

		wrapper.append(	saveBtn );
		submenuLiObj.closest("div#contextMenu").prepend( wrapper );
		$(".treePopupSubmenu").hide();
	}

	this.destroyLanguagesSubmenu = function(){
		$(".languagesOverlay").remove();
		$(".treePopupSubmenu").show();
	}

	this.showContextMenu = function(){
		var _self = this;
		var treeSettings = ( typeof _self.treeSettings[_self.currentBranchId] != 'undefined' )?_self.treeSettings[_self.currentBranchId]: {visible: 1 };
		var html = '<div id="contextMenu">';
		html += '<ul>';
		var menuType = 'default';
		if (typeof _self.categories != 'undefined') var menuType = 'categories';
		switch(_self.categories) {
			case 'categories':
				html += '<li><a href="javascript:;" onclick="'+_self.instanceVar+'.addChildBranch()">'+this.local.getText('Добави категория', 'adminJsText')+'</a></li>';
				html += '<li><a href="javascript:;" onclick="'+_self.instanceVar+'.renameBranch()">'+this.local.getText('Преименуване', 'adminJsText')+'</a></li>';
				html += '<li><a href="javascript:;" onclick="'+_self.instanceVar+'.showLanguagesSubmenu()" class="withSubMenu">'+this.local.getText('Преводи', 'adminJsText')+'</a></li>';
				html += '<li><a href="javascript:;" onclick="'+_self.instanceVar+'.removeBranch()">'+this.local.getText('Изтриване', 'adminJsText')+'</a></li>';
			break;
			default:
				html += '<li><a href="javascript:;" onclick="'+_self.instanceVar+'.addBaseBranch()">'+this.local.getText('Добави основна папка', 'adminJsText')+'</a></li>';
				html += '<li><a href="javascript:;" onclick="'+_self.instanceVar+'.addChildBranch()">'+this.local.getText('Добави папка', 'adminJsText')+'</a></li>';
				html += '<li><a href="javascript:;" onclick="'+_self.instanceVar+'.renameBranch()">'+this.local.getText('Преименуване', 'adminJsText')+'</a></li>';
				html += '<li><a href="javascript:;" onclick="'+_self.instanceVar+'.showLanguagesSubmenu( $(this) )" class="withSubMenu">'+this.local.getText('Преводи', 'adminJsText')+'</a></li>';
				html += '<li><a href="javascript:;" onclick="'+_self.instanceVar+'.sortBranch(\'up\')">'+this.local.getText('Сортиране нагоре', 'adminJsText')+'</a></li>';
				html += '<li><a href="javascript:;" onclick="'+_self.instanceVar+'.sortBranch(\'down\')">'+this.local.getText('Сортиране надолу', 'adminJsText')+'</a></li>';
				html += '<li><a href="javascript:;" onclick="'+_self.instanceVar+'.removeBranch()">'+this.local.getText('Изтриване', 'adminJsText')+'</a></li>';
		}

		if (typeof _self.gallery != 'undefined') {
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
			html += '<li><a href="javascript:;" onclick="gallery.showGalleryDialog('+_self.currentBranchId+')">'+this.local.getText('Описание на галерия', 'adminJsText')+'</a></li>';
			html += '<li><a href="javascript:;" '+((treeSettings.visible == 1)?'class="activated"':'class="inactive"')+' onclick="gallery.toggleActivateGallery($(this), '+_self.currentBranchId+')">'+((treeSettings.visible == 0)?this.local.getText('Неактивна', 'adminJsText'):this.local.getText('Активна', 'adminJsText'))+'</a></li>';
		}
		if (typeof admin != 'undefined' && typeof admin.formsStore != 'undefined' && typeof _self.gallery == 'undefined') {
			html += '<li class="separator"><hr /></li>';
			html += '<li><a href="javascript:;" class="withSubMenu">'+this.local.getText('Избор на форма', 'adminJsText')+'</a>';
			html += '<ul class="submenu treePopupSubmenu">';
			for(var i = 0; i < admin.formsStore.data.length; i++){
				html += '<li><a href="javascript:;" '+((typeof treeSettings != 'undefined' && admin.formsStore.data[i].data.form_id.value == treeSettings.form_id)?'class="selected"':'')+' onclick="'+_self.instanceVar+'.selectBranchForm('+admin.formsStore.data[i].data.form_id.value+')">'+admin.formsStore.data[i].data.form_name.value+'</a></li>';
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
		var _self = this;
		$("span.selected").removeClass("selected");
		$("#branchName"+branchId+" span").addClass("selected");
		if (typeof _self.timeOutHandle != 'undefined') {
			clearTimeout(_self.timeOutHandle);
			delete _self.timeOutHandle;
			return;
		}
		_self.timeOutHandle = setTimeout(((typeof _self.clickMethod != 'undefined')?_self.clickMethod:'admin.showItemsList')+'('+branchId+', '+formId+'); clearTimeout('+_self.instanceVar+'.timeOutHandle); delete '+_self.instanceVar+'.timeOutHandle;', 200);
	}

	this.renderTreeMenu = function(branchJSON, level, domContainer, params) {
		var _self = this;
		var html = '<ul class="treeMenu" id="treeMenu'+((typeof params.parentId != 'undefined')?params.parentId:'')+'" '+((typeof params.hideSumbenu != 'undefined' && params.hideSumbenu)?'style="display:none"':'')+'>';
		var branchCnt = 1;
		if (typeof params == 'undefined') params = {};
		for(i in branchJSON) {
			if (level == 1 && branchCnt == 1) _self.rootId = branchJSON[i].id;
			var css = '';
			var expCss = ' ';
			css += (typeof branchJSON[i].childs != 'undefined')?' withChilds':'noChilds';
			expCss += (typeof branchJSON[i].childs != 'undefined' && typeof params.expanded != 'undefined' && params.expanded)?' expandedBranch':'';
			if (typeof _self.expandedLevels != 'undefined' && _self.expandedLevels <= level){
				expCss = '';
				params.hideSumbenu = true;
			} else params.hideSumbenu = false;
			var jsDblClickChilds = (typeof branchJSON[i].childs != 'undefined')?'ondblclick="javascript:'+_self.instanceVar+'.toggleChilds('+branchJSON[i].id+')"':'';
			var jsClickChilds = (typeof branchJSON[i].childs != 'undefined')?'onclick="javascript:'+_self.instanceVar+'.toggleChilds('+branchJSON[i].id+')"':'';
			var jsClick = 'onclick="javascript:'+_self.instanceVar+'.onClickTimeOut('+branchJSON[i].id+', '+branchJSON[i].form_id+')"';
			html += '<li id="branchLi'+branchJSON[i].id+'" '+((level == 1 && branchCnt == 1)?'class="rootLi"':'')+'><a href="javascript:;" '+jsClickChilds+' id="branchImage'+branchJSON[i].id+'" class="branchImage '+css+expCss+'"></a><a href="javascript:;" id="branchName'+branchJSON[i].id+'" rel="'+branchJSON[i].parent_id+'" class="branchName" '+jsDblClickChilds+' '+jsClick+'><span>'+branchJSON[i].branch_name+'</span></a>';
			html += '<br class="clr" />';
			if (typeof branchJSON[i].childs != 'undefined') {
				params.parentId = branchJSON[i].id;
				html += _self.renderTreeMenu(branchJSON[i].childs, level+1, undefined, params);
			}
			html += '</li>';
			branchCnt++;
		}
		html += '</ul>';
		if (typeof domContainer != 'undefined')
			domContainer.html(html);
			if ( typeof params.onFinish == 'function' && level == 1 ){
				params.onFinish( domContainer );
			}
		else 
			return html;
	}
}

var tree = new treeManager();