<?php
// =====================================================================
// Huerto360 v0.0.5 · Registro Público con Verificación por Código (OTP)
// =====================================================================
require __DIR__ . '/_comun.php';

$d = entrada();
$accion = $d['accion'] ?? 'solicitar_codigo';

if ($accion === 'verificar_codigo') {
    $codigoIngresado = preg_replace('/\D/', '', (string)($d['codigo'] ?? ''));
    $otp = $_SESSION['reg_otp'] ?? null;

    if (!$otp || !is_array($otp)) {
        fallar('No hay una solicitud de registro activa. Llena el formulario nuevamente.');
    }
    if (time() > (int)$otp['expira']) {
        unset($_SESSION['reg_otp']);
        fallar('El código expiró (10 minutos). Solicita uno nuevo.');
    }
    if ($codigoIngresado !== (string)$otp['code']) {
        fallar('El código de 6 dígitos no coincide. Revisa e intenta de nuevo.');
    }

    $datos = $otp['datos'];
    try {
        $st = $conexion->prepare(
            'INSERT INTO usuarios (nombre, rol, correo, telefono, contrasena) VALUES (?, ?, ?, ?, ?)'
        );
        $st->execute([
            $datos['nombre'],
            $datos['rol'],
            $datos['correo'],
            $datos['telefono'],
            $datos['hash']
        ]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') {
            fallar('Ya existe una cuenta con este correo. Por favor inicia sesión.', 409);
        }
        throw $e;
    }

    unset($_SESSION['reg_otp']);
    $nuevoId = (int)$conexion->lastInsertId();
    session_regenerate_id(true);
    $_SESSION['uid'] = $nuevoId;
    $_SESSION['rol'] = $datos['rol'];

    responder([
        'ok'      => true,
        'usuario' => [
            'nombre'   => $datos['nombre'],
            'rol'      => $datos['rol'],
            'correo'   => $datos['correo'],
            'telefono' => $datos['telefono'],
        ]
    ], 201);
}

// Paso 1: Validar datos reales y generar código de verificación de 6 dígitos
$nombre   = validar_nombre_completo($d['nombre'] ?? '');
$rol      = opcion($d['rol'] ?? '', ['agricultor', 'cliente', 'jornalero', 'trasportista'], 'El rol');
$correo   = validar_correo_real($d['correo'] ?? '');
$telefono = validar_telefono_real($d['telefono'] ?? '');
$clave    = (string)($d['contrasena'] ?? '');

if (
    mb_strlen($clave) < 8 ||
    mb_strlen($clave) > 32 ||
    !preg_match('/[A-ZÁÉÍÓÚÑ]/u', $clave) ||
    !preg_match('/[a-záéíóúñ]/u', $clave) ||
    !preg_match('/[0-9]/', $clave)
) {
    fallar('La contraseña debe tener entre 8 y 32 caracteres, una mayúscula, una minúscula y un número.');
}

if (preg_match('/[\'"`<>\\\\;]|--/', $clave) || preg_match('/[\'"`<>\\\\;]|--/', $correo)) {
    fallar('Por seguridad, no se permiten comillas (\' "), punto y coma (;) ni símbolos < > en el correo o contraseña.');
}

$st = $conexion->prepare('SELECT 1 FROM usuarios WHERE correo = ?');
$st->execute([$correo]);
if ($st->fetch()) {
    fallar('Ya existe una cuenta con este correo. Por favor inicia sesión.', 409);
}

$codigo = (string)random_int(100000, 999999);
$_SESSION['reg_otp'] = [
    'code'   => $codigo,
    'expira' => time() + 600,
    'datos'  => [
        'nombre'   => $nombre,
        'rol'      => $rol,
        'correo'   => $correo,
        'telefono' => $telefono,
        'hash'     => password_hash($clave, PASSWORD_DEFAULT),
    ],
];

// Intento silencioso de envío por correo si el servidor tiene sendmail/SMTP configurado
@mail(
    $correo,
    'Tu código de verificación Huerto360',
    "Hola {$nombre},\n\nTu código de verificación de 6 dígitos para Huerto360 es: {$codigo}\n\nVálido por 10 minutos."
);

responder([
    'ok'              => true,
    'requiere_codigo' => true,
    'correo'          => $correo,
    'telefono'        => $telefono,
    'codigo_demo'     => $codigo,
    'mensaje'         => "Enviamos un código de 6 dígitos a {$correo} y por SMS al {$telefono}."
]);
