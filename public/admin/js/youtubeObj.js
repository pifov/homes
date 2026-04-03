var youtube = function(){
	this.renderObj = new renderObjects();
	
	this.playVideo = function(videoLink, paramsObj){
		var patt=/v\%3D([A-z0-9-]+)/g;
		var matchArr = patt.exec(videoLink);
		var videoID = (matchArr != null)?matchArr[1]:videoLink;
		if (typeof paramsObj == 'undefined') paramsObj = {};
		if (typeof paramsObj.width == 'undefined') paramsObj.width = 800;
		if (typeof paramsObj.height == 'undefined') paramsObj.height = 500;
		if (typeof videoID == 'undefined') return;
		this.renderObj.toggleOverlay({'z-index': 50});
		$('body').append('<div id="youtubeVideo"></div>');
		$('#youtubeVideo').attr({id: 'youtubeVideo'})
		.css({background:'#999999', width:paramsObj.width, height:paramsObj.height, position:'absolute', top: (($(window).height()-paramsObj.height)/2)+$(document).scrollTop(), left: ($(document).width()-paramsObj.width)/2, 'z-index': 70});
		this.renderObj.createSimpleHTMLObject(
			{
				elementType:'a', 
				html: 'x', 
				attr: {
					href: 'javascript:;', 
					onclick:'javascript:youtubeObj.closeVideo()'
				}, 
				css: {
					color: '#fff', 
					position:'absolute', 
					border:'solid 3px #fff', 
					background:'#000', 
					width:25, 
					height:25,
					'border-radius': 16,
					'text-align': 'center',
					'text-decoration': 'none',
					margin: '-27px 0 0 797px',
					'font-size': 16,
					'font-weight': 'bold'
				}
			}, $('#youtubeVideo')
		);
		this.renderObj.createSimpleHTMLObject({elementType:'iframe', attr: {width: paramsObj.width, height:paramsObj.height, frameborder: 0, allowfullscreen: 'allowfullscreen', src: 'http://www.youtube.com/embed/'+videoID+'?autoplay=1'}}, $('#youtubeVideo'));
		//$('#youtubeVideo').append('<iframe width="800" height="500"; src="http://www.youtube.com/embed/'+videoID+'?autoplay=1" frameborder="0" allowfullscreen></iframe>');
	}
	
	this.closeVideo = function(){
		$("#youtubeVideo iframe").hide();
		$("#youtubeVideo").remove();
		this.renderObj.toggleOverlay({'z-index': 50});
	}
}

var youtubeObj = new youtube();