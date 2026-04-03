<?php
class Imagetools {
	public $version = '1.2.300403';

	private $imgInstance;
	private $newImgInstance;

	public static function model($params = array()){
		return new Imagetools($params);
	}

	function __construct($params = array()){
		foreach($params as $key => $val) $this->$key = $val;
	}

	public function __call($name, $arguments){
		$this;
	}

	public function calcCropSize($width, $height) {
		$resultRatio = $width / $height;
		$sourceRatio = $this->width / $this->height;
		$nHeight = round($this->height*($width/$this->width));
		$nWidth = round($this->width*($height/$this->height));
		if ($resultRatio > 1) {
			$res = ($sourceRatio < $resultRatio)?array('width' => $width, 'height' => $nHeight):array('width' => $nWidth, 'height' => $height);
		} else {
			$res = ($sourceRatio > $resultRatio)?array('width' => $nWidth, 'height' => $height):array('width' => $width, 'height' => $nHeight);
		}
		$res['xPos'] = abs(($width - $res['width']) / 2);
		$res['yPos'] = abs(($height - $res['height']) / 2);
		return $res;
	}

	public function calcFitSize($width, $height) {
		$resultRatio = $width / $height;
		$sourceRatio = $this->width / $this->height;

		if ($sourceRatio >= $resultRatio) {
			$nWidth = $width;
			$nHeight = round($this->height*($width/$this->width));
		} else {
			$nWidth = round($this->width*($height/$this->height));
			$nHeight = $height;
		}
		if ($resultRatio > 1) {
			$res = ($sourceRatio > $resultRatio)?array('width' => $width, 'height' => $nHeight):array('width' => $nWidth, 'height' => $height);
		} else {
			$res = ($sourceRatio < $resultRatio)?array('width' => $nWidth, 'height' => $height):array('width' => $width, 'height' => $nHeight);
		}
		$res['xPos'] = ($width - $res['width']) / 2;
		$res['yPos'] = ($height - $res['height']) / 2;
		return $res;
	}

	public function checkDestinationExists($destination, $createIfDontExists = true) {
		if (!is_dir($destination)&&$createIfDontExists){
			$res = mkdir($destination, 0777, true);
		} else $res = true;
		return $res;
	}

	private function destroyImages(){
		imagedestroy($this->imgInstance);
		imagedestroy($this->newImgInstance);
	}

	public function calcNewSize($oW, $oH, $nW, $nH){
		$this->ratio = ($oW > $oH)?$nH / $oW:$nW / $oH;
		if ($nW == 0) { 
			$this->ratio = $nH / $oH;
			$this->nHeight = $nH;
			$this->nWidth = $oW * $this->ratio;
		}
		if ($nH == 0) {	
			$this->ratio = $nW / $oW;
			$this->nHeight = $oH * $this->ratio;
			$this->nWidth = $nW;
		}
	}

	public function loadImage($path){
		$this->oldPath = $path;
		$imgsize = getimagesize($path);
		if (!$imgsize) $this;
		$this->width = $imgsize[0];
		$this->height = $imgsize[1];
		$this->mime = $imgsize['mime'];
		$this->imgtype = $imgsize[2];
		switch($this->mime){
			case 'image/jpeg':
				$this->imgInstance = imagecreatefromjpeg($path);
			break;
			case 'image/gif':
				$this->imgInstance = imagecreatefromgif($path);
			break;
			case 'image/png':
				$this->imgInstance = imagecreatefrompng($path);
			break;
		}

		return $this;
	}	

	public function resample($width = 100, $height = 100){
		if ($this->newImgInstance) $this->imgInstance = $this->newImgInstance;
		if (!$this->imgInstance) return $this;
		$this->newImgInstance = imagecreatetruecolor($width, $height);
		imagealphablending($this->newImgInstance, false);
		imagesavealpha($this->newImgInstance,true);
		$transparent = imagecolorallocatealpha($this->newImgInstance, 255, 255, 255, 127);
		imagefilledrectangle($this->newImgInstance, 0, 0, $width, $height, $transparent);
		$this->width = imagesx($this->imgInstance);
		$this->height = imagesy($this->imgInstance);
		imagecopyresampled($this->newImgInstance, $this->imgInstance, 0, 0, 0, 0, $width, $height, $this->width, $this->height);
		return $this;
	}

	public function copyImage($dX = 0, $dY = 0, $sX = 0, $sY = 0, $width = 100, $height = 100){
		if ($this->newImgInstance) $this->imgInstance = $this->newImgInstance;
		if (!$this->imgInstance) return $this;
		$this->newImgInstance = imagecreatetruecolor($width, $height);
		imagealphablending($this->newImgInstance, false);
		imagefill($this->newImgInstance, 0, 0, imagecolorallocate($this->newImgInstance, 255, 255, 255));
		imagecopy($this->newImgInstance, $this->imgInstance, $dX, $dY, $sX, $sY, $width, $height);
		imagesavealpha($this->newImgInstance,true);
		return $this;
	}

	public function fitTo($width, $height, $fillTo = false) {
		$this->newWidth = $width;
		$this->newHeight = $height;
		$sizes = $this->calcFitSize($width, $height);
		$this->newImgInstance = imagecreatetruecolor(($fillTo)?$width:$sizes['width'], ($fillTo)?$height:$sizes['height']);
		imagealphablending($this->newImgInstance, false);
		imagesavealpha($this->newImgInstance,true);
		$transparent = imagecolorallocatealpha($this->newImgInstance, 255, 255, 255, 127);
		imagefilledrectangle($this->newImgInstance, 0, 0, $width, $height, $transparent);
		imagecopyresampled($this->newImgInstance, $this->imgInstance, ($fillTo)?$sizes['xPos']:0, ($fillTo)?$sizes['yPos']:0, 0, 0, $sizes['width'], $sizes['height'], $this->width, $this->height);
		return $this;
	}

	public function fitAndCrop($width, $height){
		$this->newWidth = $width;
		$this->newHeight = $height;
		$sizes = $this->calcCropSize($width, $height);
		$this->resample($sizes['width'], $sizes['height']);
		$this->copyImage(0,0, $sizes['xPos'], $sizes['yPos'], $width, $height);
		return $this;
	}

	public function autoPath(){
		$path = array();
		if (isset($this->uploadDirBase)){
			$path[] = $this->uploadDirBase;
			if (isset($this->subDir)) $path[] = $this->subDir;
			$path[] = date('Y');
			$path[] = date('m');
			$path[] = date('d');

			if ( isset( $this->filename ) ) {
				$fileInfo = pathinfo( $this->filename );
				$this->filename = $fileInfo['filename'].'-'.$this->newWidth.'x'.$this->newHeight.'.'.$fileInfo['extension'];

				$fileNum = 0;
				while( file_exists( implode('/', $path).'/'.$this->filename) ) {
					$fileNum++;
					$this->filename = $fileInfo['filename'].'-'.$this->newWidth.'x'.$this->newHeight.'-'.$fileNum.'.'.$fileInfo['extension'];
				}
				$path[] = $this->filename;
			} else {
				$path[] = md5(date('YmdHis').rand(1,10000)).image_type_to_extension($this->imgtype);
			}
		}
		return implode('/', $path);
	}

	public function addWaterMark( $wtName = '', $options = array() ){
		if ( empty( $wtName ) ) {
			return $this;
		}

		if ( !empty( $wtName ) ) {
			$this->watermark = $wtName;
		}
		return $this;
	}

	public function save($path = '', $removeOldFile = false, $returnFilename = false){
		if (!$this->imgInstance) {
			return false;
		}
		if (!$this->newImgInstance){
			$this->newImgInstance = $this->imgInstance;
		}
		if (empty($path)) {
			$path = $this->autoPath();
		}
		if (!$this->checkDestinationExists(dirname($path))) {
			return false;
		}
		switch($this->mime){
			case 'image/jpeg':
				imagejpeg($this->newImgInstance, $path, 95);
				break;
			case 'image/gif':
				imagegif($this->newImgInstance, $path);
				break;
			case 'image/png':
				imagepng($this->newImgInstance, $path, 1);
				break;
		}
		if ($removeOldFile) unlink($this->oldPath);
		$this->destroyImages();
		if ( isset( $this->watermark ) && file_exists( $this->watermark ) ) {
			$this->_addWaterMark( $path );
		}

		if ($returnFilename) return array('filename' => basename($path), 'dirname' => dirname($path));
	}

	public function _addWaterMark( $path, $options = array() ){
		$watermark = imagecreatefrompng( $this->watermark );
		switch($this->mime){
			case 'image/jpeg':
				$image = imagecreatefromjpeg($path);
			break;
			case 'image/gif':
				$image = imagecreatefromgif($path);
			break;
			case 'image/png':
				$image = imagecreatefrompng($path);
			break;
		}

		$watermark_width = imagesx($watermark);
		$watermark_height = imagesy($watermark);

		$w = imagesx( $image );
		$h = imagesy( $image );

		if ( $watermark_width > $w / 1.3 || $watermark_height > $h / 1.3 ) {
			$r = $watermark_height / $watermark_width;
			if ( $watermark_width > $w / 1.3 ) {
				$nw = floor( $w / 1.3 );
			} else {
				$nw = $watermark_width;
			}
			$nh = $nw * $r;

			if ( $nh > $h / 1.3 ) {
				$nh = floor( $h / 1.3 );
				$nw = $nh * $r;
			}

			imagesavealpha($watermark, true);
			$newImage = imagecreatetruecolor($nw, $nh);

			// Make a new transparent image and turn off alpha blending to keep the alpha channel
			$background = imagecolorallocatealpha($newImage, 255, 255, 255, 127);
			imagecolortransparent($newImage, $background);
			imagealphablending($newImage, false);
			imagesavealpha($newImage, true);

			imagecopyresampled( $newImage, $watermark, 0, 0, 0, 0, $nw, $nh,  $watermark_width, $watermark_height );
			$watermark = $newImage;
			$watermark_width = imagesx($watermark);
			$watermark_height = imagesy($watermark);
		}

		$left = ( $w - $watermark_width ) / 2;
		$top = ( $h - $watermark_height ) / 2;

		imagecopy($image, $watermark, $left, $top, 0, 0, $watermark_width, $watermark_height );
		imagejpeg($image, $path, 95);
	}

	public function toBrowser(){
		if (!$this->imgInstance) return false;
		if (!$this->newImgInstance) $this->newImgInstance = $this->imgInstance;
		ob_clean();
		header('content-type: '.$this->mime);
		switch($this->mime){
			case 'image/jpeg':
				imagejpeg($this->newImgInstance);
				break;
			case 'image/gif':
				imagegif($this->newImgInstance);
				break;
			case 'image/png':
				imagepng($this->newImgInstance);
				break;
		}
		$this->destroyImages();
		die();
	}		
}
?>
