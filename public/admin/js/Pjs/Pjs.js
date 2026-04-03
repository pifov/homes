var Pjs = function( basepath ){
	this.Basepath = basepath;
}

Pjs.prototype = {
	extend: function(){
		
	},
	newObject: function( objPath ){
		var objName = objPath.split('.').pop();
		if ( typeof window[ objName ] == 'undefined' ){
			this.loadJsFile( objPath, function(){
				var fn = (window || this);
				var newClass = new fn[ objName ]();
			});
		} else {
			var fn = (window || this);
			var newClass = new fn[ objName ]();
		}
		return newClass;
	},
	generateJsPath: function( objPath ){
		var objPathArray = objPath.split('.');
		var fileName = objPathArray.pop();
		var objPathFragment = objPathArray.join('/');
		return this.Basepath + '/'+ objPathFragment + '/' + fileName + '.js';
	},
	loadJsFile: function( objPath, callback ){
		var script = document.createElement("script");
		script.setAttribute("type", "text/javascript");
		console.log( this.generateJsPath( objPath ) );
		script.setAttribute("src", this.generateJsPath( objPath ) );
		script.addEventListener('load', callback );
		script.addEventListener('error', callback );
		document.getElementsByTagName("head")[0].appendChild(script);
	}
}

var Pjs = new Pjs( jsVars.PjsBasePath );