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
		$('#fileFld1').on('change', function(){
			if ($("#treeid").val() != '') {
				$("#uploadPreloader").removeClass("dn");
				$("#postForm").attr('target', 'uploadIframe'+$("iframe").length);
				$("#mediaListWrapper").after('<iframe name="uploadIframe'+$("iframe").length+'" id="uploadIframe'+$("iframe").length+'" class="dn"></iframe>'); 
				$("#postForm").submit();
			} else gallery.render.showSpalshMessage('Моля изберете галерия.', 3000);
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
			for(i in jsonData){
				var fileData = (typeof jsonData[i].files[2] == 'undefined')?jsonData[i].files[0]:jsonData[i].files[2];
				html += '<div class="mediaItem" id="mediaItem'+jsonData[i].id+'"><a href="javascript:;" onclick="javascript:gallery.delMedia('+jsonData[i].id+')" class="delMediaBtn"></a><img src="'+jsVars.galleryUrl+fileData.file_dir+'/'+fileData.file_name+'" width="160" alt="" /><br/>';
				html += '<p class="imageTitle">'+((jsonData[i].media_title == '')?'<span>без заглавие</span>':jsonData[i].media_title)+'</p>';
				html += '<div class="mediaButtonsWrapper"><a href="javascript:;" class="imgSizes" onclick="javascript:gallery.showSizesPopup('+jsonData[i].id+', $(this))"></a></div>';
				html += '</div>';
			}
			$("#mediaListWrapper").html(html);
			$(".imgSizes").click(function(e){
				e.stopPropagation();
			});
		}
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
			var html = '<div class="mediaItem dn" id="mediaItem'+newImage.id+'"><a href="javascript:;" onclick="javascript:gallery.delMedia('+newImage.id+')" class="delMediaBtn"></a><img src="'+jsVars.galleryUrl+newImage.files[2].file_dir+'/'+newImage.files[2].file_name+'" alt="" /><br/>';
			html += '<p class="imageTitle"><span>без заглавие</span></p></div>';
			$("#mediaListWrapper .nodata").remove();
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
			formWindow.find("#innerWrapper").html(html);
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
				btnObj.addClass('activated').html('Деактивиране');
			else 
				btnObj.removeClass('activated').html('Активиране');
			
			tree.treeSettings[tree.currentBranchId].visible = jsonData.status;
		},'json');
	}
}

var gallery = new gallery();
function getIframeResult(jsonString) {
	gallery.uploadComplete(jsonString);
}