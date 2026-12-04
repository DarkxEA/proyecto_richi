<?php
// =====================================================================
// Huerto360 v0.0.5 · Registro Público con Verificación Real (SMTP / SMS)
// =====================================================================
require __DIR__ . '/_comun.php';

/** Envío real de correo vía SMTP con STARTTLS (ej. smtp.gmail.com:587) */
function enviar_correo_smtp(string $para, string $nombrePara, string $asunto, string $cuerpo): array
{
    $host = getenv('SMTP_HOST') ?: 'smtp.gmail.com';
    $port = (int)(getenv('SMTP_PORT') ?: 587);
    $user = getenv('SMTP_USER') ?: '';
    $pass = getenv('SMTP_PASS') ?: '';
    $from = getenv('SMTP_FROM') ?: $user;

    if ($user === '' || $pass === '') {
        return ['ok' => false, 'error' => 'Faltan credenciales SMTP (SMTP_USER y SMTP_PASS).'];
    }

    $fp = @stream_socket_client("tcp://{$host}:{$port}", $errno, $errstr, 15);
    if (!$fp) {
        return ['ok' => false, 'error' => "No se pudo conectar a SMTP ({$errstr})."];
    }
    stream_set_timeout($fp, 15);

    $leer = function () use ($fp): string {
        $resp = '';
        while ($line = fgets($fp, 515)) {
            $resp .= $line;
            if (strlen($line) < 4 || $line[3] === ' ') break;
        }
        return $resp;
    };
    $cmd = function (string $c, string $esperado) use ($fp, $leer): bool {
        fwrite($fp, $c . "\r\n");
        $r = $leer();
        return str_starts_with($r, $esperado);
    };

    if (!str_starts_with($leer(), '220')) { fclose($fp); return ['ok' => false, 'error' => 'SMTP no respondió 220.']; }
    if (!$cmd('EHLO huerto360.local', '250')) { fclose($fp); return ['ok' => false, 'error' => 'Error en EHLO.']; }
    if (!$cmd('STARTTLS', '220')) { fclose($fp); return ['ok' => false, 'error' => 'SMTP no aceptó STARTTLS.']; }

    if (!@stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
        fclose($fp);
        return ['ok' => false, 'error' => 'No se pudo iniciar cifrado TLS.'];
    }

    if (!$cmd('EHLO huerto360.local', '250')) { fclose($fp); return ['ok' => false, 'error' => 'Error en EHLO TLS.']; }
    if (!$cmd('AUTH LOGIN', '334')) { fclose($fp); return ['ok' => false, 'error' => 'AUTH LOGIN rechazado.']; }
    if (!$cmd(base64_encode($user), '334')) { fclose($fp); return ['ok' => false, 'error' => 'Usuario SMTP rechazado.']; }
    if (!$cmd(base64_encode($pass), '235')) { fclose($fp); return ['ok' => false, 'error' => 'Contraseña de aplicación SMTP incorrecta.']; }

    if (!$cmd("MAIL FROM:<{$from}>", '250')) { fclose($fp); return ['ok' => false, 'error' => 'MAIL FROM rechazado.']; }
    if (!$cmd("RCPT TO:<{$para}>", '250')) { fclose($fp); return ['ok' => false, 'error' => 'RCPT TO rechazado.']; }
    if (!$cmd('DATA', '354')) { fclose($fp); return ['ok' => false, 'error' => 'DATA rechazado.']; }

    $headers = [
        "From: Huerto360 <{$from}>",
        "To: {$nombrePara} <{$para}>",
        "Subject: =?UTF-8?B?" . base64_encode($asunto) . "?=",
        "MIME-Version: 1.0",
        "Content-Type: text/plain; charset=UTF-8",
        "Content-Transfer-Encoding: 8bit",
    ];
    $mensaje = implode("\r\n", $headers) . "\r\n\r\n" . str_replace("\n.", "\n..", $cuerpo) . "\r\n.";
    if (!$cmd($mensaje, '250')) { fclose($fp); return ['ok' => false, 'error' => 'No se pudo enviar el correo.']; }

    fwrite($fp, "QUIT\r\n");
    fclose($fp);
    return ['ok' => true];
}

/** Envío real de SMS vía API de Twilio (opcional si se configuran credenciales) */
function enviar_sms_twilio(string $telefono10, string $mensaje): array
{
    $sid   = getenv('TWILIO_SID') ?: '';
    $token = getenv('TWILIO_TOKEN') ?: '';
    $from  = getenv('TWILIO_FROM') ?: '';
    $lada  = getenv('SMS_COUNTRY_CODE') ?: '+52';

    if ($sid === '' || $token === '' || $from === '') {
        return ['ok' => false, 'error' => 'Twilio no configurado.'];
    }

    $url = "https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json";
    $body = http_build_query([
        'From' => $from,
        'To'   => $lada . $telefono10,
        'Body' => $mensaje,
    ]);

    $ctx = stream_context_create([
        'http' => [
            'method'  => 'POST',
            'header'  => "Content-Type: application/x-www-form-urlencoded\r\nAuthorization: Basic " . base64_encode("{$sid}:{$token}") . "\r\n",
            'content' => $body,
            'timeout' => 12,
            'ignore_errors' => true,
        ]
    ]);
    $res = @file_get_contents($url, false, $ctx);
    if ($res === false) {
        return ['ok' => false, 'error' => 'No se pudo conectar con Twilio.'];
    }
    $json = json_decode($res, true);
    if (!empty($json['sid'])) {
        return ['ok' => true];
    }
    return ['ok' => false, 'error' => $json['message'] ?? 'Error al enviar SMS con Twilio.'];
}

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
        fallar('El código de 6 dígitos no coincide. Revisa tu correo o SMS e intenta de nuevo.');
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

// Paso 1: Validar datos reales y enviar código real por correo (SMTP) y/o SMS (Twilio)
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
$textoMensaje = "Hola {$nombre},\n\nTu código de verificación para Huerto360 es: {$codigo}\n\nVálido por 10 minutos.";

$resCorreo = enviar_correo_smtp($correo, $nombre, 'Tu código de verificación Huerto360', $textoMensaje);
$resSms    = enviar_sms_twilio($telefono, "Huerto360: Tu codigo de verificacion es {$codigo}. Valido por 10 min.");

if (!$resCorreo['ok'] && !$resSms['ok']) {
    fallar(
        'No se pudo enviar el código real porque aún no has configurado tu correo SMTP (SMTP_USER / SMTP_PASS) ni Twilio en el servidor. ' .
        'Detalle correo: ' . $resCorreo['error'],
        500
    );
}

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

$canales = [];
if ($resCorreo['ok']) $canales[] = "correo ({$correo})";
if ($resSms['ok'])    $canales[] = "SMS ({$telefono})";

responder([
    'ok'              => true,
    'requiere_codigo' => true,
    'correo'          => $correo,
    'telefono'        => $telefono,
    'mensaje'         => 'Enviamos tu código real de 6 dígitos a tu ' . implode(' y ', $canales) . '.'
]);
