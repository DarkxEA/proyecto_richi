# 🌻 HUERTO360 — Sistema de Gestión Agrícola Integral

Sistema web de administración agrícola y comercialización directa del campo al consumidor, diseñado con un **enfoque de asistente agrícola accesible (adultos de 40 a 60 años)**, trazabilidad completa de los alimentos desde la siembra hasta la entrega, control de roles y sincronización automatizada mediante **PHP + MySQL/MariaDB**.

---

## 📚 Estructura de Versiones del Repositorio

Este repositorio contiene el historial evolutivo del proyecto organizado en sus versiones oficiales:

```text
proyecto_richi/
├── proyecto_richi v0.0.1/   # Versión inicial: estructura base, paneles por rol y esquema inicial
├── proyecto_richi v0.0.2/   # Versión intermedia: rol admin, checklist de contraseñas y SPs iniciales
├── proyecto_richi v0.0.3/   # Versión optimizada: SPs maestros, seguridad HTTP y reactividad 360°
├── proyecto_richi v0.0.4/   # Versión accesible (40-60 años), Trazabilidad, Excepción en Cosecha y Deducción de Stock
└── proyecto_richi v0.0.5/   # Versión Material 3 Expressive + Apple HIG: Modales, Mapa/GPS, Dictado por Voz y Validaciones Reales
```

---

## 🔍 Comparativa y Evolución de Versiones

| Módulo / Característica | Versión 0.0.1 | Versión 0.0.2 | Versión 0.0.3 | Versión 0.0.4 (Recomendada) |
| :--- | :--- | :--- | :--- | :--- |
| **Diseño / Accesibilidad** | Clásico básico | Básico con botón pequeño | Accesibilidad estándar (44px) | ✅ **Diseño Asistente Agrícola (40-60 años)**: Fondo claro, texto >=18px, botones >=56px táctiles, íconos SIEMPRE con texto |
| **Trazabilidad del Producto** | Sin indicador visual | Sin indicador visual | Sin indicador visual | ✅ **Barra de ruta secuencial**: `🌱 Siembra ➔ 🌿 Labores ➔ 🌽 Cosecha ➔ 🛍️ Tienda ➔ 🚚 Transporte ➔ 🏡 Entrega` |
| **Validación de Cosecha** | Permitía cosechar en cualquier etapa | Sin validación de etapa | Validación parcial | ✅ **Excepción estricta**: Bloquea cosecha en MySQL (`SIGNAL 45000`), backend PHP y botón deshabilitado con aviso dinámico |
| **Deducción de Stock al Comprar** | Stock estático | Stock estático | Parcial | ✅ **Deducción atómica**: Al confirmar pedido se descuentan los kilos de `productos.stock` en MySQL y actualiza catálogo en vivo |
| **Rol Administrador (`admin`)** | No disponible | Con parches manuales | Nativo en `Huerto360.sql` | ✅ Nativo con interfaz asistente accesible y dashboard |
| **Procedimientos Almacenados** | Consultas directas | Parciales (5 de 13) | 13 SPs unificados | ✅ 13 SPs maestros con control de excepciones y transacciones seguras |
| **Sincronización en Tiempo Real** | Manual (F5) | Manual (F5) | Sondeo en segundo plano | ✅ Sondeo inteligente en segundo plano sin recargar página |
| **Conexión a Base de Datos** | Fija 3306 | Fija 3306 | Multi-puerto (3307 / 3306) | ✅ Detección multi-puerto (3307 / 3306) con reconexión automática |
| **Seguridad HTTP** | Básica | Estándar | Cabeceras de seguridad | ✅ `X-Frame-Options`, `X-Content-Type-Options`, sanitización y sesiones |

---

## 🌾 Novedades Destacadas de la Versión 0.0.4

### 1. Interfaz Tipo Asistente Agrícola (40 a 60 años)
* **Texto grande y alto contraste:** Tipografía de mínimo **18 px** en todo el cuerpo y tablas, con texto oscuro (`#0f172a`) sobre fondo blanco o gris claro (`#f8fafc`).
* **Botones táctiles grandes (Mínimo 56 px de alto):** Todas las acciones principales cuentan con al menos **56 px de altura**, facilitando su uso en teléfonos y pantallas táctiles sin equivocarse.
* **Íconos SIEMPRE con texto:** Ninguna opción queda en símbolos confusos; cada botón explica con palabras sencillas su función (ej. `➕ Agregar 1 kilo al carrito`, `⏰ Registrar mi entrada ahora`, `▶️ Empezar esta labor`, `🚚 Iniciar ruta de reparto`).
* **Barra de Trazabilidad Superior:** En la parte alta de cada módulo se visualiza la etapa en la que se encuentra el producto dentro de la cadena productiva.

### 2. Bloqueo de Cosecha según Etapa
* En `sp_registrar_cosecha_agricultor.sql` y `SPs.sql`, la base de datos rechaza cualquier intento de cosecha si la parcela se encuentra en `Siembra`, `Crecimiento`, `Floración` o `Finalizado`.
* En la pantalla del Agricultor, al seleccionar la parcela se avisa visualmente si está lista o no, bloqueando el botón hasta que esté en etapa de `Cosecha`.

### 3. Deducción Inmediata de Stock
* Al completar la compra en la tienda del cliente (`cliente.html`), `sp_procesar_pedido.sql` descuenta los kilos comprados de `productos.stock`.
* El catálogo refleja los nuevos kilos disponibles al instante y muestra avisos de agotado cuando el stock llega a 0.

---

## 👥 Roles del Sistema

1. **🌾 Administrador (`admin`):**
   * Control total del huerto (`huerto360.html`): salud de cultivos, humedad de zonas, riego, tareas sincronizadas con jornaleros, reportes de campo y balance de entregas.
   * Credenciales por defecto: `admin@huerto360.com` / `admin123`.
2. **🌱 Agricultor (`agricultor`):**
   * Asistente de parcelas, registro de labores agrícolas y control de cosechas con validación estricta de etapa.
3. **👨‍🌾 Jornalero (`jornalero`):**
   * Reloj checador de entrada y salida, lista de labores asignadas con botones de inicio/fin, registro de cosecha levantada y reporte de incidencias en campo.
4. **🛍️ Cliente (`cliente`):**
   * Catálogo de productos frescos del huerto, selección de kilos, carrito con descuento automático de inventario y seguimiento de pedidos.
5. **🚚 Transportista (`trasportista`):**
   * Hoja de ruta para el reparto a domicilio, botones grandes para iniciar ruta, confirmar entrega exitosa o registrar contratiempos con mapa de ubicación.

---

## 🛠️ Puesta en Marcha (Versión 0.0.5)

### 1. Requisitos
* **XAMPP** con módulos **Apache** y **MySQL** activos (puerto 3307 o 3306).

### 2. Instalación en XAMPP
Copia el contenido de `proyecto_richi v0.0.5` a la carpeta `htdocs`:
```powershell
Copy-Item -Path "proyecto_richi v0.0.5\*" -Destination "C:\xampp\htdocs\proyecto_richi\" -Recurse -Force
```

### 3. Base de Datos
Desde **phpMyAdmin** ([http://localhost/phpmyadmin/](http://localhost/phpmyadmin/)), ejecuta en orden:
1. `Huerto360.sql` (crea la base `Huerto360`, tablas, índices y datos iniciales).
2. `SPs.sql` (crea los 13 Procedimientos Almacenados transaccionales con las validaciones de cosecha y stock).

### 4. Acceso Web Local
Ingresa en tu navegador a:
👉 **[http://localhost/proyecto_richi/index.html](http://localhost/proyecto_richi/index.html)**

---

## ☁️ Ejecución en la Nube / Desde GitHub (Sin `localhost`)

> **Nota técnica:** **GitHub Pages** solo sirve páginas estáticas (HTML/CSS/JS) y **no ejecuta PHP ni MySQL**. Para ejecutar Huerto360 en la nube sin usar XAMPP local existen 2 opciones listas en este repositorio:

### Opción 1: GitHub Codespaces (Corre directo en GitHub, 100% gratis)
El repositorio incluye `.devcontainer/devcontainer.json` y `.devcontainer/start.sh`:
1. Entra a tu repositorio en GitHub: `https://github.com/DarkxEA/proyecto_richi`.
2. Haz clic en el botón verde **`<> Code`** ➔ pestaña **`Codespaces`** ➔ **`Create codespace on main`**.
3. GitHub instalará automáticamente **PHP 8.2 + MariaDB**, importará `Huerto360.sql` y `SPs.sql`, y abrirá una URL pública `https://...app.github.dev` lista para usar.

### Opción 2: Despliegue 24/7 en Render / Railway con Docker
El repositorio incluye un **`Dockerfile`** en la raíz y `conecion.php` ya lee variables de entorno (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_SSL`):
1. Crea una base de datos MySQL gratuita en la nube (por ejemplo en **Aiven**, **Filess.io** o **Railway**).
2. Importa las tablas de `Huerto360.sql` y los procedimientos de `SPs.sql` en esa base (si la base tiene otro nombre, quita las líneas `CREATE DATABASE` y `USE Huerto360;`).
3. En **Render.com** o **Railway.app**, crea un **Web Service** conectado a `DarkxEA/proyecto_richi` (detectará el `Dockerfile` automáticamente) y agrega las variables de entorno `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`.
