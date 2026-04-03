<?php 
	class AdminController extends BaseController {
		public $version = '1.0.130728';
		public $LOGIN = array('Admin', 'index');

		function needsLogin(){
			return array(
				'homeAction','formsAction','galleryAction','filtersAction','commentsAction', 'localizationAction', 'imagesizesAction'
			);
		}

		function preAction(){
			$this->view->layout = 'admin';
			Application::$_css->clearCss();
			Application::$_css->addCss(Application::$_config->PUBLICURL.'admin/admin.css');
			Application::$_css->addCss(Application::$_config->PUBLICURL.'admin/form_components.css');
			Application::$_css->addCss(Application::$_config->PUBLICURL.'admin/treeview/admin_treeview.css');
			Application::$_css->addCss(Application::$_config->PUBLICURL.'css/overcast/jquery-ui-1.10.2.custom.min.css');

			Application::$_js->addJs(Application::$_config->PUBLICURL.'js/jq_tools.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/field.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/record.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/store.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/ui.render.objects.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/admin.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/treemanager.js');

			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/Pjs/Pjs.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/Pjs/form/Images.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/Pjs/form/Sorting.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/Pjs/form/Multilist.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/Pjs/form/Location.js');

			Application::$_js->setVariable(array('languagesJson' => Application::$_config->LANGUAGES));
			Application::$_js->setVariable(array('defaultLanguage' => Application::$_config->DEFAULTLANGUAGE));
			Application::$_js->setVariable(array('PjsBasePath' => Application::$_config->PJSBASEPATH));
			$this->admin = new Admin( Application::$_config->DEFAULTADMIN );
			$this->storageObj = new storage\Storage();
			$this->formsManager = new forms\FormsManager();

			$menu = Application::$_config->getAdminMenuItems( Application::$_loggeduser->userinfo['rights'] );
			$this->view->adminmenu = $menu;
		}

		function indexAction(){
			$this->view->layout = 'login';
			if ($this->_params->act == 'logout') {
				$this->admin->logOut();
			}
			$this->view->render();
		}

		function homeAction() {
			$sysManager = new systemcheck\Manager();

			if ( !$sysManager->check() ){
				$this->redirect('admin/administration');
			}
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/tiny_mce/jquery.tinymce.js');
			Application::$_js->setVariable(array('formsJson' => $this->formsManager->loadForms()));
			$this->view->render();
		}

		function commentsAction(){
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/comments.js');
			$cpage = ($this->_params->cpage != '')?$this->_params->cpage:1;
			$comments = DBrecord::model()->select("c.*, up.more_info")
										->from('comments c')
										->leftjoin('user_profiles up', 'up.id = c.user_id')
										->order('ctime DESC')->paged(50, $cpage)->queryAll();
			$this->view->comments = array();								
			foreach($comments['rows'] as $val) {
				$val['more_info'] = unserialize($val['more_info']);
				$this->view->comments[] = $val; 
			}
			$this->view->render();
		}

		function formsAction() {
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/forms.js');
			$this->view->render();
		}

		function imagesizesAction() {
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/ui.table.renderer.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/imagesizes.js');
			$this->view->render();
		}

		function dropdownsAction() {
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/ui.table.renderer.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/dropdowns.js');
			$this->view->render();
		}

		function mediaAction() {
			Application::$_css->addCss(Application::$_config->PUBLICURL.'admin/mediapage.css');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/media.js', false, 'bottom');

			$this->view->render();
		}

		function galleryAction() {
			Application::$_js->removeJs(Application::$_config->PUBLICURL.'admin/js/admin.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/gallery.js');
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/youtubeObj.js');
			$this->view->imagesData = $this->admin->loadImageSets();
			$result = DBrecord::model()->select()->from('adm_image_sizes')->where('is_resize = 1')->queryAll();
			$adminSize = DBrecord::model()->select()->from('adm_image_sizes')->where('is_set_id = 0')->queryAll();
			$imageSizes = array();
			foreach($result['rows'] as $is) $imageSizes[$is['is_id']] = $is;
			Application::$_js->setVariable(array('imageSizesJson' => $imageSizes));
			Application::$_js->setVariable(array('imageSetsJson' => $this->view->imagesData));
			if ($adminSize)
				Application::$_js->setVariable(array('adminSizeID' => $adminSize['rows'][0]['is_id']));
			else
				Application::$_js->setVariable(array('warning' => array('Няма размер за снимки в администрацията. В таблица "adm_image_sizes" трябва да има задължително размер с "is_set_id = 0" и "is_width = 160, is_height = 125"')));
			$this->view->render();
		}

		function filtersAction() {
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/filters.js');
			$this->view->render();
		}

		function localizationAction() {
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/texts.js');
			$texts = DBrecord::model()->select()->from('site_texts')->where("`group` NOT IN ('admin', 'adminJsText')")->queryAll();
			$this->view->siteTexts = array();
			foreach($texts['rows'] as $txt){
				$this->view->siteTexts[$txt['group']][$txt['key']][$txt['lang']] = $txt;
			}
			$this->view->render();
		}

		function adminlocalizationAction() {
			Application::$_js->addJs(Application::$_config->PUBLICURL.'admin/js/texts.js');
			$texts = DBrecord::model()->select()->from('site_texts')->where("`group` IN ('admin', 'adminJsText')")->queryAll();
			$langArr = explode('_', Application::$_config->ADMINMENUSLANGUAGE);
			$this->view->adminLangs = array(
				'bg_BG' => 'BG',
				Application::$_config->ADMINMENUSLANGUAGE => $langArr[1]
			);

			$this->view->siteTexts = array();
			foreach($texts['rows'] as $txt){
				$this->view->siteTexts[$txt['group']][$txt['key']][$txt['lang']] = $txt;
			}
			$this->view->render();
		}

		function getYouTubeKey($link){
			preg_match("#(?<=v=)[a-zA-Z0-9-]+(?=&)|(?<=v\/)[^&\n]+(?=\?)|(?<=v=)[^&\n]+|(?<=youtu.be/)[^&\n]+#", $link, $matches);
			return $matches[0];
		}

		function addmediaAction(){
			if ($this->_params->isPost()) {
				if ($this->_params->getPost('videoUrl') != '') {
					$fieldArray = array('tree_id' => (int)$this->_params->getPost('tree_id'), 'media_link' => $this->getYouTubeKey($this->_params->getPost('videoUrl')), 'media_type' => 'video/youtube');
					$res = DBrecord::model()->insert('adm_media', $fieldArray)->exec();
					$res['youtubeKey'] =  $this->getYouTubeKey($this->_params->getPost('videoUrl'));
				} else {
					$imgSizes = $this->admin->loadImageSizes();
					$uploadedImg = Fileupload::uploadfile(
						array(
							'file' => $_FILES['fileFld1'],
							'uploadDir' => Application::$_config->UPLOAD_DIR.'/gallery/',
							'createdestination' => true, 
							'allowed_types' => array ('jpg','png','gif')
						)
					);

					if ($uploadedImg['error_code'] == 0) {
						$mediaManager = new media\MediaManager();
						$mediaManager->updateOrderByTreeId( $_POST['tree_id'] );
						$fieldArray = array('tree_id' => (int)$_POST['tree_id']);
						$fieldArray['media_type'] = $_FILES['fileFld1']['type'];
						$fieldArray['media_order'] = 10;
						$res = DBrecord::model()->insert('adm_media', $fieldArray)->exec();
						DBrecord::model()->insert('adm_media_info', array(
							'media_id' => $res['id'],
							'lang' => Application::$_config->DEFAULTLANGUAGE,
							'media_title' => '',
							'media_desc' => ''
							)
						)->exec();
						$fieldArray = array('media_id' => $res['id'], 'file_size_id' => 0, 'file_dir' => $this->admin->extractLocalPath($uploadedImg['destination'], Application::$_config->UPLOAD_DIR) , 'file_name' => $uploadedImg['filename']);
						DBrecord::model()->insert('adm_media_files', $fieldArray)->exec();
						if ($imgSizes){
							foreach($imgSizes['rows'] as $size) {
								$method = $size['is_resize_method'];
								$image = Imagetools::Model(array('uploadDirBase' => Application::$_config->UPLOAD_DIR, 'subDir' => 'gallery'))
								->loadImage($uploadedImg['destination'].'/'.$uploadedImg['filename'])
								->$method($size['is_width'], $size['is_height'])
								->save('', false, true);
								$res['files'][$size['is_id']] = array('file_dir' => $this->admin->extractLocalPath($image['dirname'], Application::$_config->UPLOAD_DIR), 'file_name' => $image['filename'], 'is_set_id' => $size['is_set_id']);
								if ( $size['is_set_id'] == 0 ) {
									$res['adminThumbnail'] = $res['files'][$size['is_id']];
								}
								$fieldArray = array('media_id' => $res['id'], 'file_size_id' => $size['is_id'], 'file_dir' => $this->admin->extractLocalPath($image['dirname'], Application::$_config->UPLOAD_DIR), 'file_name' => $image['filename']);
								DBrecord::model()->insert('adm_media_files', $fieldArray)->exec();
							}
						}
					} else $res['error'] = $uploadedImg;
				}
				$res['type'] = 'addMedia';
				echo '<script type="text/javascript">
						parent.getIframeResultMedia('.json_encode($res).');
					</script>';
			}
			die();
		}

		function postdataAction(){
			if ($this->_params->isPost()) {
				$formData = $this->_params->getPost('formdata');
				$lang = key(Application::$_config->LANGUAGES);

				$treeid = (int)$formData[$lang]['tree_id'];
				$userId = Application::$_loggeduser->userinfo['user_id'];

				$formsManager = new forms\FormsManager();
				$formsData = $formsManager->getFormDataForTreeId( $treeid );

				$storageItem = new storage\Record($userId, null, $treeid);
				$storageItem->setFormData( $formsData );

				if ( isset( $formData[$lang]['id'] ) ) {
					$storageItem->setStorageId( $formData[$lang]['id'] );
				} else {
					$storageItem->createStorage();
				}

				foreach( Application::$_config->LANGUAGES as $lang => $langName ) {
					if (isset($_FILES['formdata']))	{
						$uploadedFiles = $this->admin->getFilesData($_FILES['formdata'], $lang);
					}
					foreach( $formsData['fields'] as $field ){
						$fieldName = $field['field_key'];
						switch($field['field_type_id']) {
							case '6':
								$uploadedImg = Fileupload::uploadfile(
									array(
										'file' => $uploadedFiles[$fieldName],
										'filename' => '',
										'destination' => Application::$_config->UPLOAD_DIR.'/original/',
										'createdestination' => true,
										'allowed_types' => array ('jpg','png','gif')
									)
								);
								if ($uploadedImg['error_code'] == 0) {
									if(isset($field['imgsizes'])) {
										Imagetools::Model()
											->loadImage(Application::$_config->UPLOAD_DIR.'/original/'.$uploadedImg['filename'])
											->fitTo(100, 100)
											->save(Application::$_config->UPLOAD_DIR.'/adminlist/'.$uploadedImg['filename']);
										foreach($field['imgsizes'] as $img) {
											$watermarkPath = !empty( $img['watermark_image'] )?Application::$_config->UPLOAD_DIR.'/watermarks/'.$img['watermark_image']:'';
											$method = $img['is_resize_method'];
											Imagetools::Model()
											->loadImage(Application::$_config->UPLOAD_DIR.'/original/'.$uploadedImg['filename'])
											->$method($img['is_width'], $img['is_height'])
											->addWaterMark( $watermarkPath )
											->save(Application::$_config->UPLOAD_DIR.'/'.$img['is_width'].'x'.$img['is_height'].'/'.$uploadedImg['filename']);
										}
										$storageItem->addField($fieldName, $uploadedImg['filename'], $lang);
									}
								} else {
									$storageItem->addField($fieldName, $formData[$lang][$fieldName.'_current'], $lang);
								}
							break;
							case '7':
								$uploadedFile = Fileupload::uploadfile(
									array(
										'file' => $uploadedFiles[$fieldName],
										'filename' => '',
										'destination' => Application::$_config->UPLOAD_DIR.'/files/',
										'createdestination' => true,
										'allowed_types' => array ('pdf')
									)
								);
								if ($uploadedFile['error_code'] == 0) {
									$fieldValue = $uploadedFile['filename'];
								} else {
									$fieldValue = (!empty($formData[$lang][$fieldName.'_current']))?$formData[$lang][$fieldName.'_current']:'';
								}
								$storageItem->addField($fieldName, $fieldValue, $lang);
							break;
							case '11':
								$storageItem->addField( $fieldName, isset( $formData[$lang][$fieldName] )?1:0, $lang );
							break;
							case '14':
								$storageItem->addField( $fieldName, $formData[$lang][$fieldName], $lang );
							break;
							case '15':
								$filesToProcess = array();
								if ( isset( $uploadedFiles ) ){
									foreach( $uploadedFiles as $fileKey => $file ) {
										if ( is_numeric( $fileKey ) ) {
											$fileTmp = array();
											foreach( $file as $key => $val ) {
												$fileTmp[ $key ] = $val[ $fieldName ];
											}
											$filesToProcess[] = $fileTmp;
										}
									}
								}

								$mediaIds = array();
								$key = $field['storage_column_name'];
								$storageItem->addField( $fieldName, $formData[$lang][$fieldName.'_current'], $lang );
								foreach( $filesToProcess as $file ) {
									$uploadedImg = Fileupload::uploadfile(
										array(
											'file' => $file,
											'uploadDir' => Application::$_config->UPLOAD_DIR.'/original/',
											'createdestination' => true,
											'filename' => '',
											'allowed_types' => array ('jpg','png','gif')
										)
									);

									if ($uploadedImg['error_code'] == 0) {
										$rootId = TreeManager::model()->getMediaListRootId();
										$mediaManager = new media\MediaManager();
										$mediaManager->updateOrderByTreeId( $rootId );
										$mediaFieldArray = array( 'tree_id' => $rootId );
										$mediaFieldArray['media_type'] = $file['type'];
										$mediaFieldArray['media_order'] = 10;
										$resMedia = DBrecord::model()->insert('adm_media', $mediaFieldArray)->exec();

										DBrecord::model()->insert('adm_media_info', array(
											'media_id' => $resMedia['id'],
											'lang' => Application::$_config->DEFAULTLANGUAGE,
											'media_title' => '',
											'media_desc' => ''
											)
										)->exec();
										$mediaFieldArray = array('media_id' => $resMedia['id'], 'file_size_id' => 0, 'file_dir' => $this->admin->extractLocalPath($uploadedImg['destination'], Application::$_config->UPLOAD_DIR) , 'file_name' => $uploadedImg['filename']);
										DBrecord::model()->insert('adm_media_files', $mediaFieldArray)->exec();
										$imgSizes = $this->admin->loadImageSizes();
										foreach( $imgSizes['rows'] as $size ) {
											if ( $size['is_set_id'] == 0 ) {
												$field['imgsizes'][] = $size;
											}
										}

										if( isset( $field['imgsizes'] ) ) {
											foreach($field['imgsizes'] as $size) {
												$watermarkPath = !empty( $size['watermark_image'] )?Application::$_config->UPLOAD_DIR.'/watermarks/'.$size['watermark_image']:'';
												$method = $size['is_resize_method'];
												$image = Imagetools::Model(array('uploadDirBase' => Application::$_config->UPLOAD_DIR, 'subDir' => 'gallery', 'filename' => $uploadedImg['filename'] ) )
												->loadImage($uploadedImg['destination'].'/'.$uploadedImg['filename'])
												->$method($size['is_width'], $size['is_height'])
												->addWaterMark( $watermarkPath )
												->save('', false, true);
												$resMedia['files'][$size['is_id']] = array('file_dir' => $this->admin->extractLocalPath($image['dirname'], Application::$_config->UPLOAD_DIR), 'file_name' => $image['filename'], 'is_set_id' => $size['is_set_id']);
												if ( $size['is_set_id'] == 0 ) {
													$resMedia['adminThumbnail'] = $resMedia['files'][$size['is_id']];
												}
												$mediaFieldArray = array('media_id' => $resMedia['id'], 'file_size_id' => $size['is_id'], 'file_dir' => $this->admin->extractLocalPath($image['dirname'], Application::$_config->UPLOAD_DIR), 'file_name' => $image['filename']);
												DBrecord::model()->insert('adm_media_files', $mediaFieldArray)->exec();
											}
										}
										$mediaIds[] = $resMedia['id'];
									}
								}
								$storageItem->appendToValuesList($fieldName, $mediaIds, $lang);
							break;
							case '16':
								$value = $formData[$lang][$fieldName];
								if ( $oldFieldObj = $storageItem->getField($fieldName, $lang) ) {
									$oldValue = $oldFieldObj->getValue();
								}
								$fieldObj = $storageItem->addField( $fieldName, $value, $lang );
								if ( $fieldObj->isDirty() ) {
									$this->storageObj->setItemOrder( $storageItem->getStorageId(), $field, $value, isset($oldValue)?$oldValue:null, $treeid, $lang );
								}
							break;
							case '17':
								if ( isset( $formData[$lang][$fieldName] ) ) {
									$value = array_values( $formData[$lang][$fieldName] );
									$storageItem->addField( $fieldName, $value , $lang );
								}
							break;
							default:
								$value = '';
								if ( isset( $formData[$lang][$fieldName] ) ) {
									$value = $formData[$lang][$fieldName];
								}
								$storageItem->addField( $fieldName, $value, $lang );
							break;
						}
					}
				}

				$storageItem->save();
				$result = array('id' => $storageItem->getStorageId(), 'tree_id' => $treeid, 'form_id' => $formsData['form_id']);
				echo '<script type="text/javascript">parent.getIframeResultItem('.json_encode($result).')</script>';
			}	
		}

		function sitemenuAction() {
			$this->view->render();
		}

		function imagesAction() {
			$this->view->render();
		}

		function addpassAction() {
			$this->admin->createProfile(array('profile_login' => 'nokoloadmin', 'password' => 'n1k0loPass', 'password1' => 'n1k0loPass', 'makeSHA1' => true));
		}

		function administrationAction() {
			$sysManager = new systemcheck\Manager();
			$sysManager->check();

			$this->view->configMessages = $sysManager->getMessages('ConfigFile');
			$this->view->dbMessages = $sysManager->getMessages('Database');
			$this->view->defaultDataMessages = $sysManager->getMessages('DefaultData');

			$this->view->render();
		}

		function ajaxAction(){
			switch($this->_params->act){
				case 'loadMediaItems':
					$mediaManager = new media\MediaManager();
					if ( $this->_params->getPost('mediaIds') == '' ) {
						$mediaIds = array();
					} else {
						if ( is_array( $this->_params->getPost('mediaIds') ) ) {
							$mediaIds = $this->_params->getPost('mediaIds');
						} else {
							$mediaIds = explode(',', $this->_params->getPost('mediaIds') );
						}
					}
					$rootId = TreeManager::model()->getMediaListRootId();
					echo json_encode( $mediaManager->loadItems( $rootId, $mediaIds, (int)$this->_params->getPost('items'), (int)$this->_params->getPost('page') ) );
				break;
				case 'loadGalleryItems':
					$mediaManager = new media\MediaManager();
					echo json_encode($mediaManager->loadMediaItems($this->_params->branchId, [], 0, Application::$_config->DEFAULTADMIN));
				break;
				case 'setMediaOrder':
					$mediaManager = new media\MediaManager();
					$res = $mediaManager->setMediaOrder( $this->_params->getPost('treeId'), $this->_params->getPost('mediaId'), $this->_params->getPost('oldOrderPos'), $this->_params->getPost('newOrderPos') );
					echo json_encode( array( 'result' => $res ) );
				break;
				case 'loadItems':
					$itemId = $this->_params->getPost('item_id');
					$filters = $this->_params->getPost('filters');
					if (!empty($itemId))
						$items = $this->admin->loadItems(0, $this->_params->getPost('item_id'));
					else
						$items = $this->admin->loadItems($this->_params->branchId, 0, $this->_params->cpage, !empty($filters)?$filters:array());
					echo json_encode($items);
				break;
				case 'trylogin':
					if ($this->_params->isPost()) {
						$result = $this->admin->tryLogin(array('username' => $this->_params->getPost('username'), 'password' => $this->_params->getPost('password')));
						if (isset($result['errors'])) 
							echo json_encode($result);
						else {
							Application::$_loggeduser->setUser($result, false, 'adminUser');
							echo json_encode(array('result' => 'ok'));
						}	
					}
				break;
				case 'loginout':
					$this->admin->logOut();
					echo json_encode(array('result' => 'ok'));
				break;
				case 'loadTreeJSON':
					$tree = new TreeManager($this->_params->treeType); 
					$tree->getTreeData(array('lang' => Application::$_config->DEFAULTADMIN));
					$res = $tree->buildTreeArray(0);
					echo json_encode($res);
				break;
				case 'loadTreeSettings':
					echo json_encode(TreeManager::Model()->getTreeSettings());
				break;
				case 'updateBranchName':
					$res = TreeManager::Model()->updateTreeBranch($this->_params->getPost('treeid'), $this->_params->getPost('branchName'));
					echo json_encode($res);
				break;
				case 'updateBranchLocalizations':
					echo json_encode(TreeManager::Model()->setLocalizations( $this->_params->getPost() ));
				break;
				case 'removeBranch':
					$res = TreeManager::Model()->deleteTreeBranch($this->_params->getPost('treeid'), $this->_params->getPost('branchName'));
					echo json_encode($res);
				break;
				case 'createBranch':
					echo json_encode(TreeManager::Model($this->_params->treeType)->createTreeBranch($this->_params->getPost('parent_id'), $this->_params->getPost('branchName')));
				break;
				case 'unameavailable':
					if ($this->_params->isPost()) {
						if ($this->profileObj->checkUname($this->_params->getPost('username')))
							echo json_encode(array('result' => 'unavailable', 'message' => 'Съществува регистрация с въведения Email.'));
						else	
							echo json_encode(array('result' => 'available', 'message' => 'Въведения Email е свободен.'));
					}
				break;
				case 'fieldTypes':
					echo json_encode($this->admin->loadFieldTypes());
				break;
				case 'formAdditionalData':
					$formData = array(
						'imgSets' => $this->admin->loadImageSets(),
						'dropDownLists' => $this->admin->dropDownLists(),
					);
					echo json_encode($formData);
				break;
				case 'imageSets':
					echo json_encode($this->admin->loadImageSets());
				break;
				case 'dropDownLists':
					echo json_encode($this->admin->dropDownLists());
				break;
				case 'dropDownListsDetails':
					echo json_encode($this->admin->dropDownListsDetails());
				break;
				case 'dropDownListsData':
					echo json_encode($this->admin->dropDownsListData( $this->_params->getPost('listItemId'), $this->_params->getPost('lang') ));
				break;
				case 'loadForms':
					$formsData = $this->formsManager->loadForms();
					echo json_encode($formsData);
				break;
				case 'saveForms':
					$res = $this->formsManager->saveForms($this->_params->getPost());
					echo json_encode($res);
				break;
				case 'branchForm':
					$res = TreeManager::Model()->setBranchForm($this->_params->getPost('tree_id'), $this->_params->getPost('form_id'));
					echo json_encode($res);
				break;
				case 'removeImage':
					$media = $this->admin->deleteMediaItems($this->_params->getPost('treeid'), $this->_params->getPost('media_id'));
					echo json_encode($media);
				break;
				case 'loadGalleryInfo':
					echo json_encode($this->admin->loadGalleryInfo($this->_params->getPost('tree_id')));
				break;
				case 'setGalleryInfo':
					 echo json_encode(array('result' => $this->admin->updateGalleryInfo($_POST)));
				break;
				case 'toggleGalleryActive':
					 echo json_encode(array('status' => $this->admin->toggleGalleryActive($this->_params->getPost('tree_id'))));
				break;
				case 'galleryList':
					$ctrlArr = explode('-', $this->_params->getPost('ctrlId'));
					echo json_encode($this->admin->galleryList($ctrlArr[1]));
				break;
				case 'loadMediaItems':
					$mediaManager = new media\MediaManager();
					echo json_encode($mediaManager->loadMediaItems($this->_params->getPost('tree_id'), [$this->_params->getPost('mId')], $this->_params->getPost('fsId'), Application::$_config->DEFAULTADMIN));
				break;
				case 'deleteItems':
					echo json_encode($this->storageObj->deleteEntity($this->_params->getPost('item_id')));
				break;
				case 'filtersData':
					echo json_encode($this->admin->filtersList());
				break;
				case 'toggleActivity':
					if (!$this->_params->isPost() || !$this->_params->getPost('type')) die('Missing params');
					$table = ($this->_params->getPost('type') == 'filter')?'adm_filters':'adm_filter_groups';
					$tablePk = ($this->_params->getPost('type') == 'filter')?'filter_id':'group_id';
					DBrecord::model()->update($table, array('active' => $this->_params->getPost('active')), $tablePk.' = '.$this->_params->getPost('id'))->exec();
				break;
				case 'saveListItem':
					if (!$this->_params->isPost() || !$this->_params->getPost('itemType')) die('Missing params');
					$table = ($this->_params->getPost('itemType') == 'filtersUl')?'adm_filters':'adm_filter_groups';
					$tablePk = ($this->_params->getPost('itemType') == 'filtersUl')?'filter_id':'group_id';
					$field = ($this->_params->getPost('itemType') == 'filtersUl')?'filter_name':'group_name';
					if ($this->_params->getPost('id') == 'new') 
						$res = DBrecord::model()->insert($table, array($field => $this->_params->getPost('listItemName')))->exec();
					else {
						DBrecord::model()->update($table, array($field => $this->_params->getPost('listItemName')), $tablePk.' = '.$this->_params->getPost('id'))->exec();
						$res['id'] = $this->_params->getPost('id');
					}	
					echo json_encode(array('id' => $res['id']));
				break;
				case 'deleteFilter':
					if ($this->_params->getPost('itemsType') == 'filter') {
						$res = $this->admin->deleteFilter($this->_params->getPost('itemId'));
						echo json_encode(array('message' => $res));
					} else {
						DBrecord::model()->delete('adm_filter_groups', 'group_id = '.$this->_params->getPost('itemId'))->exec();
						echo json_encode(array('message' => 'ok'));
					}
				break;
				case 'saveGroupDetails':
					$this->admin->updateGroupFilters($this->_params->getPost('filetrsGroupId'), $this->_params->getPost('filters'));
				break;
				case 'filters':
					echo json_encode($this->admin->filtersAndGroupsList($this->_params->getPost('storage_id')));
				break;
				case 'saveItemFilters':
					DBrecord::model()->delete('adm_storage_filters', 'storage_id = '.$this->_params->getPost('storageId'))->exec();
					$filters = $this->_params->getPost('filters');
					foreach($filters as $f) DBrecord::model()->insert('adm_storage_filters', array('storage_id' => $this->_params->getPost('storageId'), 'filter_id' => $f))->exec();
				break;
				case 'deleteComment':
					echo json_encode(DBrecord::model()->delete('comments', 'id = '.$this->_params->getPost('com_id'))->exec());
				break;
				case 'toggleCommentActive':
					echo json_encode(DBrecord::model()->update('comments', array('active' => $this->_params->getPost('active')), 'id = '.$this->_params->getPost('com_id'))->exec());
				break;
				case 'saveTexts':
					$localizations = $this->_params->getPost('localization');
					if ( !empty( $localizations ) ) {
						echo json_encode($this->admin->saveLocalizationTexts($localizations));
					}
				break;
				case 'setFormFieldsOrder':
					
				break;
				case 'resetDataBase':
					$sysManager = new systemcheck\Manager();
					echo json_encode($sysManager->resetDataBase($this->_params->getPost('startStep')));
				break;
				case 'fixDataBase':
					$sysManager = new systemcheck\Manager();
					$qLeft = $sysManager->fixDatabase();
					echo json_encode(array('result' => 'ok', 'queriesleft' => $qLeft ));
				break;
				case 'fixDefaultData':
					$sysManager = new systemcheck\Manager();
					$result = $sysManager->fixDefaultData();
					echo json_encode(array('result' => $result?'ok':'error' ));
				break;
				case 'setGalleryInfo':
					echo json_encode(array('result' => $this->admin->updateGalleryInfo($_POST)));
				break;
				case 'loadImageInfo':
					echo json_encode($this->admin->loadMediaInfo($this->_params->getPost('mediaId')));
				break;
				case 'setMediaInfo':
					echo json_encode($this->admin->setMediaInfo($this->_params->getPost('postdata')));
				break;
				case 'loadMaxSortValue':
					$result = $this->storageObj->loadMaxSortValue( $this->_params->getPost('treeId'), $this->_params->getPost('fieldId'), $this->_params->getPost('lang') );
					echo json_encode(array( array( 'maxValue' => $result ) ) );
				break;
				case 'updateSortOrder':
					$formId = $this->formsManager->getFormDataForTreeId( $this->_params->getPost('treeId') );
					$fieldInfo = $this->formsManager->searchFormDataForFieldType( $formId, 16 );
					$itemData = $this->storageObj->getItemData( $this->_params->getPost('itemId') );
					$fieldData = $itemData['fields'][$fieldInfo['field_key']];
					foreach(Application::$_config->LANGUAGES as $lang => $langName) {
						$this->storageObj->setItemOrder( $this->_params->getPost('itemId'), $fieldInfo, $this->_params->getPost('newPosition'), $fieldData['value'][ $lang ], $this->_params->getPost('treeId'), $lang );
						$this->storageObj->updateItemValue( $this->_params->getPost('itemId'), $fieldInfo, $this->_params->getPost('newPosition'), $lang );
					}
					echo json_encode( array( 'sortField' => $fieldInfo['field_key'] ) );
				break;
				case 'fixSortOrder':
					$formId = $this->formsManager->getFormDataForTreeId( $this->_params->getPost('treeId') );
					$fieldInfo = $this->formsManager->searchFormDataForFieldType( $formId, 16 );
					$treeId = $this->_params->getPost('treeId');
					$this->storageObj->fixSortOrders( $treeId );
					echo json_encode( array( 'sortField' => $fieldInfo['field_key'] ) );
				break;
			}
			die();
		}

		function datamoverAction() {
			$table = 'products'; 
			$res = DBrecord::model()->setSql('SELECT * FROM `TABLE 19`')->queryAll();
			$cat = array();
			/*
			foreach($res['rows'] as $row) {
				if (empty($row['COL 2'])) $cat[] = trim($row['COL 1']);
			}
			foreach($cat as $key => $val)
				DBrecord::model()->insert('adm_dropdown_details', 
					array('id' => $key+1, 'list_item_num' => $key+1, 'list_item_name' => $val, 'list_item_desc' => '', 'lang' => 'bg_BG', 'list_id' => 1)
				)->exec();
			*/
			$prods = array();
			foreach($res['rows'] as $row) {
				if (empty($row['COL 2'])) $cat[] = trim($row['COL 1']);
				if (!empty($row['COL 2'])){
					$item = array(
						'group' => count($cat),
						'code' => trim($row['COL 1']),
						'name' => trim($row['COL 2']),
						'price' => trim($row['COL 4']),
						'note' => trim($row['COL 5'])
					);
					$prods[] = $item;
				}	
			}
			
			//$tableStructure = Functions::groupArrayData($res['rows'], array('Field'), false);
			//$tableData = DBrecord::model()->select()->from($table)->queryAll(); //->limit(1)
			foreach($prods as $row) {
				$sqlStorage = 'INSERT INTO adm_storage(user_id, tree_id) VALUES (1, 38)';
				$res = DBrecord::model()->setSql($sqlStorage)->exec();
				echo $sqlStorage.'<br/>';
				foreach($row as $key => $fldval) {
					$sql = "INSERT INTO adm_storage_details (storage_id, form_field_id, lang";
					switch($key) {
						case 'group':
							$sql .= ',value1';
							$valType = 'int';
							$field_id = 5;
						break;
						case 'code':
							$sql .= ',value3';
							$valType = 'varchar';
							$field_id = 1;
						break;
						case 'name':
							$sql .= ',value3';
							$valType = 'varchar';
							$field_id = 2;
						break;
						case 'price':
							$sql .= ',value2';
							$valType = 'int';
							$field_id = 4;
						break;
						case 'note':
							$sql .= ',value3';
							$valType = 'varchar';
							$field_id = 3;
						break;
					}

					$sql .= ") VALUES (".$res['id'].", ".$field_id.", 'bg_BG', ".(($valType == 'int')?$fldval:"'".addslashes($fldval)."'").")";
					if (!empty($fldval)) DBrecord::model()->setSql($sql)->exec();
					echo $sql.'<br/>';
				}
				$result = DBrecord::model()->select('asd.*, aff.field_type_id, aff.field_id, aff.form_id')->from('adm_storage_details asd, adm_form_fields aff')->where('aff.field_id = asd.form_field_id AND asd.storage_id = '.$res['id'])->queryAll(); //queryAll
				$summaryArray = array();
				foreach($result['rows'] as $val) {
					$key = 'form'.$val['form_id'].'_field'.$val['field_id'];
					for($v = 1; $v < 6; $v++) {
						if (!empty($val['value'.$v])&&$val['value'.$v] != '0000-00-00 00:00:00') 
							if ($val['group_id'] != 0)
								$summaryArray[$val['lang']][$key][$val['group_id']][] = addslashes($val['value'.$v]);
							else
								$summaryArray[$val['lang']][$key] = addslashes($val['value'.$v]);
					}	
				}
				if (!empty($summaryArray)) {
					DBrecord::model()->update('adm_storage', array('item_details_json' => base64_encode(serialize($summaryArray))), 'id = '.$res['id'])->exec();
				}	

				echo '<br/><br/>';
			}
		}
	}
?>