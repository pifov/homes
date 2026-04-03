class googleMap {
	constructor(elId, mapInitParams) {
		this.defaultMapInitParams = {
			center: {lat: 42.5024145, lng: 25.5260828},
			zoom: 8
		}
		mapInitParams = (typeof mapInitParams == 'undefined')?{}:mapInitParams;
		this.mapInitParams = this.setDefaults(mapInitParams)  
		this.markers = [];
		this.markerClickCallBack = false;
		this.mapEl = document.getElementById(elId);
		this.initMap();
		this.postParameters = {};
	}
	
	setDefaults(paramsObj) {
		var obj = paramsObj;
		for(let i in this.defaultMapInitParams) {
			if (typeof obj[i] == 'undefined')
				obj[i] = this.defaultMapInitParams[i];
		}

		return obj;
	}
	
	initMap(){
        this.map = new google.maps.Map(this.mapEl, this.mapInitParams);
	}
	
	updateCurrentPossition(){
		let _self = this;
		navigator.geolocation.getCurrentPosition(function(position) {
			var pos = {
				lat: position.coords.latitude,
				lng: position.coords.longitude
			};
			_self.setMapCenter(pos);
			_self.setZoom(14);
			_self.curretnPositionMarker = new google.maps.Marker({
				position: pos,
				map: _self.map, 
				title: 'Текущо местонахождение',
				draggable: true,
				icon: 'https://autocat.pagebg.com/public/images/user_pin.png'
			});
		});
		
	}
	
	setZoom(zoom) {
		this.map.setZoom(zoom);
	}
	
	setMapCenter(lat_lng){
		this.map.setCenter(lat_lng);
	}
	
	setPostParameters(parameters) {
		this.postParameters = parameters;
	}
	
	addMarker(markerData){
		var _self = this;
		var uluru = {lat: parseFloat(markerData.place_location[0]), lng: parseFloat(markerData.place_location[1])};
		var marker = new google.maps.Marker({
			position: uluru,
			title: markerData.place_name, 
			map: this.map,
			objectdata: markerData
		});
		marker.addListener('click', function() {
			if (typeof _self.markerClickCallBack == 'function') {
				_self.markerClickCallBack(marker.objectdata)
			} else {
				console.log('markerClickCallBack is not set.')
			}
        });
		return marker;
	}
	
	setMarkerClickCallback(func){
		this.markerClickCallBack = func;
	}
	
	addMarkers(markersData){
		for(let i = 0; i < markersData.length; i++){
			this.markers.push(this.addMarker(markersData[i]))
		}
	}
	
	removeMarkers(){
		for(let i = 0; i < this.markers.length; i++){
			this.markers[i].setMap(null);
		}
		this.markers = [];
	}
	
	loadObjects(){
		var _self = this;
		let map_center = this.map.getCenter();
		this.postParameters['current_location'] = {'lat': map_center.lat() , 'lng': map_center.lng()};
		$.post(jsVars.rootUrl+'api/getobjects', this.postParameters, function(jsonData){
			if (jsonData.result == 1){
				_self.addMarkers(jsonData.data)
			}
		}, 'json');
	}
}
