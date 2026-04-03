<?php
	require_once 'ConfigBase.php';

	class Config extends ConfigBase {

		

		function __construct(){
			$values = $this->getConfigArray();
			$this->defineConstants();
			if (!empty($values)) {
				foreach ($values as $key => $val) {
					$this->config_values[$key] = $val;
				}
			}
		}

		function getConstantsArray() {
			return array(
				'DB_USER' => 'homes',
				'DB_PASS' => 'jbVNH9UeP79j5v6L!',
				'DB_NAME' => 'home_statistics',
			);
		}

		function getConfigArray() {
			$configConstants = $this->_getConfigArray();
			$configConstants['LANGUAGES'] = array(
					'bg_BG' => 'BG'
			);
			$configConstants['LOGIN'] = array('Index', 'login');
			return $configConstants;
		}

		function getDefaultCss() {
			return array(
				'public/css/jquery-ui.min.css',
				'public/css/default.css?t=3',
				'public/css/font-awesome.min.css',
				'public/js/jq.messages/jq.messages.css',
				'https://fonts.googleapis.com/css?family=Rubik:400,400i,700,700i&amp;subset=cyrillic'
			);
		}

		function thirdPartyClasses() {
			return array(
				'phpmailer'
			);
		}
		
		function getDefaultJs( $position = 'bottom' ) {
			$refresh_param = 3;
			$jsFiles = array(
				'top' => array(
					Application::$_config->get("PUBLICURL").'js/jquery-1.11.2.min.js',
					Application::$_config->get("PUBLICURL").'js/jquery-ui.min.js',
					Application::$_config->get("PUBLICURL").'js/jquery.mobile.custom.min.js',
					Application::$_config->get("PUBLICURL").'js/localization.js',
					Application::$_config->get("PUBLICURL").'js/libs/ajaxrequest.lib.js?t='.$refresh_param,
					Application::$_config->get("PUBLICURL").'js/libs/checklists.lib.js?t='.$refresh_param,
				),
				'bottom' =>
					array(
						Application::$_config->get("PUBLICURL").'js/ui.render.objects.js',
						Application::$_config->get("PUBLICURL").'js/jq_tools.js',
						Application::$_config->get("PUBLICURL").'js/jquery.ui.touch-punch.min.js',
						
						Application::$_config->get("PUBLICURL").'js/libs/metricdata.lib.js?t='.$refresh_param,
						Application::$_config->get("PUBLICURL").'js/libs/ui.lib.js?t='.$refresh_param,
						Application::$_config->get("PUBLICURL").'js/jq.messages/jq.messages.js?t='.$refresh_param,
						// Application::$_config->PUBLICURL.'js/moving_background.js',
						Application::$_config->get("PUBLICURL").'js/Profile.js',
						Application::$_config->get("PUBLICURL").'js/main.js?t='.$refresh_param
					)
			);	
			return $jsFiles[$position];
		}

		function getDefaultMetas(){
			return array(
				array('http-equiv' => 'Content-Type', 'content' => 'text/html; charset=utf-8'),
				array('name' => 'Keywords', 'content' => 'Site'),
				array('name' => 'Description', 'content' => 'Site'),
				array('name' => 'Title', 'content' => 'Site'),
				array('name' => 'viewport', 'content' => 'width=device-width, initial-scale=1.0'),
			);
		}

		function getAdminMenuItems( $uRights ){
			 $menuItems = array(
				'bg_BG' => array(
					array('Начало', 'admin/home'),
					array('Изображения', 'admin/media'),
					array('Галерии', 'admin/gallery'),
					array('Филтри', 'admin/filters'),
					array('Форми', 'admin/forms'),
					array('Меню за сайта', 'admin/sitemenu'),
					array('Коментари', 'admin/comments'),
					array('Текстове', 'admin/localization',
						'submenu' => array(
							array( 'Преводи', 'admin/localization' ),
							array( 'Преводи за администрацията', 'admin/adminlocalization' )
						)
					),
					array('Администрация', 'admin/administration',
						'submenu' => array(
							array( 'Размери на снимки', 'admin/imagesizes' ),
							array( 'Подготвени списъци', 'admin/dropdowns' )
						)
					),
					array('Изход', 'admin/index/act/logout'),
				)	
			);

			if ( $uRights > 0 ) {
				unset($menuItems[$this->DEFAULTADMIN][1]);
				unset($menuItems[$this->DEFAULTADMIN][2]);
				unset($menuItems[$this->DEFAULTADMIN][3]);
				unset($menuItems[$this->DEFAULTADMIN][4]);
				unset($menuItems[$this->DEFAULTADMIN][5]);
				unset($menuItems[$this->DEFAULTADMIN][6]);
				unset($menuItems[$this->DEFAULTADMIN][7]);
				unset($menuItems[$this->DEFAULTADMIN][8]);
			}

			return $menuItems[$this->DEFAULTADMIN];
		}

		function getSiteMenuItems($lang){
			 $menuItems = array(
				'bg_BG' => array(
					array('НАЧАЛО', '', 'index'),
					array('ОБУЧЕНИЯ', 'obuchenia.html', 'trainings'),
					array('ДРУГИ РЕСУРСИ', 'drugi-resursi.html', 'resources'),
					array('АКТУАЛНО', 'actualno.html', 'actualno'),
					array('КОНТАКТИ', 'kontakti.html', 'contacts'),
				)
			);
			return $menuItems[$lang];
		}
	}
?>