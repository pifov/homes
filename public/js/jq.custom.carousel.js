(function ( $ ) {
	$.fn.setCarousel = function( options ) {
		return this.each(function(){
			if ( typeof options == 'undefined' ){
				options = {};
			}

			var defaultOptions = {
				speed: 700,
				interval: 12000,
				outerWrapperExpand: 0,
				fillContainer: false,
				initialRatio: 2.245614035087719,
				transition: 'slider',
				navigator: {
					mainStyles: {
						'position': 'absolute',
						'right': 50,
						'bottom':46,
						'list-style': 'none',
						'z-index': 400
					},
					buttonStyles: {
						'float': 'left',
						'margin-right': 5,
						'width': 17,
						'height': 17,
						'border-radius':9,
						'background': '#93aec9',
						'cursor': 'pointer'
					},
					buttonColor: '#93aec9',
					buttonActiveColor: '#7ACEF4'
				}
			};

			var usedOptions = $.extend(true, defaultOptions, options);
			var _self = this;
			var outerWrapper = $("<div>").css({'position': 'relative', 'overflow':'hidden'}).attr("class", "outerCarouselWrapper");
			var carouselWrapper = $(this);
			var carouselWrapperUl = carouselWrapper.find('ul');
			carouselWrapperUl.css({'overflow':'hidden', 'height': outerWrapper.width() / usedOptions.initialRatio});
			var navUl;
			var liArray = carouselWrapperUl.find('li');
			var liCount = liArray.length;
			var intervalHandle = false;
			var imageWidth;
			var imageHeight;

			this.waitForImages = function( callback ){
				var images = carouselWrapper.find('img');
				if ( images.length == 0 ) {
					callback(0);
					return;
				}

				var imgsReady = 0;
				var imgsCount = images.length;

				var imageLoaded = function(){
					imgsReady++;
					if ( imgsReady == imgsCount ) {
						callback( imgsReady );
					}
				}

				images.each(function(){
					var imgObj = new Image();
					imgObj.onload = imageLoaded;
					imgObj.onerror = imageLoaded;
					imgObj.src = $(this).attr('src');
				});
			}

			this.setStrcuture = function(){
				carouselWrapper.after( outerWrapper );
				carouselWrapper.appendTo( outerWrapper );
				carouselWrapper.show();
				outerWrapper.css({'height': outerWrapper.width() / usedOptions.initialRatio });
			}

			this.init = function(){
				if ( usedOptions.fillContainer ) {
					liArray.css({width: carouselWrapper.width(), 'position': 'relative'});
					carouselWrapper.find('img').css({width: carouselWrapper.width()});
				}

				imageWidth = carouselWrapper.find('img').width();
				imageHeight = carouselWrapper.find('img').height();
				carouselWrapper.css({
					'width': '100%',
					'height': imageHeight,
					'overflow': 'hidden',
					'position': 'relative'
				});

				liArray.each(function(){
					$(this).attr("data-id", $(this).index());
				});

				liArray.hover(function(){
					clearInterval( intervalHandle );
				}, function(){
					_self.setSliderInterval();
				});

				switch(usedOptions.transition){
					case 'slider':
						liArray.css({
							'float':'left'
						});
						carouselWrapperUl.css({
							'position': 'absolute',
							'list-style': 'none',
							'height': imageHeight,
							'width': liCount * imageWidth
						});
					break;
					case 'crossdisolve':
						liArray.css({
							'position':'absolute'
						});
						carouselWrapperUl.css({
							'list-style': 'none',
							'height': imageHeight,
							'width': imageWidth
						});
						carouselWrapperUl.find("li").hide();
						carouselWrapperUl.find("li:first").show();
					break;
				}

				this.setSliderInterval();

				$(window).resize(function(){
					liArray.css({width: carouselWrapper.width()});
					carouselWrapper.find('img').css({width: carouselWrapper.width()});
					imageWidth = carouselWrapper.find('img').width();
					imageHeight = carouselWrapper.find('img').height();
					carouselWrapper.css({
						'width': '100%',
						'height': imageHeight,
						'overflow': 'hidden',
						'position': 'relative'
					});
					switch(usedOptions.transition){
						case 'slider':
							carouselWrapperUl.css({
								'position': 'absolute',
								'list-style': 'none',
								'height': imageHeight,
								'width': liCount * imageWidth
							});
						break;
						case 'crossdisolve':
							carouselWrapperUl.css({
								'list-style': 'none',
								'height': imageHeight,
								'width': imageWidth
							});
						break;
					}
					outerWrapper.css({
						'height': imageHeight
					});
				});
			}

			this.setSliderInterval = function(){
				if ( liCount  < 2 ) {
					return;
				}
				if ( intervalHandle != false ) {
					clearInterval( intervalHandle );
				}
				intervalHandle = setInterval(function(){
					var nextSlide = (navUl.find('li.activeSlide').next().index() > 0)?navUl.find('li.activeSlide').next().index():0;
					_self.slideTo( nextSlide );
				}, usedOptions.interval);
			}

			this.slide = function(dir, callback) {
				if ( dir == 'left' ) {
					carouselWrapperUl.animate({'left': -imageWidth}, usedOptions.speed, function(){
						$(this).find('li:first-child').appendTo( $(this) );
						$(this).css({'left': 0});
						if ( typeof callback == 'function') {
							callback( _self.liNum );
						}
					});
				} else {
					carouselWrapperUl.find('li:last-child').prependTo( carouselWrapperUl );
					carouselWrapperUl.css({'left': -imageWidth});
					carouselWrapperUl.animate({'left': 0}, usedOptions.speed, function(){
						if ( typeof callback == 'function') {
							callback( _self.liNum );
						}
					});
				}
			}

			this.slideTo = function( slideNum ) {
				switch(usedOptions.transition){
					case 'slider':
						currentSlideId = parseInt( carouselWrapperUl.find('li:first-child').data('id') );
						if ( currentSlideId < slideNum || (liArray.length-1) == currentSlideId ) {
							carouselWrapperUl.find('li:first-child').after( carouselWrapperUl.find("li[data-id='"+slideNum+"']").detach() );
							_self.slide('left');
						} else {
							carouselWrapperUl.find("li[data-id='"+slideNum+"']").appendTo( carouselWrapperUl );
							_self.slide('right');
						}
					break;
					case 'crossdisolve':
						var currentSlide = carouselWrapperUl.find('li:visible');
						var cSlideNum = carouselWrapperUl.data("id");
						if ( cSlideNum != slideNum ) {
							var nextSlide = carouselWrapperUl.find("li[data-id='"+slideNum+"']");
							currentSlide.fadeOut(usedOptions.speed);
							nextSlide.fadeIn(usedOptions.speed);
						}
					break;
				}
				this.updateNav( slideNum );
			}

			this.updateNav = function( navNum ){
				if ( typeof navNum == 'undefined') {
					this.liNum = parseInt( carouselWrapperUl.find('li:first-child').data('id') );
				} else {
					this.liNum = navNum;
				}
				navUl.find('li.activeSlide').css({'background-color': usedOptions.navigator.buttonColor }).removeClass('activeSlide');
				navUl.find('li').eq( this.liNum ).css({'background-color': usedOptions.navigator.buttonActiveColor }).addClass('activeSlide');
			}

			this.addNavigation = function(){
				if ( liCount  < 2 ) {
					return;
				}
				navUl = $("<ul>").css( usedOptions.navigator.mainStyles );
				for( var i = 0; i < liCount; i++) {
					var navLi = $('<li>').css( usedOptions.navigator.buttonStyles );
					navUl.append( navLi );
				}
				outerWrapper.css({ 'height':imageHeight + usedOptions.outerWrapperExpand });
				outerWrapper.append( navUl );
				navUl.find('li').click(function(){
					_self.updateNav( $(this).index() );
					_self.slideTo( $(this).index() );
				});
				navUl.hover(function(){
					clearInterval( intervalHandle );
				}, function(){
					_self.setSliderInterval();
				});
			}

			this.waitForImages(function(){
				_self.init();
				_self.addNavigation();
				_self.updateNav();
				$('.preloader_view').removeClass('preloader_view');
			});

			this.setStrcuture();
		});
	}
}( jQuery ));