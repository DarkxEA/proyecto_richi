# 🌻 HUERTO360 — Sistema de Gestión Agrícola Integral

Sistema web de administración agrícola y comercialización directa del campo al consumidor, diseñado con enfoque en **accesibilidad para adultos mayores**, control estricto de roles y sincronización automatizada mediante **PHP + MySQL/MariaDB**.

---

## 📚 Estructura de Versiones del Repositorio

Este repositorio contiene el historial evolutivo del proyecto organizado en sus tres versiones oficiales:

```text
proyecto_richi/
├── proyecto_richi v0.0.1/   # Versión inicial: estructura base, paneles por rol y esquema inicial
├── proyecto_richi v0.0.2/   # Versión intermedia: rol admin, checklist de contraseñas y SPs iniciales
└── proyecto_richi v0.0.3/   # Versión optimizada al 100%: SPs maestros, seguridad HTTP y reactividad 360°
```

---

## 🔍 Comparativa y Evolución de Versiones

| Módulo / Característica | Versión 0.0.1 | Versión 0.0.2 | Versión 0.0.3 (Recomendada) |
| :--- | :--- | :--- | :--- |
| **Rol Administrador (`admin`)** | No disponible (solo roles operativos) | Habilitado pero requería parches SQL manuales | ✅ Nativo en `Huerto360.sql` con cuenta inicial activa |
| **Procedimientos Almacenados** | Consultas directas desde PHP | Parciales (solo 5 de 13 en `SPs.sql`) | ✅ 13 SPs unificados en `SPs.sql` con transacciones seguras |
| **Sincronización en Tiempo Real** | Manual (requería recargar con F5) | Manual | ✅ Sondeo inteligente en segundo plano (`iniciarSincronizacion`) |
| **Conexión a Base de Datos** | Puerto 3306 fijo con clave fija | Puerto 3306 fijo | ✅ Detección multi-puerto (3307 / 3306) con fallback automático |
| **Seguridad HTTP** | Cabeceras estándar | Básica | ✅ `X-Frame-Options`, `X-Content-Type-Options`, `Cache-Control` |
| **Procesamiento de Tareas** | Individual | Bucle secuencial `for` (múltiples peticiones) | ✅ Batch processing (envío en lote en una sola petición) |
| **Accesibilidad Adultos Mayores** | Botón salir ausente | Botón salir pequeño (13px) | ✅ Botón ergonómico flotante (44px WCAG) y banners interactivos |
| **Limpieza de Código** | Código base | Comentarios residuales extensos | ✅ 100% libre de código muerto (0 advertencias PHP) |

---

## 👥 Roles del Sistema

1. **🌾 Administrador (`admin`):**
   * Control total del huerto (`huerto360.html`): salud de cultivos, humedad de zonas, riego, tareas sincronizadas con jornaleros, reportes de campo y balance de entregas.
   * Credenciales por defecto: `admin@huerto360.com` / `admin123`.
2. **🌱 Agricultor (`agricultor`):**
   * Gestión de parcelas, registro de actividades en lote y registro de cosechas que alimentan automáticamente el stock del catálogo.
3. **👨‍🌾 Jornalero (`jornalero`):**
   * Control de jornada (Entrada/Salida), bitácora de tareas, cosechas en campo y reporte de incidencias (plagas, herramientas, falta de agua).
   * Modo solo consulta fuera de turno.
4. **🛍️ Cliente (`cliente`):**
   * Catálogo con badges de stock en tiempo real, carrito de compras, confirmación y seguimiento de pedidos.
5. **🚚 Transportista (`trasportista`):**
   * Gestión de órdenes de entrega en ruta, confirmación de entregas e incidencias de transporte.

---

## 🛠️ Puesta en Marcha (Versión 0.0.3)

### 1. Requisitos
* **XAMPP** con módulos **Apache** y **MySQL** activos.

### 2. Instalación en XAMPP
Copia el contenido de `proyecto_richi v0.0.3` a la carpeta `htdocs`:
```powershell
Copy-Item -Path "proyecto_richi v0.0.3" -Destination "C:\xampp\htdocs\proyecto_richi" -Recurse -Force
```

### 3. Base de Datos
Desde **phpMyAdmin** ([http://localhost/phpmyadmin/](http://localhost/phpmyadmin/)) o **MySQL Workbench**, ejecuta en orden:
1. `Huerto360.sql` (crea la base `Huerto360`, tablas, índices y datos iniciales).
2. `SPs.sql` (crea los 13 Procedimientos Almacenados transaccionales).

### 4. Acceso Web
Ingresa en tu navegador a:
👉 **[http://localhost/proyecto_richi/index.html](http://localhost/proyecto_richi/index.html)**
