function Location(){
	var _self = this;
	this.sameToAllLanguages = true;
}

Location.prototype = {
	setFromArray: function( value ){
		if (typeof value == 'object' && value.length != 'undefined') {
			return {lat: value[0], lng: value[1]};
		} else {
			return value;
		}
	},
	setData: function(fieldData, lang, value, treeId, allLangs) {
		this.treeId = treeId;
		this.cValue = this.setFromArray( value );
		this.fieldData = fieldData;
		this.fldKey = fieldData.field_key.value;
		this.lang = lang;
		this.allLangs = allLangs;
		for( var i in this.allLangs ) {
			this.firstLang = i;
			break;
		}
		this.autoParent = true;
	},
	setValue: function( latLng ){
		this.cValue = latLng;
		if ( this.sameToAllLanguages ) {
			this.setToAllLanguages();
		}
	},
	updateVisibleInputs: function(){
		this.inputElLat.val( this.cValue.lat );
		this.inputElLng.val( this.cValue.lng );
	},
	setToAllLanguages: function(){
		if ( this.lang == this.firstLang ) {
			for( var i in this.allLangs ) {
				if ( i != this.lang && this.cValue != "" ) {
					var elId = this.latInputId.replace(this.lang, i);
					$("#"+elId).val( this.cValue.lat );
					var elId = this.lngInputId.replace(this.lang, i);
					$("#"+elId).val( this.cValue.lng );
				}
			}
		}
	},
	removePopUp: function(){
		this.mapsWrapperOverlay.remove();
		delete this.marker;
	},
	visualizeCoordinates: function( googleLatLng ){
		var visibleStructure = "<strong>Lat:</strong> "+googleLatLng.lat()+"<strong>Lng:</strong> "+googleLatLng.lng();
		this.displayDiv.html( visibleStructure );
	},
	updateMarker: function(map, latlng){
		if (typeof this.marker == 'undefined')
			this.marker = new google.maps.Marker({
				  position: latlng,
				  map: map
			});
		else	
			this.marker.setPosition(latlng);
		this.visualizeCoordinates(latlng)
	},
	showMapsPopUp: function(){
		var _self = this;
		this.mapsWrapperOverlay = $("<div>").addClass("mapsPopUpOverlay");
		var mapsWrapper = $("<div>").addClass("mapsPopUpWrapper");
		var mapDiv = $("<div>").addClass("mapsCage").attr("id", "gMaps");
		this.displayDiv = $("<div>").addClass("coordinatesDisplay");
		var chooseButton = $("<button>").addClass("colorButtonBlue").text(local.getText('Избери локация', 'adminJsText'));
		var closeIcon = $("<a>").addClass("closeIcon");
		
		mapsWrapper.append( mapDiv );
		mapsWrapper.append( this.displayDiv );
		mapsWrapper.append( closeIcon );
		mapsWrapper.append( chooseButton );
		
		this.mapsWrapperOverlay.append( mapsWrapper );
		$("body").append( this.mapsWrapperOverlay );
		this.mapsWrapperOverlay.click(function(){
			_self.removePopUp();
		});
		closeIcon.click(function(){
			_self.removePopUp();
		});
		mapsWrapper.click(function(e){
			e.stopPropagation();
		});
		chooseButton.click(function(e){
			_self.updateVisibleInputs();
			_self.removePopUp();
		});
		var lat = 42.593533;
		var lng = 25.356445;
		
		if ( this.cValue.lat && this.cValue.lng ) {
			lat = this.cValue.lat;
			lng = this.cValue.lng;
		}
		
		var latlng = new google.maps.LatLng(lat, lng);
		var mapOptions = {
			zoom: 7,
			center: latlng,
			panControl: false,
			zoomControlOptions: {
				style: google.maps.ZoomControlStyle.SMALL
			},
			streetViewControl: false
		};
		map = new google.maps.Map(document.getElementById('gMaps'), mapOptions);
		if ( this.cValue.lat && this.cValue.lng ) {
			this.updateMarker(map, latlng);
		}	
		google.maps.event.addListener(map, 'click', function(e) {
			_self.updateMarker(map, e.latLng);
			_self.setValue({lat: e.latLng.lat(), lng: e.latLng.lng() });
		});
	},
	loadGoogleApi: function(){
		if ( typeof google == 'undefined' && $("script[data='gmapsAPI']").length == 0 ){
			var scriptEl = $("<script>").attr("data", "gmapsAPI").attr("type", "text/javascript").attr("src", "https://maps.google.com/maps/api/js?sensor=false");
			$("head").append(scriptEl);
		}
	},
	render: function( hackWrapper ){
		this.loadGoogleApi();
		var _self = this;
		var fldUserName = this.fieldData.field_name.value;
		var elName = 'formdata['+this.lang+']['+this.fldKey+'][lat]';
		this.latInputId = this.fldKey+'-'+this.lang+"_lat";
		var latLabel = $("<label>").attr("for", this.latInputId).text("Latitude").addClass("pr5");
		this.inputElLat = $("<input>").attr("id", this.latInputId).attr("type", "text").attr("name", elName).addClass("w25p");
		
		var elName = 'formdata['+this.lang+']['+this.fldKey+'][lng]';
		
		this.lngInputId = this.fldKey+'-'+this.lang+"_lng";
		var lngLabel = $("<label>").attr("for", this.lngInputId).text("Longitude").addClass("pr5");
		this.inputElLng = $("<input>").attr("id", this.lngInputId).attr("type", "text").attr("name", elName).addClass("w25p");
		var gPopUpBtn = $("<button>").attr("type", "button").addClass("colorButtonBlue").text(local.getText('Покажи Google Maps', 'adminJsText'));
		gPopUpBtn.click(function(){
			_self.showMapsPopUp();
		});
		
		var innerWrapper = $("<div>").addClass("location_inner_wrapper");
		
		innerWrapper.append( latLabel );
		innerWrapper.append( this.inputElLat );
		innerWrapper.append( lngLabel );
		innerWrapper.append( this.inputElLng );
		innerWrapper.append( gPopUpBtn );
		hackWrapper.append( innerWrapper );
		this.setValue( this.cValue );
		this.updateVisibleInputs();
	},
}