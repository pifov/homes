SET AUTOCOMMIT = 0;
START TRANSACTION;

DROP PROCEDURE IF EXISTS `sp_update_media_order`;
DELIMITER $$

CREATE PROCEDURE `sp_update_media_order`()
BEGIN
	DECLARE treeid INT(11);
	DECLARE cnt INT(11);
	DECLARE loop_done INT DEFAULT FALSE;
	DECLARE mediaData CURSOR FOR SELECT DISTINCT `tree_id` FROM `adm_media`;
	
	DECLARE CONTINUE HANDLER FOR NOT FOUND SET loop_done = TRUE;
	START TRANSACTION;
    
    CREATE TEMPORARY TABLE mediaorder (media_id int(11), morder int(11));
	
	 OPEN mediaData;
        mediaData_loop:LOOP
            FETCH mediaData INTO treeid;
				IF loop_done THEN
					LEAVE mediaData_loop;
				END IF;
                TRUNCATE TABLE mediaorder;

                SET @cnt = 0;
                INSERT INTO mediaorder (media_id, morder)
                SELECT id, @cnt := @cnt + 1 FROM `adm_media` am WHERE `tree_id` = treeid ORDER BY id DESC;
                
                SET SQL_SAFE_UPDATES=0;
                UPDATE `adm_media` INNER JOIN mediaorder
				ON adm_media.id = mediaorder.media_id
				SET adm_media.media_order = mediaorder.morder * 10;
                SET SQL_SAFE_UPDATES=1;

			END LOOP;
    CLOSE mediaData;
    
	DROP TABLE mediaorder;
	COMMIT;
END$$

DELIMITER ;

COMMIT;
SET AUTOCOMMIT=1;