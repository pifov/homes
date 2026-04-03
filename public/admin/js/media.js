function Media( domContainer ){
	_self = this;
	
	this.mediaStore;
	this.mediaListImageSize = 1;
	this.mediaDomContainer = domContainer;
}

Media.prototype = {
	mediaCount: 10,
	loadedPages: 1,
	init: function(){
		this.mediaStore = new Store(false).setAddresses({
			loadUrl: 'admin/ajax/act/loadMediaItems'
		}).addParams({ 
				page: this.loadedPages, 
				items: this.mediaCount 
		}).onLoad(_self, function(){
			_self.renderMediaList();
		}).loadData();
	},
	loadNext: function(){
		//this.loadedPages++;
		//$.post(jsVars.rootUrl+'admin/ajax/act/loadMediaItems', { page: this.loadedPages, items: this.mediaCount }, function(){
			
		//}, 'json');
	},
	createMediaItem: function( mediaData ){
		var mediaCard = $("<div>").addClass('media_card');
		
		if (typeof mediaData.data.files[this.mediaListImageSize] != 'undefined' ) {
			var imgUrl = jsVars.galleryUrl+'/'+mediaData.data.files[this.mediaListImageSize].path.getValue();	
		} else {
			var imgUrl = jsVars.publicUrl+'admin/images/no_thumb.jpg';	
		}
		
		var img = $("<img>").attr("src", imgUrl );
		mediaCard.append( img );
		var imgSizes = $("<ul>").addClass("sizesList");
		for( var i in mediaData.data.files ) {
			if ( parseInt( i ) == this.mediaListImageSize || parseInt( i ) == 0 ) {
				continue;
			}
			var sizeLi = $("<li>").text( mediaData.data.files[i].is_width.getValue()+'x'+mediaData.data.files[i].is_height.getValue());
			imgSizes.append( sizeLi );
		}
		mediaCard.append( imgSizes );
		
		this.mediaDomContainer.append( mediaCard );
	},
	renderMediaList: function(){
		for(var i = 0; i < this.mediaStore.data.length; i++) {
			this.createMediaItem( this.mediaStore.data[i] );
		}
	}
}

var media = new Media( $(".imagesContainer") );
media.init();