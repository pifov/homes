function Images(){
	var _self = this;
	
	this.store = new Store(false).setAddresses({
		loadUrl: 'admin/ajax/act/loadMediaItems'
	}).onLoad(this, function(){
		_self.renderMediaList();
	});
}

Images.prototype = {
	setData: function(fieldData, lang, value, treeId, allLangs) {
		this.treeId = treeId;
		this.cValue = (typeof value == 'object' && typeof value.length != 'undefined' )?value:[value];
		this.valuesArray = this.cValue;
		this.fieldData = fieldData;
		this.fldKey = fieldData.field_key.value;
		this.lang = lang;
		this.allLangs = allLangs;
	},
	renderMediaList: function(){
		var _self = this;
		var mediaData = this.valuesArray;
		mediaData.reverse();
		for( var i = 0; i < mediaData.length; i++ ){
			var imgData = this.store.getRecordBy('id', mediaData[i] )
			if ( imgData ) {
				this.addLoadedImage( imgData );
			} else {
				console.log('MISSING -> '+mediaData[i]);
			}
		}
		this.imagesList.sortable({
			items: '> li.loadedImagePreview',
			stop: function(){
				_self.updateSortOrder();
			}
		});
		this.imagesList.disableSelection();
	},
	updateSortOrder: function(){
		var fieldList = new Array();
		this.imagesList.find("li.loadedImagePreview").each(function(){
			fieldList.push( $(this).data('mediaid') );
		});
		this.setValue( fieldList.join(',') );
	},
	setValue: function( val ){
		this.cValue = val;
		this.valuesArray = this.cValue;
		this.inputCurrent.val( val );
	},
	removeOldImage: function( mediaObj ){
		var mediaId = parseInt( mediaObj.parent().data("mediaid") );
		var mediaIds = this.cValue;
		var newIds = new Array();
		for( var i = 0; i < mediaIds.length; i++ ) {
			if ( parseInt( mediaIds[i] ) == parseInt( mediaId ) ) {
				continue;
			}
			newIds.push( mediaIds[i] );
		}
		this.setValue( newIds.join(',') );
		mediaObj.parent().remove();
	},
	addLoadedImage: function( imageData ){
		var _self = this;
		var liEl = $("<li>").addClass("loadedImagePreview").attr("data-mediaid", imageData.id.value );
		var previewImg = $("<img>").attr("src", jsVars.galleryUrl+'/'+imageData.files[1].path.value );
		var imgOverflow = $("<div>").addClass('imgOverflow');
		var xButton = $("<span>").addClass('xButton');
		xButton.click(function(){
			_self.removeOldImage( $(this) );
		});
		imgOverflow.append( previewImg );
		liEl.append( imgOverflow );
		liEl.append( xButton );
		this.wrapper.find("ul").prepend( liEl );
	},
	addNewImage: function(){
		var _self = this;
		var fldKey = this.fieldData.field_key.value;
		var fileNum = this.wrapper.find("input[type='file']").length + 1;
		var elName = 'formdata['+this.lang+']['+fileNum+']['+fldKey+']';	
		var fileInput = $("<input>").attr("type", "file").attr("name", elName).css({display: 'none'});
		fileInput.on('change', function(){
			_self.renderNewImageElement( $(this) );
		});
		fileInput.click();
	},
	renderNewImageElement: function( inputEl ){
		var liEl = $("<li>").addClass("newImagePreview");
		if (inputEl[0].files && inputEl[0].files[0]) {
			var reader = new FileReader();
			var previewImg = $("<img>");
			reader.onload = function (e) {
                previewImg.attr('src', e.target.result).height('100%');
            };
            reader.readAsDataURL(inputEl[0].files[0]);
		}
		var imgOverflow = $("<div>").addClass('imgOverflow');
		var xButton = $("<span>").addClass('xButton');
		xButton.click(function(){
			$(this).parent().remove();
		});
		imgOverflow.append( previewImg );
		liEl.append( imgOverflow );
		liEl.append( inputEl );
		liEl.append( xButton );
		this.wrapper.find("ul").prepend( liEl );
	},
	addShowVideoDialogue: function( wrapper ){
		if ( $("#videoDialogueInput").length ) {
			return;
		}
		var dialogueWrapper = $("<div>").addClass('videoDialogue');
		var xButton = $("<span>").addClass('xButton');
		xButton.click(function(){
			$(this).parent().remove();
		});
		var inputEl = $("<input>").attr("id", "videoDialogueInput");
		var addBtn = $("<span>").addClass("addVideoBtn").html( local.getText('Добави', 'adminJsText') );

		dialogueWrapper.append( xButton );
		dialogueWrapper.append( inputEl );
		dialogueWrapper.append( addBtn );
		wrapper.append( dialogueWrapper );
	},
	renderAddImageElement: function(){
		var _self = this;
		var activeElImage = $("<a>")
			.addClass("addImageButton")
			.attr("href", "javascript:;")
			.html( local.getText('Добави', 'adminJsText') +'<br />' + local.getText('снимка', 'adminJsText'));
		var activeElVideo = $("<a>")
			.addClass("addImageButton")
			.attr("href", "javascript:;")
			.html( local.getText('Добави', 'adminJsText') +'<br />' + local.getText('видео', 'adminJsText'));

		activeElImage.click(function(){
			_self.addNewImage();
		});
		
		activeElVideo.click(function(){
			_self.addShowVideoDialogue( $(this).parent() );
		});
		
		var liEl = $("<li>").addClass("newImageLi").append( activeElImage );
		liEl.append( activeElVideo );

		return liEl;
	},
	render: function( hackWrapper ){
		var fldKey = this.fieldData.field_key.value;
		var fldUserName = this.fieldData.field_name.value;
		
		var elId = fldKey+'-'+this.lang;
		var elName = 'formdata['+this.lang+']['+fldKey+']';
		var elNameCurr = 'formdata['+this.lang+']['+fldKey+'_current]';
		this.wrapper = $('<fieldset>').attr("id",  fldKey+'_wrapper').addClass("imagesFormComponent");

		var fieldLabel = $("<legend>").html( fldUserName );
		this.inputCurrent = $("<input>").attr("id", elId).attr("type", "hidden").attr("name", elNameCurr ).val( this.cValue );
		this.imagesList = $("<ul>");
		
		this.imagesList.append( this.renderAddImageElement() );
		
		this.wrapper.append( fieldLabel );
		this.wrapper.append( this.inputCurrent );
		this.wrapper.append( this.imagesList );

		hackWrapper.append( this.wrapper );
		this.loadImages();
	},
	loadImages: function(){
		if ( this.cValue != '' ) {
			this.store.addParams({ 
				page: 1, 
				items: 20,
				mediaIds: this.cValue
			}).loadData();	
		}
	}
}