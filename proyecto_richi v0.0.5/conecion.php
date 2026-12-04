<?php
// =====================================================================
// Huerto360 v0.0.5 · Conexión Híbrida (Nube / Codespaces / XAMPP Local)
// 1) Si existen variables de entorno (Render, Railway, Aiven, Codespaces),
//    se conecta usando esas credenciales.
// 2) Si no existen, usa detección automática para XAMPP (puertos 3307/3306).
// =====================================================================

$conexion = null;
$errorDetalle = "";

$opcionesPdo = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

// 1. Modo Nube (Variables de entorno estándar o de Railway)
$envHost = getenv('DB_HOST') ?: getenv('MYSQLHOST') ?: '';
if ($envHost !== '') {
    $envPort = getenv('DB_PORT') ?: getenv('MYSQLPORT') ?: '3306';
    $envDb   = getenv('DB_NAME') ?: getenv('MYSQLDATABASE') ?: 'Huerto360';
    $envUser = getenv('DB_USER') ?: getenv('MYSQLUSER') ?: 'root';
    $envPass = getenv('DB_PASS');
    if ($envPass === false) {
        $envPass = getenv('MYSQLPASSWORD');
    }
    $envPass = $envPass !== false ? $envPass : '';

    // Soporte opcional de SSL para MySQL administrado en la nube (Aiven, Azure, etc.)
    if (getenv('DB_SSL') === '1' || getenv('DB_SSL') === 'true') {
        $opcionesPdo[PDO::MYSQL_ATTR_SSL_VERIFY_SERVER_CERT] = false;
    }

    try {
        $conexion = new PDO(
            "mysql:host=$envHost;port=$envPort;dbname=$envDb;charset=utf8mb4",
            $envUser,
            $envPass,
            $opcionesPdo
        );
    } catch (PDOException $e) {
        $errorDetalle = $e->getMessage();
    }
} else {
    // 2. Modo Local / Codespaces (XAMPP o MariaDB local)
    $baseDatos = "Huerto360";
    $usuario   = "root";
    $puertosAProbar = [3307, 3306];
    $hostsAProbar   = ["127.0.0.1", "localhost"];
    $clavesAProbar  = ["admin234", "", "root"];

    foreach ($puertosAProbar as $puerto) {
        foreach ($hostsAProbar as $host) {
            foreach ($clavesAProbar as $clave) {
                try {
                    $conexion = new PDO(
                        "mysql:host=$host;port=$puerto;dbname=$baseDatos;charset=utf8mb4",
                        $usuario,
                        $clave,
                        $opcionesPdo
                    );
                    break 3;
                } catch (PDOException $e) {
                    $errorDetalle = $e->getMessage();
                }
            }
        }
    }
}

if (!$conexion) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');

    $mensaje = 'Error al conectar con la base de datos Huerto360.';
    if (stripos($errorDetalle, 'Unknown database') !== false) {
        $mensaje = "Conexión a MySQL exitosa, pero la base de datos 'Huerto360' aún no ha sido creada. Importa Huerto360.sql y SPs.sql.";
    } elseif (stripos($errorDetalle, 'Access denied') !== false) {
        $mensaje = "Acceso denegado a MySQL. Verifica usuario y contraseña de la base de datos.";
    } else {
        $mensaje .= " (Detalle: $errorDetalle)";
    }

    echo json_encode(['error' => $mensaje], JSON_UNESCAPED_UNICODE);
    exit;
}
