var gallery = function(){

	this.render = new renderObjects();
	this.formData;
	this.initTinyMCE = function(){
		$('textarea.tinyMce').tinymce({
			// Location of TinyMCE script
			script_url : jsVars.rootUrl+'public/admin/js/tiny_mce/tiny_mce.js',

			// General options
			theme : "advanced",
			plugins : "autolink,lists,pagebreak,style,layer,table,save,advhr,advimage,advlink,emotions,iespell,inlinepopups,insertdatetime,preview,media,searchreplace,print,contextmenu,paste,directionality,fullscreen,noneditable,visualchars,nonbreaking,xhtmlxtras,template,advlist",

			// Theme options
			theme_advanced_buttons1 : "save,newdocument,|,bold,italic,underline,strikethrough,|,justifyleft,justifycenter,justifyright,justifyfull,styleselect,formatselect,fontselect,fontsizeselect",
			theme_advanced_buttons2 : "cut,copy,paste,pastetext,pasteword,|,search,replace,|,bullist,numlist,|,outdent,indent,blockquote,|,undo,redo,|,link,unlink,anchor,image,cleanup,help,code,|,insertdate,inserttime,preview,|,forecolor,backcolor",
			theme_advanced_buttons3 : "tablecontrols,|,hr,removeformat,visualaid,|,sub,sup,|,charmap,emotions,iespell,media,advhr,|,print,|,ltr,rtl,|,fullscreen",
			//theme_advanced_buttons4 : "insertlayer,moveforward,movebackward,absolute,|,styleprops,|,cite,abbr,acronym,del,ins,attribs,|,visualchars,nonbreaking,template,pagebreak",
			theme_advanced_toolbar_location : "top",
			theme_advanced_toolbar_align : "left",
			theme_advanced_statusbar_location : "bottom",
			theme_advanced_resizing : true,

			// Example content CSS (should be your site CSS)
			content_css : "css/content.css",

			// Drop lists for link/image/media/template dialogs
			template_external_list_url : "lists/template_list.js",
			external_link_list_url : "lists/link_list.js",
			external_image_list_url : "lists/image_list.js",
			media_external_list_url : "lists/media_list.js",

			// Replace values for the template plugin
			template_replace_values : {
				username : "Some User",
				staffid : "991234"
			}
		});
	}
	
	this.init = function(){
		$("#menuOutsideWrapper").resizable({ handles: "e", resize: function(){
			$("#cinWrp").css({width: $(window).width() - ($("#menuOutsideWrapper").width() + 35)});
		}});
		$("#cinWrp").css({width: $(window).width() - ($("#menuOutsideWrapper").width() + 50)});
		$(window).resize(function(){
			$("#cinWrp").css({width: $(window).width() - ($("#menuOutsideWrapper").width() + 35)});
		});
	
		$('#fileFld1').on('change', function(){
			if ($("#treeid").val() != '') {
				$("#uploadPreloader").removeClass("dn");
				$("#postForm").attr('target', 'uploadIframe'+$("iframe").length);
				$("#mediaListWrapper").after('<iframe name="uploadIframe'+$("iframe").length+'" id="uploadIframe'+$("iframe").length+'" class="dn"></iframe>'); 
				$("#postForm").submit();
			} else gallery.render.showSplashMessage('Моля изберете галерия.', 5000);
		});
		
		$("body").click(function(){
			if ($("#mediaSizesPopup").is(":visible")) $("#mediaSizesPopup").remove();
		});
	}
	
	this.closeForm = function() {
		gallery.render.toggleContentsWrapper();
		gallery.render.toggleOverlay();
	}
	
	this.loadGalleryList = function(branchId, callBack){
		$.post(jsVars.rootUrl+'admin/ajax/act/loadGalleryItems/branchId/'+branchId, function(jsonData){
			gallery.mediaList = jsonData;
			callBack(jsonData);
		}, 'json');
	}
	
	this.showMediaList = function(branchId){
		$("#treeid").val(branchId);
		gallery.currentBranchId = branchId;
		clearTimeout(tree.timeOutHandle);
		delete tree.timeOutHandle;
		this.loadGalleryList(branchId, function(jsonData){
			gallery.renderMediaList(jsonData);
		})
	}
	
	this.showImage = function(imagePath){
		var overly = gallery.render.toggleOverlay();
		overly.click(function(e){
			e.stopPropagation();
			$("#imagePreview").remove();
			gallery.render.toggleOverlay();
		});
		
		$("body").append('<div id="imagePreview" style="position:absolute; width:100px; height:100px; background:#fff; border-radius:10px; padding:10px; z-index:200"><img src="'+jsVars.galleryUrl+imagePath+'" alt="" class="previewImg" /></div>');
		var cssObj = {
			top: (($(window).height()-100)/2)+$(document).scrollTop(),
			left: ($(window).width()-100)/2
		};
		$("#imagePreview").css(cssObj);
		$("img.previewImg").load(function(){
			$("#imagePreview").css({
				width: $("img.previewImg").width(), 
				height: $("img.previewImg").height(),
				top: (($(window).height()-$("img.previewImg").height())/2)+$(document).scrollTop(),
				left: ($(window).width()-$("img.previewImg").width())/2
			});
		});
	}
	
	this.showSizesPopup = function(mediaId, btnObj){
		$("#mediaSizesPopup").remove();
		var html = '<ul id="mediaSizesPopup">';
		var data = gallery.mediaList[mediaId].files;
		for(i in jsVars.imageSizesJson){
			html += '<li><a href="javascript:;" class="checkMark '+((typeof data[i] != 'undefined')?'selected':'')+'"></a><a href="javascript:;" '+((typeof data[i] != 'undefined')?'onclick="gallery.showImage(\''+data[i].file_dir+'/'+data[i].file_name+'\')"':'')+' '+((typeof data[i] != 'undefined')?'class="selected"':'')+'>'+jsVars.imageSizesJson[i].is_width+' x '+jsVars.imageSizesJson[i].is_height+'</a></li>';
		}
		html += '</ul>';
		btnObj.after(html);
		$("#mediaSizesPopup").click(function(e){ e.stopPropagation(); });
		var pos = btnObj.position();
		$("#mediaSizesPopup").css({top: pos.top+12, left: pos.left+24});
	}
	
	this.renderMediaList = function(jsonData){
		if (!jsonData) {
			$("#mediaListWrapper").html('<div class="nodata">Тази галерия е празна</div>');
		} else {
			var html = '';
			for(var i = 0; i < jsonData.length; i++ ){
				switch(jsonData[i].media_type) {
				 case 'video/youtube':
					 html += '<div class="mediaItem" id="mediaItem'+jsonData[i].id+'">';
					 html += '<a href="javascript:;" onclick="javascript:youtubeObj.playVideo(\''+jsonData[i].media_link+'\')" class="playVideo"></a>';
					 html += '<a href="javascript:;" onclick="javascript:gallery.delMedia('+jsonData[i].id+')" class="delMediaBtn"></a><img src="http://img.youtube.com/vi/'+jsonData[i].media_link+'/default.jpg" width="160" alt="" /><br/>';
					 html += '<p class="imageTitle">'+((jsonData[i].media_title == '' || ( jsonData[i].media_title === null && typeof jsonData[i].media_title === "object" ) )?'<span>без заглавие</span>':jsonData[i].media_title)+'</p>';
					 html += '<div class="mediaButtonsWrapper">';
					 html += '<a href="javascript:;" class="editText" onclick="javascript:gallery.showImageDescriptionDialog('+jsonData[i].id+', $(this))"></a>';
					 html += '</div>';
					 html += '</div>';
				 break;
				 default:
					 for(var f in jsonData[i].files) {
						if ( jsonData[i].files[f].is_set_id == 0 ) {
							var fileData = jsonData[i].files[f];
							break;
						}
					}
					html += '<div class="mediaItem" id="mediaItem'+jsonData[i].id+'"><a href="javascript:;" onclick="javascript:gallery.delMedia('+jsonData[i].id+')" class="delMediaBtn"></a><img src="'+jsVars.galleryUrl+fileData.file_dir+'/'+fileData.file_name+'" width="160" alt="" /><br/>';
					html += '<p class="imageTitle">'+((jsonData[i].media_title == '' || ( jsonData[i].media_title === null && typeof jsonData[i].media_title === "object" ) )?'<span>без заглавие</span>':jsonData[i].media_title)+'</p>';
					html += '<div class="mediaButtonsWrapper">';
					html += '<a href="javascript:;" class="editText" onclick="javascript:gallery.showImageDescriptionDialog('+jsonData[i].id+', $(this))"></a>';
					html += '<a href="javascript:;" class="imgSizes" onclick="javascript:gallery.showSizesPopup('+jsonData[i].id+', $(this))"></a>';
					html += '</div>';
					html += '</div>';
				}
			}
			$("#mediaListWrapper").html(html);
			var beforePosition = 0;
			$("#mediaListWrapper").sortable(
				{
					helper: "clone",
					appendTo: document.body,
					start: function( event, ui ) {
						beforePosition = ui.item.index();
					},
					stop: function( event, ui ) {
						var postObj = {
							treeId: gallery.currentBranchId,
							oldOrderPos: ( beforePosition + 1 ) * 10,
							newOrderPos: ( ui.item.index() + 1 ) * 10,
							mediaId: ui.item.attr("id").replace("mediaItem", "")
						};
						$.post(jsVars.rootUrl+'admin/ajax/act/setMediaOrder', postObj, function(jsonData){
							if (typeof jsonData.errors != 'undefined') {
								tree.render.showSpalshMessage(jsonData.errors.message, 5000);
							}
						}, 'json');
					}
				}
			);
			$(".imgSizes").click(function(e){
				e.stopPropagation();
			});
		}
	}

	this.showImageDescriptionDialog = function(mId){
		this.render.toggleOverlay();
		var formWindow = this.render.toggleContentsWrapper({width:720, top:70, height:'auto'});
		var cnt = 0;
		var html = '';
		$.post(jsVars.rootUrl+'admin/ajax/act/loadImageInfo', {mediaId: mId}, function(jsonData){
			if (gallery.render.countObj(jsVars.languagesJson) > 1) {
				html += '<ul class="tabsUl">';
				for(var i in jsVars.languagesJson) {
					html += '<li '+((cnt == 0)?'class="current"':'')+' id="lang_'+i+'"><a href="javascript:;" onclick="gallery.switchDescLangs(\''+i+'\')">'+jsVars.languagesJson[i]+'</a></li>';
					cnt++;
				}
				html += '</ul>';
				cnt = 0;
			}

			for(var l in jsVars.languagesJson) {
				if (typeof jsonData.descriptions != 'undefined' && typeof jsonData.descriptions[l]) {
					var mediaInfo = jsonData.descriptions[l];
				}
				html += '<div id="langWrapper_'+l+'" '+((cnt > 0)?'class="dn"':'')+'>';
				html += '<input type="hidden" id="media_id_'+l+'" rel="'+l+'" value="'+mId+'" class="mediaInfo" />';
				if (typeof mediaInfo != 'undefined')
					html += '<input type="hidden" id="media_info_id_'+l+'" rel="'+l+'" value="'+mediaInfo.media_info_id+'" class="mediaInfo" />';
				html += '<div class="fieldWrapper"><label for="media_title_'+l+'">Име на снимката</label><br /><input id="media_title_'+l+'" rel="'+l+'" class="mediaInfo" type="text" value="'+((typeof mediaInfo != 'undefined')?mediaInfo.media_title:'')+'" style="width:690px;" /></div>';
				html += '<div class="fieldWrapper"><label for="media_desc_'+l+'">Описание</label><br /><textarea id="media_desc_'+l+'" rel="'+l+'" class="mediaInfo" style="width:690px; height:100px;">'+((typeof mediaInfo != 'undefined')?mediaInfo.media_desc:'')+'</textarea></div>';
				html += '</div>';
				cnt++;
			}
			formWindow.find("div[id^='innerWrapper']").html(html);
		},'json');

		$("#dialogXButton").click(gallery.closeForm);
		$("#UIButtonsCancel").click(gallery.closeForm);
		$("#UIButtonsSave").click(gallery.postMediaInfo);
	}

	this.postMediaInfo = function(){
		var postObj = {};
		$(".mediaInfo").each(function(){
			var lang = $(this).attr('rel');
			if (typeof lang != 'undefined') {
				if (typeof postObj[lang] == 'undefined') postObj[lang] = {};
				postObj[lang][$(this).attr('id').replace('_'+lang, '')] = $(this).val();
			} else postObj.tree_id = $(this).val();
		});

		$.post(jsVars.rootUrl+'admin/ajax/act/setMediaInfo', {postdata: postObj }, function(jsonData){
			if (typeof jsonData.errors != 'undefined') {
				tree.render.showSpalshMessage(jsonData.errors.message, 5000);
			} else {
				var mObj = postObj[jsVars.adminLang];
				$("#mediaItem"+mObj.media_id+" .imageTitle").html(mObj.media_title);
				gallery.closeForm();
			}
		}, 'json');
	}

	this.delMedia = function(mediaId){
		this.render.showMessage({messageType: 'confirm', messageTitle: 'Изтриване на снимка', message: 'Потвърдете изтриването на снимката', 'z-index':80, titlebackground_color: '#ff6648'}, function(data){
			if (data) {
				$.post(jsVars.rootUrl+'admin/ajax/act/removeImage', {treeid: gallery.currentBranchId, media_id: mediaId}, function(jsonData){
					if (typeof jsonData.errors != 'undefined') {
						tree.render.showSpalshMessage(jsonData.errors.message, 5000);
					} else {
						$("#mediaItem"+mediaId).remove();
					}		
				}, 'json');
			}
		});
	}
	
	this.objlen = function(obj){
		var cnt = 0;
		for (i in obj) cnt++;
		return cnt;
	}
	
	this.loadData = function(dataKey, callback){
		$.post(jsVars.rootUrl+'admin/ajax/act/'+dataKey, function(jsonData){
			callback(jsonData);
		}, 'json');
	}
	
	this.showErrors = function(errDOMObj, errJSON) {
		errDOMObj.html('');
		for(i in errJSON){
			errDOMObj.append('<p>'+errJSON[i]+'</p>');
		}
	}

	this.addMediaItem = function(){
		$('#fileFld1').click();
	}
	
	this.uploadComplete = function(newImage){
		if (typeof newImage.error != 'undefined') {
			this.render.showSplashMessage(newImage.error.error_msg, 5000);
		} else {
			if (typeof newImage.youtubeKey != 'undefined') {
				 var html =  '<div class="mediaItem" id="mediaItem'+newImage.id+'">';
				 html += '<a href="javascript:;" onclick="javascript:youtubeObj.playVideo(\''+newImage.youtubeKey+'\')" class="playVideo"></a>';
				 html += '<a href="javascript:;" onclick="javascript:gallery.delMedia('+newImage.id+')" class="delMediaBtn"></a><img src="http://img.youtube.com/vi/'+newImage.youtubeKey+'/default.jpg" width="160" alt="" /><br/>';
				 html += '<p class="imageTitle"><span>без заглавие</span></p></div>';
				 html += '<div class="mediaButtonsWrapper">';
				 html += '<a href="javascript:;" class="editText" onclick="javascript:gallery.showImageDescriptionDialog('+newImage.id+', $(this))"></a></a>';
				 html += '</div>';
			} else {
				var html = '<div class="mediaItem dn" id="mediaItem'+newImage.id+'"><a href="javascript:;" onclick="javascript:gallery.delMedia('+newImage.id+')" class="delMediaBtn"></a><img src="'+jsVars.galleryUrl+newImage.files[2].file_dir+'/'+newImage.files[2].file_name+'" alt="" /><br/>';
				html += '<p class="imageTitle"><span>без заглавие</span></p>';
				html += '<div class="mediaButtonsWrapper">';
				html += '<a href="javascript:;" class="editText" onclick="javascript:gallery.showImageDescriptionDialog('+newImage.id+', $(this))"></a>';
				html += '<a href="javascript:;" class="imgSizes" onclick="javascript:gallery.showSizesPopup('+newImage.id+', $(this))"></a>';
				html += '</div>';
				html += '</div>';
				$("#mediaListWrapper .nodata").remove();
			}

			$("#mediaListWrapper").prepend(html);
			$("#mediaItem"+newImage.id).fadeIn("slow");
		}	
		$("#uploadPreloader").addClass("dn");
	}
	
	this.closeForm = function() {
		gallery.render.toggleContentsWrapper();
		gallery.render.toggleOverlay();
	}

	this.showGalleryDialog = function(treeid){
		this.render.toggleOverlay();
		var formWindow = this.render.toggleContentsWrapper({width:720, top:70, height:'auto'});
		var cnt = 0;
		var html = '';
		$.post(jsVars.rootUrl+'admin/ajax/act/loadGalleryInfo', {tree_id: treeid}, function(jsonData){
			if (gallery.render.countObj(jsVars.languagesJson) > 1) {
				html += '<ul class="tabsUl">';
				for(var i in jsVars.languagesJson) {
					html += '<li '+((cnt == 0)?'class="current"':'')+' id="lang_'+i+'"><a href="javascript:;" onclick="gallery.switchDescLangs(\''+i+'\')">'+jsVars.languagesJson[i]+'</a></li>';
					cnt++;
				}
				html += '</ul>';
				cnt = 0;
			}

			for(var i in jsVars.languagesJson) {
				if (typeof jsonData.length == 'undefined' && typeof jsonData[i] != 'undefined') {
					var galleryInfo = jsonData[i];
				}
				html += '<div id="langWrapper_'+i+'" '+((cnt > 0)?'class="dn"':'')+'>';
				html += '<input type="hidden" id="tree_id_'+i+'" rel="'+i+'" value="'+treeid+'" class="galleryData" />';
				if (typeof galleryInfo != 'undefined')
					html += '<input type="hidden" id="id_'+i+'" rel="'+i+'" value="'+galleryInfo.id+'" class="galleryData" />';
				html += '<div class="fieldWrapper"><label for="gallery_title_'+i+'">Име на галерията</label><br /><input id="gallery_title_'+i+'" rel="'+i+'" class="galleryData" type="text" value="'+((typeof galleryInfo != 'undefined')?galleryInfo.gallery_title:'')+'" style="width:690px;" /></div>';
				html += '<div class="fieldWrapper"><label for="gallery_desc_'+i+'">Описание</label><br /><textarea id="gallery_desc_'+i+'" rel="'+i+'" class="galleryData" style="width:690px; height:100px;">'+((typeof galleryInfo != 'undefined')?galleryInfo.gallery_desc:'')+'</textarea></div>';
				html += '</div>';
				cnt++;
			}	
			formWindow.find("div[id^='innerWrapper']").html(html);
		},'json');
		
		$("#dialogXButton").click(gallery.closeForm);
		$("#UIButtonsCancel").click(gallery.closeForm);
		$("#UIButtonsSave").click(gallery.postGalleryData);
	}
	
	this.switchDescLangs = function(langKey){
		$("li[id^='lang_']").removeClass('current');
		$("#lang_"+langKey).addClass('current');
		$("div[id^='langWrapper']").hide();
		$("#langWrapper_"+langKey).show();
	}
	
	this.postGalleryData = function(){
		var postObj = {};
		$(".galleryData").each(function(){
			var lang = $(this).attr('rel');
			if (typeof lang != 'undefined') {
				if (typeof postObj[lang] == 'undefined') postObj[lang] = {};
				postObj[lang][$(this).attr('id').replace('_'+lang, '')] = $(this).val();
			} else postObj.tree_id = $(this).val();
		});
		
		$.post(jsVars.rootUrl+'admin/ajax/act/setGalleryInfo', postObj, function(jsonData){
			if (typeof jsonData.errors != 'undefined') {
				tree.render.showSpalshMessage(jsonData.errors.message, 5000);
			} else {
				gallery.closeForm();
			}		
		}, 'json');
	}
	
	this.toggleActivateGallery = function(btnObj, galleryId){
		$.post(jsVars.rootUrl+'admin/ajax/act/toggleGalleryActive', {tree_id: galleryId}, function(jsonData){
			if (jsonData.status == 1)
				btnObj.removeClass('inactive').addClass('activated').html('Активна');
			else 
				btnObj.removeClass('activated').addClass('inactive').html('Неактивна');
			
			tree.treeSettings[tree.currentBranchId].visible = jsonData.status;
		},'json');
	}
	
	this.addVideoItem = function(vtype, domObj){
		var html = '<div class="videoPopup" id="videoPopup">';
		html += '<form id="postVideoForm" action="'+jsVars.rootUrlFiles+'admin/addmedia" target="postIframe" method="POST" name="postForm">';
		html += '<label for="videoUrl">Линк на видео от Youtube.</label>';
		html += '<input id="videoUrl" type="text" name="videoUrl" /><input id="tree_id" class="dn" type="text" name="tree_id" value="'+$("#treeid").val()+'" />';
		html += '<button type="button" onclick="gallery.closeVideoForm()">Отказ</button><button onclick="gallery.addYoutubeVideo()" type="button">Добави</button>';
		html += '</div>';
		html += '</form><iframe style="display:none;" name="postIframe"></iframe>';
		domObj.after(html);
		$("#videoUrl").focus(function(){
			if ($(this).val() == 'Моля въведете линк на видеото') $(this).val('').css({background: '#FFFFFF'});
		});
		$("#videoPopup").css({margin: '32px 0 0 229px'});
	}
	
	this.addVideoItemPopUp = function(vtype, domObj){
		var html = '<div class="videoPopup" id="videoPopup">';
		html += '<form id="postVideoForm" action="'+jsVars.rootUrl+'admin/addmedia" target="postIframe" method="POST" name="postForm">';
		html += '<label for="videoUrl">Линк на видео от Youtube.</label>';
		html += '<input id="videoUrl" type="text" name="videoUrl" /><input id="tree_id" class="dn" type="text" name="tree_id" value="'+$("#treeid").val()+'" />';
		html += '<button type="button" onclick="gallery.closeVideoForm()">Отказ</button><button onclick="gallery.addYoutubeVideo()" type="button">Добави</button>';
		html += '</div>';
		html += '</form><iframe style="display:none;" name="postIframe"></iframe>';
		domObj.after(html);
		$("#videoUrl").focus(function(){
			if ($(this).val() == 'Моля въведете линк на видеото') $(this).val('').css({background: '#FFFFFF'});
		});
		$("#videoPopup").css({margin: '32px 0 0 229px'});
	}
	
	this.addYoutubeVideo = function(){
		if ($("#videoUrl").val() == '') {
			$("#videoUrl").val('Моля въведете линк на видеото').css({background: '#FAB9A0'});
			return;
		}
		$("#postVideoForm").submit();
		this.closeVideoForm();
	}
	
	this.closeVideoForm = function(){
		$("#videoPopup").remove();
	}
}

var gallery = new gallery();
function getIframeResultMedia(jsonString) {
	gallery.uploadComplete(jsonString);
}