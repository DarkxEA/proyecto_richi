USE Huerto360;

DROP PROCEDURE IF EXISTS sp_registrar_cosecha_agricultor;

DELIMITER //

CREATE PROCEDURE sp_registrar_cosecha_agricultor(
    IN p_usuario_id INT UNSIGNED,
    IN p_parcela_id INT UNSIGNED,
    IN p_kg         DECIMAL(10,2),
    IN p_fecha      DATE,
    IN p_notas      TEXT
)
proc_main: BEGIN
    DECLARE v_siembra DATE;
    DECLARE v_cultivo VARCHAR(80);
    DECLARE v_etapa   VARCHAR(20);

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- 1. Verificar existencia y pertenencia de la parcela
    SELECT fecha_siembra, cultivo, etapa INTO v_siembra, v_cultivo, v_etapa
    FROM parcelas
    WHERE id = p_parcela_id AND usuario_id = p_usuario_id;

    IF v_siembra IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La parcela no existe o no te pertenece.';
    END IF;

    -- 2. EXCEPCIÓN DE NEGOCIO: No se puede cosechar si no está en etapa de Cosecha
    IF v_etapa <> 'Cosecha' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No se puede cosechar: la parcela no se encuentra en etapa de Cosecha.';
    END IF;

    -- 3. Validar cantidad mayor a cero
    IF p_kg <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La cantidad debe ser mayor que cero.';
    END IF;

    -- 4. Validar fecha entre la siembra y hoy
    IF p_fecha > CURDATE() OR p_fecha < v_siembra THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La fecha de cosecha debe estar entre la siembra y el día de hoy.';
    END IF;

    -- 5. Registrar la cosecha
    INSERT INTO cosechas (usuario_id, parcela_id, cultivo, kg, fecha, notas)
    VALUES (p_usuario_id, p_parcela_id, v_cultivo, p_kg, p_fecha, IF(TRIM(p_notas) = '', NULL, p_notas));

    -- 6. Sumar automáticamente los kilogramos al catálogo de productos del Cliente
    INSERT INTO productos (nombre, icono, precio, stock)
    VALUES (v_cultivo, '🌱', 2500, ROUND(p_kg))
    ON DUPLICATE KEY UPDATE stock = stock + ROUND(p_kg);

    COMMIT;
END //

DELIMITER ;
