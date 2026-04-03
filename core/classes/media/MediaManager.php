<?php 
namespace media;

use \DBrecord as DBrecord;

class MediaManager {
	
	public function removeMedia($mediaId) {
		$media = $this->loadMediaItems($mediaId);
		if ($media){
			foreach($media as $m){
				if (isset($m['files'])) {
					foreach($m['files'] as $f) {
						if (file_exists(Application::$_config->UPLOAD_DIR.$f['file_dir'].'/'.$f['file_name'])) 
							if (!unlink(Application::$_config->UPLOAD_DIR.$f['file_dir'].'/'.$f['file_name'])) error_log('Can not delete mID = '.$mediaId.', fID = '. $f['file_id']);
					}
				}
			}
			DBrecord::model()->delete('adm_media_files', 'media_id = '.$mediaId)->exec();
			DBrecord::model()->delete('adm_media_info', 'media_id = '.$mediaId)->exec();
			return DBrecord::model()->delete('adm_media', 'id = '.$mediaId)->exec();
		}
	}

	public function updateOrderByTreeId( $treeId ){
		$res = DBrecord::model()->setSql('UPDATE `adm_media` SET `media_order` = `media_order` + 10 WHERE tree_id = '.(int)$treeId)->exec();
		return $res;
	}

	public function setMediaOrder( $treeId, $mediaId, $oldOrderPos, $orderPos ){
		$sql = '';
		if ( $oldOrderPos > $orderPos ) {
			$sql = 'UPDATE `adm_media` SET `media_order` = `media_order` + 10 WHERE tree_id = '.(int)$treeId.' AND media_order >= '.(int)$orderPos.' AND media_order < '.(int)$oldOrderPos;
		} else if ( $oldOrderPos < $orderPos ) {
			$sql = 'UPDATE `adm_media` SET `media_order` = `media_order` - 10 WHERE tree_id = '.(int)$treeId.' AND media_order > '.(int)$oldOrderPos.' AND media_order <= '.(int)$orderPos;
		}

		$res = DBrecord::model()->setSql( $sql )->exec();
		$res = DBrecord::model()->update( 'adm_media', array( 'media_order' => $orderPos ), 'id = '.(int)$mediaId )->exec();
		return $res;
	}

	public function loadMediaFiles( array $mediaIds, array $sizeIds = array() ) {
		$resMObj = DBrecord::model()
					->select('amf.*, ais.is_width, ais.is_height')
					->from('adm_media_files amf')
					->leftjoin('adm_image_sizes ais', 'ais.is_id = amf.file_size_id' )
					->where('media_id IN ('.implode(',', $mediaIds).')');
		if ( !empty( $sizeIds ) ) {
			$resMObj->where("file_size_id IN '".implode(',', $lang)."'");
		}

		$result = $resMObj->queryAll();
		$mFileInfoRes = array();
		foreach( $result['rows'] as $row ) {
			$mFileInfoRes[  $row['media_id'] ][ $row['file_size_id'] ] = array(
				'is_width' => $row['is_width'],
				'is_height' => $row['is_height'],
				'path' => trim($row['file_dir'], '/').'/'.$row['file_name']
			);
		}

		return $mFileInfoRes;
	}

	public function loadMediaInfo( array $mediaIds, $lang = '' ) {
		$resMObj = DBrecord::model()
					->select()
					->from('adm_media_info')
					->where('media_id IN ('.implode(',', $mediaIds).')');
		if ( !empty( $lang ) ) {
			$resMObj->where("lang = '".$lang."'");
		}

		$result = $resMObj->queryAll();
		$mInfoRes = array();
		foreach( $result['rows'] as $row ) {
			$mInfoRes[  $row['media_id'] ][ $row['lang'] ] = array( 'media_title' => $row['media_title'], 'media_desc' => $row['media_desc'] );
		}

		return $mInfoRes;
	}

	public function loadItems( $branchId, array $mediaIds = array(), $items, $page, array $sizes = array(), $lang = '' ){
		$resMObj = DBrecord::model()->select()->from('adm_media');

		if (!empty($mediaIds)){
			$resMObj->where('id IN ('.implode(',', $mediaIds ).')');
		} else if (!empty($branchId)){
			$resMObj->where(" tree_id IN (SELECT id FROM tree_table WHERE tree_path like (SELECT CONCAT(tree_path, '.', ".$branchId.") FROM tree_table WHERE id = ".$branchId.") UNION SELECT ".$branchId.")");
		}
		$resM = $resMObj->order('media_order ASC')->paged( $items, $page )->queryAll();
		$mIds = array();
		if ( empty( $mediaIds ) ) {
			foreach( $resM['rows'] as $media ) {
				$mIds[] = $media['id'];
			}
		} else {
			$mIds =  $mediaIds;
		}

		$mInfoRes = $this->loadMediaInfo( $mIds, $lang );
		$mFilesRes = $this->loadMediaFiles( $mIds, $sizes );

		$mediaRes = array();
		foreach( $resM['rows'] as $media ){
			$media['info'] = $mInfoRes[ $media['id'] ];
			$media['files'] = $mFilesRes[ $media['id'] ];
			$mediaRes[] = $media;
		}

		return $mediaRes;
	}

	public function loadMediaItems($branchId = 0, array $mediaId = [], $fileSizeId = 0, $lang = 'bg_BG') {
		$resMObj = DBrecord::model()->select('am.*, ami.media_title, ami.media_desc')->from('adm_media am')
			->leftjoin('adm_media_info ami', "ami.media_id = am.id AND ami.lang = '".$lang."'");

		if (!empty($mediaId)){
			$resMObj->where('am.id IN ('.implode( ',', $mediaId ).')' );
		} else if (!empty($branchId)){
			$resMObj->where(" tree_id IN (SELECT id FROM tree_table WHERE tree_path like (SELECT CONCAT(tree_path, '.', ".$branchId.") FROM tree_table WHERE id = ".$branchId.") UNION SELECT ".$branchId.")");
		}
		$resM = $resMObj->order('am.media_order ASC')->queryAll();
		if (!$resM) return false;
		$resMFObj = DBrecord::model()->select('amf.*, am.*, ais.is_name, ais.is_width, ais.is_height, ais.is_set_id')
			->from('adm_media am')
			->leftjoin('adm_media_files amf', 'amf.media_id = am.id')
			->leftjoin('adm_image_sizes ais', 'amf.file_size_id = ais.is_id');

		if (!empty($mediaId)){
			$resMObj->where('am.id IN ('.implode( ',', $mediaId ).')' );
		} else if (!empty($branchId)){
			$resMFObj->where(" am.tree_id IN (SELECT id FROM tree_table WHERE tree_path like (SELECT CONCAT(tree_path, '.', ".$branchId.") FROM tree_table WHERE id = ".$branchId.") UNION SELECT ".$branchId.")");
		}
		if (!empty($fileSizeId)) $resMFObj->where(' AND amf.file_size_id = '.$fileSizeId);
		$resMF = $resMFObj->queryAll();

		$resMediaFiles = array();
		if (!$resMF) return $resM['rows'][0];
		foreach($resMF['rows'] as $val){
			$resMediaFiles[$val['media_id']][$val['file_size_id']] = $val;
		}
		$resMedia = array();
		foreach($resM['rows'] as $val) {
			if (isset($resMediaFiles[$val['id']])) $val['files'] = $resMediaFiles[$val['id']];
			$resMedia[] = $val;
		}
		return $resMedia;
	}
}
?>