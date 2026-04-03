class Profile {
	
	constructor(elements_ref){
		this.registerFormWrapper = elements_ref.regform;
		this.emailField = elements_ref.emailField;
		this.errorsContainer = elements_ref.errorsContainer;
		this.passwordFields = elements_ref.passwordFields;
		this.deleteProfileButtonEl = elements_ref.deleteProfileButton;
		
		this.login_name = elements_ref.loginName;
		this.login_password = elements_ref.loginPassword;
		
		this.errors = {}
		this.setEvents();
		
		this.sending = false;
	}
		
	setEvents(){
		var _self = this;
		this.registerFormWrapper.find('input').focus(function(){
			$(this).removeClass('fieldError');
		});
		
		this.deleteProfileButtonEl.click(function(){
			_self.deleteProfile();
		});
	}
		
	deleteProfile(){
		$.showDialogue('Вашият профил ще бъде изтрит автоматично след потвърждението и няма да може да бъде възстановен.<br />Ако промените решението си, регистрирайте нов профил<br />МОЛЯ, ПОТВЪРДЕТЕ ИЗТРИВАНЕТО', {
			title: "Изтриване на профил",
			modality: true,
			buttons: ['ok', 'cancel'],
			onBtnClick: function(btn){
				if ( btn == 'ok') {
					$.post(jsVars.rootUrl+'profile/deleteprofile', {clicked_btn: btn}, function(jsonResult){
						if (jsonResult.result = 'ok') {
							$.showDialogue('Вашият профил беше изтрит!', {
								title: "Профил",
								modality: true,
								buttons: ['ok'],
								afterClose: function(){
									document.location.href = jsVars.rootUrl;
								}
							});
						}
					}, 'json');
				}
			}
			
		});
	}
		
	checkEmail(email){
		var emailPattern = /^([A-Za-z0-9_\-\.])+\@([A-Za-z0-9_\-\.])+\.([A-Za-z]{2,4})$/;
		return emailPattern.test(email); 
	}
	
	clearErrors(){
		$(".errors_container").html('');
		$(".fieldError").removeClass('fieldError');
	}
	
	addErrorSigns(errors_list){
		for(let i = 0; i < errors_list.length; i++){
			let signEl = $("<i>").addClass("fa")
				.addClass("fa-exclamation-circle")
				.addClass("size28")
				.addClass("error_red")
				.addClass("position_right_outside")
				.attr("aria-hidden", "true");
			$("#"+errors_list[i].fieldId).parent().append(signEl);
		}
	}
	
	showErrors(errorsWrapperEl){
		$(".errors_container").html('');
		for(let idx in this.errors){
			let pEl = $('<p>').html(this.errors[idx]);
			$(".errors_container").append(pEl);
		}
	}
	
	checkregisterForm(wrapperEl){
		var _self = this;
		var postForm = true;
		_self.errors = [];
		wrapperEl.find("input[rel='requiredFld']").each(function(){
			if ($(this).val() == '') {
				_self.errors.push({
					fieldId: $(this).attr('id'),
					message: 'Моля, попълнете всички задължителни полета.'
				});
				$(this).addClass('fieldError');
				postForm = false;
			}
		});
		
		/* wrapperEl.find("input[rel='gdpr']").each(function(){
			if (!$(this).is(":checked")) {
				_self.errors.err2 = 'Регистрацията изисква да се съгласите с всички условия.';
				$(this).addClass('fieldError');
				postForm = false;
			}
		});
		*/
		if (!this.checkEmail(this.emailField.val())) {
			_self.errors.push({
				fieldId: this.emailField.attr('id'),
				message: 'Въвели сте невалиден e-mail.'
			});
			postForm = false;
		};

		if (postForm) {
			if (this.passwordFields[0].val().toLowerCase() != this.passwordFields[1].val().toLowerCase()) {
				_self.errors.push({
					fieldId: this.passwordFields[0].attr('id'),
					message: 'Въведените пароли не съвпадат.'
				});
				_self.errors.push({
					fieldId: this.passwordFields[1].attr('id'),
					message: 'Въведените пароли не съвпадат.'
				});
				postForm = false;
			}
		}
		
		return postForm;
	}
	
	gatherRegistrationData(){
		var postData = {};
		this.registerFormWrapper.find("input, textarea, select").not("input[rel='gdpr']").each(function(){
			postData[$(this).attr('id')] = $(this).val();
		});
		postData.gdpr = {};
		this.registerFormWrapper.find("input[rel='gdpr']").each(function(){
			postData.gdpr[$(this).attr('id')] = $(this).val();
		});
		return postData;
	}
	
	clearRegisterForm(){
		this.registerFormWrapper.find("input, textarea, select").val('');
		this.registerFormWrapper.find("input[rel='gdpr']").removeAttr('checked');
	}
	
	sendRegistrationData(){
		var _self = this;
		var postData = this.gatherRegistrationData();
		if (!this.sending) {
			this.sending = true;
			var	dialogue = $.showDialogue('', {
				modality: true,
				preloader: {
					type: 'circle'
				}
			});
			$.post(jsVars.rootUrl+'profile/create', postData, function(jsonResult){
				dialogue.closePopup();
				_self.sending = false;
				if (jsonResult.result == 'ok'){
					$.showDialogue('Регистрацията е успешна. На Вашия е-mail е изпратено съобщение с инструкция за активиране на профила.', {
						title: "Success",
						modality: true,
						buttons: ['ok']
					});
					_self.clearRegisterForm();
				} else if (jsonResult.result == 'error') {
					if ( jsonResult.error == 3 ) {
						$.showDialogue('Регистрация с такъв е-mail вече съществува.', {
							title: "Регистрация",
							modality: true,
							buttons: ['ok']
						});
					}
				}
			}, 'json');
		}
	}

	tryRegister() {
		//this.clearErrors();
		if (this.checkregisterForm(this.registerFormWrapper)) {
			this.sendRegistrationData();
		} else {
			this.addErrorSigns(this.errors);
			// this.showErrors(this.errorsContainer);
		}
	}
	
	tryLogin() {
		var postData = {
			'login_name': this.login_name.val(),
			'login_password': this.login_password.val(),
			'formKeyLogin': $("#formKeyLogin").val()
		}
		$.post(jsVars.rootUrl+'profile/login', postData, function(jsonResult){
			if (jsonResult.result == 'ok') {
				if ( jsVars.currentURI.indexOf('finish-order') > 1 || jsVars.currentURI.indexOf('profile') > -1 ) {
					document.location.reload();
				} else {
					document.location.href = jsVars.rootUrl;
				}
			} else if ( typeof jsonResult.errors != 'undefined' ) {
				var dialogue = $.showDialogue(jsonResult.errors[0], {
                    modality: true
                });
			}
		}, 'json');
	}
	
	sendPasswordRecoverEmail(email){
		var _self = this;
		if (email == '') {
			$.showDialogue('Въведете е-mail в полето.', {
				title: 'Забравена парола',
				modality: true,
				buttons: ['ok']
			});
			return;
		}
		
		
		var	dialogue = $.showDialogue('', {
			modality: true,
			preloader: {
				type: 'circle'
			}
		});
		
		if (!this.sending) {
			this.sending = true;
			$.post(jsVars.rootUrl+'profile/passwordrecover', {recover_email: email}, function(jsonResult){
				_self.sending = false;
				dialogue.closePopup();
				if (jsonResult.result == 'ok') {
					$.showDialogue("На посочения от Вас е-mail е изпратено съобщение с инструкции за промяна на Вашата парола", {
						title: 'Забравена парола',
						modality: true,
						buttons: ['ok']
					});
				} else if ( typeof jsonResult.result != 'error' ) {
					$.showDialogue(jsonResult.message, {
						title: 'Забравена парола',
						modality: true,
						buttons: ['ok']
					});
				}
				$("#recover-form-email").val('');
			}, 'json');
		}
	}
	
	changePassword(hash){
		var _self = this;
		let postForm = true;
		if (this.passwordFields[0].val().toLowerCase() != this.passwordFields[1].val().toLowerCase()) {
			_self.errors.err4 = 'Въведените пароли не съвпадат.';
			this.passwordFields[0].addClass('fieldError');
			this.passwordFields[1].addClass('fieldError');
			postForm = false;
		}
		if (this.passwordFields[0].val().length < 8) {
			_self.errors.err1 = 'Паролата трябва да е с поне 8 знака дължина.';
			postForm = false;
		}
		if ( postForm ) {
			let postObj = {
				'password': this.passwordFields[0].val(),
				'password1': this.passwordFields[1].val(),
				'hash': hash
			}
			if (!this.sending) {
				//this.sending = true;
				$.post(jsVars.rootUrl+'profile/passwordchange', postObj, function(jsonResult){
					_self.sending = false;
					if (jsonResult.result == 'ok') {
						$.showDialogue("Вашата парола беше променена. Можете да влезете в своя профил, използвайки новата парола.", {
							title: 'Промяна на парола',
							modality: true,
							buttons: ['ok']
						});
						_self.passwordFields[0].val('');
						_self.passwordFields[1].val('');
					} else {
						_self.errors.err2 = jsonResult.message;
						_self.showErrors();
					}
				}, 'json');
			}
		} else {
			_self.showErrors();
		}
	}
	
	updateProfileData(profileData){
		var _self = this;
		let postObj = {
			'name': $("#nameFld").val()
		}
		if (!this.sending) {
			$.post(jsVars.rootUrl+'profile/updateprofile', postObj, function(jsonResult){
				_self.sending = false;
				if (jsonResult.result == 'ok') {
					$.showDialogue("Вашата профилна информация беше обновена.", {
						title: 'Профил',
						modality: true,
						buttons: ['ok']
					});
				} else {
					_self.errors.err2 = jsonResult.message;
					_self.showErrors();
				}
			}, 'json');
		}
	}
}

$(document).ready(function(){
	profileObj = new Profile({
		'loginName': $("#fldLoginName"),
		'loginPassword': $("#fldLoginPassword"),
		'regform': $(".block_wrapper_signin"),
		'emailField': $('#fldEmail'),
		'errorsContainer': $('.errors_container'),
		'passwordFields': [
			$('#fldPassword1'), 
			$('#fldPassword2')
		],
		'deleteProfileButton': $("#deleteProfile")
	});
	
	$("#try-register").click(function(){
		profileObj.tryRegister();
	});
	
	$("#login-form-submit").click(function(){
		profileObj.tryLogin();
	});
	
	$("#check_all").click(function(){
		$(".checkbox-style").attr("checked", true);
	});
	
	$("#formKey").val(jsVars.formKey);

	$("#recover-button").click(function(){
		profileObj.sendPasswordRecoverEmail($("#recover-form-email").val());
	});
	
	$("#change-password-submit").click(function(){
		profileObj.changePassword($("#fldHash").val());
	});
	$("#save-profile-name").click(function(){
		profileObj.updateProfileData(
			{
				profileName: $("#name-fld").val()
			}
		);
	});
});