class AjaxRequest {
    constructor(config){
        this.url = config.host;
        if (typeof config.port != 'undefined'){
            this.url += ':'+config.port;
        }
        this.url += "/"
        this.pending_requests = {};
        this.default_params = config.default_params;
    }

    setProducts(product) {
        this.default_params.product = product;
    }

    add_default(post_params){
        for(var i in this.default_params) {
            post_params[i] = this.default_params[i];
        }
        return post_params;
    }

    make_get_request(uri, callback){
        $.ajax({
            method: "GET",
            url: this.url+uri,
            headers: {
                "Accept" : "application/json; charset=utf-8"
            },
            contentType:"application/json; charset=utf-8",
            dataType: 'json',
            success: function (responseJson) {
                callback(responseJson);
            }
        });
    }
	
    make_post_request(uri, post_params, callback) {
        var key = md5(uri);
        var _self = this;
        post_params = this.add_default(post_params);
        if (typeof this.pending_requests[key] == 'undefined') {
            this.pending_requests[key] = 'executing';
            $.ajax({
                method: "POST",
                url: this.url+uri,
                data: post_params,
                headers: {
                    "Accept" : "application/json; charset=utf-8"
                },
                //contentType:"application/json; charset=utf-8",
                dataType: 'json',
                success: function (responseJson) {
                    callback(responseJson);
                    delete _self.pending_requests[key];
                }
            });
        }
    }
}