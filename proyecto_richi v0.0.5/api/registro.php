<?php
// =====================================================================
// Huerto360 v0.0.5 · Registro Público con Validación Real
// =====================================================================
require __DIR__ . '/_comun.php';

$d = entrada();

$nombre   = validar_nombre_completo($d['nombre'] ?? '');
$rol      = opcion($d['rol'] ?? '', ['agricultor', 'cliente', 'jornalero', 'trasportista'], 'El rol');
$correo   = validar_correo_real($d['correo'] ?? '');
$telefono = !empty($d['telefono']) ? validar_telefono_real($d['telefono']) : null;
$clave    = (string)($d['contrasena'] ?? '');

// Validación de contraseña segura
if (
    mb_strlen($clave) < 8 ||
    !preg_match('/[A-ZÁÉÍÓÚÑ]/u', $clave) ||
    !preg_match('/[a-záéíóúñ]/u', $clave) ||
    !preg_match('/[0-9]/', $clave)
) {
    fallar('La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.');
}

$st = $conexion->prepare('SELECT 1 FROM usuarios WHERE correo = ?');
$st->execute([$correo]);
if ($st->fetch()) {
    fallar('Ya existe una cuenta con este correo. Por favor inicia sesión.', 409);
}

try {
    $st = $conexion->prepare(
        'INSERT INTO usuarios (nombre, rol, correo, telefono, contrasena) VALUES (?, ?, ?, ?, ?)'
    );
    $st->execute([$nombre, $rol, $correo, $telefono, password_hash($clave, PASSWORD_DEFAULT)]);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        fallar('Ya existe una cuenta con este correo. Por favor inicia sesión.', 409);
    }
    throw $e;
}

$nuevoId = (int)$conexion->lastInsertId();
session_regenerate_id(true);
$_SESSION['uid'] = $nuevoId;
$_SESSION['rol'] = $rol;

responder(['ok' => true, 'usuario' => ['nombre' => $nombre, 'rol' => $rol, 'correo' => $correo, 'telefono' => $telefono]], 201);
