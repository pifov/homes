var googleMaps = function(){
	this.map;
	this.defaultSettings = {zoom: 7, center: new google.maps.LatLng(42.674359, 25.246582), mapTypeId: google.maps.MapTypeId.HYBRID, maxZoom: 17};
	this.markers = {};
	this.boubbleWindow = [];
	this.markerBounds = new google.maps.LatLngBounds();
	
	this.setDefaults = function(key, paramsObj) {
		if (typeof paramsObj == 'undefined') {
			if (typeof this[key] == 'undefined') return {};
			return this[key];
		}

		var obj = paramsObj;
		for(i in this[key]) {
			if (typeof obj[i] == 'undefined')
				obj[i] = this[key][i];
		}

		return obj;
	}

	this.init = function() {
		this.setMap(domID, settings);
	}
	
	this.setMap = function(domObj, settingObj) {
		var mapsSettings = this.setDefaults('defaultSettings', settingObj);
		this.map = new google.maps.Map(document.getElementById(domObj), mapsSettings);
	}
	
	this.addMarkers = function(jsonData){
		for(i in jsonData) {
			this.addMarker(jsonData[i]);
		}
	}
	
	this.addMarker = function(jsonData){
		var map = this.map;
		this.markers[jsonData.id] = new google.maps.Marker({
			position: new google.maps.LatLng(jsonData.marker_lat, jsonData.marker_lng),
			map: map, 
			title: jsonData.title
		});	
		
		this.createInfoWindow(jsonData.id, jsonData.address_text);
	}
	
	this.fitToMarkerBounds = function(maxZoom){
		for(i in this.markers) {
			this.markerBounds.extend(this.markers[i].getPosition());
		}
		this.map.fitBounds(this.markerBounds);
		this.map.setZoom(maxZoom);
	}
	
	this.createInfoWindow = function(markerId, bText){
		if (bText) {
			this.markers[markerId].boubbleWindow = new google.maps.InfoWindow({maxWidth: 430, content: bText});
			
			google.maps.event.addListener(this.markers[markerId], 'click', function() {
				gMaps.markers[markerId].boubbleWindow.open(gMaps.map, gMaps.markers[markerId]);
			});
		}	
	}
}

var gMaps = new googleMaps();
$(document).ready(function(){
	gMaps.setMap('gmaps', {center: new google.maps.LatLng(jsVars.gmaps.lat, jsVars.gmaps.lng), zoom: 15, mapTypeId: google.maps.MapTypeId.ROADMAP});
	gMaps.addMarker({marker_lat: jsVars.gmaps.lat, marker_lng: jsVars.gmaps.lng, title: ''});
});