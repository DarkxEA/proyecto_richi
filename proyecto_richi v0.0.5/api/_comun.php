<?php
// =====================================================================
// Huerto360 v0.0.5 · Utilidades comunes, seguridad y validaciones reales
// =====================================================================
declare(strict_types=1);

ini_set('display_errors', '0');
error_reporting(E_ALL);

date_default_timezone_set('America/Mexico_City');

set_exception_handler(function (Throwable $e): void {
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode(['error' => 'Error interno del servidor: ' . $e->getMessage()], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
});

register_shutdown_function(function (): void {
    $err = error_get_last();
    if ($err && in_array($err['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
        if (!headers_sent()) {
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['error' => 'Error fatal en PHP: ' . $err['message']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    }
});

session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/',
    'httponly' => true,
    'samesite' => 'Lax',
]);

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');

require_once __DIR__ . '/../conecion.php'; // define $conexion (PDO)

function responder(array $datos, int $codigo = 200): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function fallar(string $mensaje, int $codigo = 400): void
{
    responder(['error' => $mensaje], $codigo);
}

/** Solo acepta POST y devuelve el cuerpo JSON como arreglo. */
function entrada(): array
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        fallar('Método no permitido.', 405);
    }
    $crudo = file_get_contents('php://input');
    $json  = json_decode($crudo === false ? '' : $crudo, true);
    return is_array($json) ? $json : [];
}

/** Exige sesión iniciada. Si se pasan roles, también exige que coincida. */
function requerir_usuario(PDO $bd, array $roles = []): array
{
    $id = $_SESSION['uid'] ?? null;
    if (!$id) {
        fallar('Debes iniciar sesión.', 401);
    }
    $st = $bd->prepare('SELECT id, nombre, rol, correo, telefono, direccion FROM usuarios WHERE id = ?');
    $st->execute([(int)$id]);
    $fila = $st->fetch();
    if (!$fila) {
        session_unset();
        fallar('Debes iniciar sesión.', 401);
    }
    if ($roles && !in_array($fila['rol'], $roles, true)) {
        fallar('No tienes permiso para esta sección.', 403);
    }
    return $fila;
}

function texto($valor, int $max, string $campo): string
{
    $t = trim((string)($valor ?? ''));
    if ($t === '') {
        fallar("Falta: $campo.");
    }
    if (mb_strlen($t) > $max) {
        fallar("$campo es demasiado largo (máximo $max caracteres).");
    }
    return $t;
}

function texto_opcional($valor, int $max, string $campo): string
{
    $t = trim((string)($valor ?? ''));
    if (mb_strlen($t) > $max) {
        fallar("$campo es demasiado largo (máximo $max caracteres).");
    }
    return $t;
}

/** Valida que sea un nombre completo real (nombre + al menos un apellido). */
function validar_nombre_completo($valor): string
{
    $nombre = preg_replace('/\s+/u', ' ', texto($valor, 100, 'El nombre completo'));
    if (!preg_match('/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,}(?:\s+[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,})+$/u', $nombre)) {
        fallar('Ingresa tu nombre completo (nombre y al menos un apellido, solo letras).');
    }
    return $nombre;
}

/** Valida formato, bloqueo de dominios falsos/temporales y DNS MX real. */
function validar_correo_real($valor): string
{
    $correo = mb_strtolower(trim((string)($valor ?? '')));
    if (!filter_var($correo, FILTER_VALIDATE_EMAIL) || mb_strlen($correo) > 150) {
        fallar('Ingresa un correo electrónico con formato válido.');
    }

    $partes = explode('@', $correo);
    if (count($partes) !== 2) {
        fallar('Ingresa un correo electrónico válido.');
    }
    [$local, $dominio] = $partes;

    if (mb_strlen($local) < 2 || str_contains($correo, '..')) {
        fallar('El formato del correo electrónico no es válido.');
    }

    $bloqueados = [
        'ejemplo.com', 'example.com', 'test.com', 'prueba.com', 'correo.com',
        'fake.com', 'mailinator.com', 'yopmail.com', 'tempmail.com',
        '10minutemail.com', 'guerrillamail.com', 'trashmail.com', 'noexiste.com'
    ];

    if (
        in_array($dominio, $bloqueados, true) ||
        str_ends_with($dominio, '.test') ||
        str_ends_with($dominio, '.local')
    ) {
        fallar('Por favor usa un correo electrónico real (no se permiten correos de prueba o temporales).');
    }

    $typos = [
        'gmal.com'    => 'gmail.com',
        'gmial.com'   => 'gmail.com',
        'gamil.com'   => 'gmail.com',
        'gmai.com'    => 'gmail.com',
        'hotmal.com'  => 'hotmail.com',
        'hotmial.com' => 'hotmail.com',
        'outlok.com'  => 'outlook.com',
        'yaho.com'    => 'yahoo.com',
        'gmail.con'   => 'gmail.com',
        'hotmail.con' => 'hotmail.com',
    ];
    if (isset($typos[$dominio])) {
        fallar("Revisa tu correo: parece tener un error de escritura. ¿Quisiste decir {$local}@{$typos[$dominio]}?");
    }

    // Si el servidor tiene acceso a DNS, verificar que el dominio exista realmente
    if (function_exists('checkdnsrr') && @checkdnsrr('gmail.com', 'MX')) {
        if (!@checkdnsrr($dominio, 'MX') && !@checkdnsrr($dominio, 'A')) {
            fallar("El dominio de correo '@{$dominio}' no existe o no puede recibir correos. Verifica tu dirección.");
        }
    }

    return $correo;
}

/** Valida un número de teléfono real de 10 dígitos (sin secuencias ni dígitos repetidos). */
function validar_telefono_real($valor): string
{
    $digitos = preg_replace('/\D/', '', (string)($valor ?? ''));
    if (!preg_match('/^[0-9]{10}$/', $digitos)) {
        fallar('El teléfono debe tener exactamente 10 dígitos.');
    }
    if (preg_match('/^[01]/', $digitos)) {
        fallar('Ingresa un número telefónico real (no puede iniciar con 0 ni 1).');
    }
    if (preg_match('/^(\d)\1{9}$/', $digitos) || preg_match('/^(\d{2})\1{4}$/', $digitos)) {
        fallar('Ingresa un número telefónico real (no todos los dígitos iguales o repetidos).');
    }
    $secuencias = ['1234567890', '0123456789', '2345678901', '9876543210', '0987654321'];
    if (in_array($digitos, $secuencias, true)) {
        fallar('Ingresa un número telefónico real, no una secuencia de prueba.');
    }
    return $digitos;
}

function fecha($valor, string $campo = 'La fecha'): string
{
    $v = (string)($valor ?? '');
    $d = DateTime::createFromFormat('Y-m-d', $v);
    if (!$d || $d->format('Y-m-d') !== $v) {
        fallar("$campo no es válida.");
    }
    return $v;
}

function numero_positivo($valor, string $campo): float
{
    if (!is_numeric($valor) || (float)$valor <= 0) {
        fallar("$campo debe ser un número mayor que cero.");
    }
    return (float)$valor;
}

function opcion($valor, array $permitidas, string $campo): string
{
    $v = (string)($valor ?? '');
    if (!in_array($v, $permitidas, true)) {
        fallar("$campo no es válido.");
    }
    return $v;
}

function hoy(): string
{
    return date('Y-m-d');
}

function ahora(): string
{
    return date('Y-m-d H:i:s');
}

/** DATETIME de MySQL -> ISO 8601 (lo que espera new Date() en el navegador). */
function iso(?string $dt): ?string
{
    return $dt ? (new DateTime($dt))->format('c') : null;
}
