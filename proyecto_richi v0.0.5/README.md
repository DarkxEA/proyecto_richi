# 🌻 HUERTO360 — Versión 0.0.5 (Material 3 Expressive, Voz, Mapa GPS y Validaciones Reales)

## 📌 Cambios y Mejoras Implementadas (Retroalimentación Docente)

1. **Modales Expressive en lugar de Popups del Navegador:**
   - Se eliminaron todos los `alert()`, `confirm()` y `prompt()` nativos del navegador en **todas las pantallas** (`index.html`, `cliente.html`, `Agricultor.html`, `Jornalero.html`, `Trasportista.html`, `huerto360.html` y botón global de cierre de sesión en `js/huerto360-api.js`).
   - Ahora se muestran ventanas emergentes diseñadas con desenfoque de fondo, íconos expresivos, texto grande (`>= 18 px`) y botones táctiles (`>= 56 px`).

2. **Mejoras en el Módulo del Cliente (`cliente.html`):**
   - Se **eliminó la barra innecesaria de etapas ("dónde estás")** en la cabecera de compras del cliente para dejar una tienda más limpia y directa.
   - **Validación estricta de Nombre Completo:** Exige nombre y al menos un apellido (tanto en frontend como en `api/cliente.php` y `api/registro.php`), evitando registros con un solo nombre.
   - **Ubicación GPS y Pin Interactivo en el Mapa (`Mis datos` y `Mi carrito`):**
     - Botón **`📡 Usar mi ubicación actual (GPS)`** con lectura del dispositivo y llenado automático de calle/colonia mediante geocodificación inversa.
     - Botón **`🗺️ Colocar pin en el mapa`** con mapa interactivo (Leaflet + OpenStreetMap) para tocar o arrastrar el pin al domicilio exacto, además de buscador de calles y chips rápidos (`🏠 Casa`, `🏪 Negocio`, `🌾 Rancho`).
   - **Opciones extra de facilidad de uso:** Filtros rápidos por categoría/disponibilidad en catálogo, horario preferido de entrega y botón **`🔄 Volver a pedir lo mismo`** en el historial de pedidos.

3. **Dictado por Voz Universal (Activar / Desactivar):**
   - Botón interruptor **`🎙️ Dictado por voz: Activado / Apagado`** disponible en todas las pantallas (preferencia guardada en el navegador).
   - Al activarlo, agrega botones **`🎙️ Hablar`** en todos los campos de texto y búsqueda para dictar en español (`es-MX`), con formato inteligente para correos y teléfonos.

4. **Validación de Correos Reales y Teléfonos Reales:**
   - **Correos reales:** En frontend (`js/huerto360-api.js`) y backend (`api/_comun.php` / `api/registro.php`), bloquea dominios de prueba/temporales (`test.com`, `ejemplo.com`, `mailinator.com`, etc.), detecta errores comunes de escritura (`gmal.com`, `hotmal.com`) y valida registros DNS MX/A reales en PHP.
   - **Teléfonos reales de 10 dígitos:** Rechaza números que inicien en `0` o `1`, dígitos todos iguales (`5555555555`), patrones repetidos o secuencias falsas (`1234567890`).

5. **Diseño Tipo Apple HIG / Google Pixel Material 3 Expressive + Animaciones:**
   - Estética limpia de alto contraste (`color-scheme: light only`, tarjetas redondeadas, barra superior translúcida, botones tipo píldora `>= 56 px` y texto `>= 18 px`).
   - Esqueletos de carga (`skeleton-bloque`), spinners animados en botones al guardar/procesar y transiciones suaves tipo spring.
