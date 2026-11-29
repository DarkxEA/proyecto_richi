# 🌻 HUERTO360 — Versión 0.0.4 (Versión Accesible y Trazabilidad)

## 📌 Resumen de Cambios en la Versión 0.0.4

Esta versión incorpora las siguientes mejoras clave solicitadas:

1. **Diseño tipo Asistente Agrícola:**
   - Adaptado para productores agrícolas, trabajadores de campo, transportistas y clientes de 40 a 60 años.
   - Tipografía grande (mínimo **18 px** en todo el texto).
   - Botones táctiles grandes de al menos **56 px de altura** (`min-height: 56px;`).
   - Íconos grandes acompañados **SIEMPRE por texto descriptivo**.
   - Colores claros con alto contraste (fondo `#f8fafc` y texto `#0f172a`).

2. **Barra Superior de Trazabilidad del Producto:**
   - Muestra el recorrido completo del alimento desde el campo hasta la mesa:  
     `🌱 1. Siembra ➔ 🌿 2. Labores ➔ 🌽 3. Cosecha ➔ 🛍️ 4. Tienda ➔ 🚚 5. Transporte ➔ 🏡 6. Entrega`

3. **Excepción de Cosecha según Etapa:**
   - En `sp_registrar_cosecha_agricultor.sql` y `SPs.sql`, se impide registrar cosechas si la parcela no está en etapa de `Cosecha` (`SIGNAL SQLSTATE '45000'`).
   - La pantalla del Agricultor notifica de forma dinámica y bloquea el botón si la parcela no está lista.

4. **Deducción de Stock al Realizar Compras:**
   - En `sp_procesar_pedido.sql`, cuando el cliente confirma su orden se restan inmediatamente los kilos adquiridos del inventario disponible (`productos.stock`).
   - El catálogo se actualiza en tiempo real.

5. **Compatibilidad Multi-puerto de Base de Datos:**
   - Detección automática de MySQL en puerto 3307 o 3306.
