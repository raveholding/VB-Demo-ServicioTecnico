# Tu Servicio Técnico · Sistema VB (demo)

Demo de evaluación del **Sistema Vincular Business para servicio técnico y reparación**: celulares, tablets, computadoras, notebooks, impresoras, parlantes y audio, Smart TV, consolas, auriculares y smartwatch.
Un solo archivo (`index.html`), funciona sin internet y abre con datos de ejemplo (negocio ficticio). Cada navegador guarda su propia copia de la demo.

- **Consulta de estado para clientes:** página principal (número de orden + últimos 4 del WhatsApp).
- **Panel del equipo:** `#acceso` → elegir un usuario (Administrador, Supervisor, Recepción o Técnico).

## Qué muestra
- **Recepción:** cliente y equipo (tipo, marca, modelo, serie), checklist de accesorios por tipo de equipo, estado y fotos, falla, términos y firma.
- **Taller:** órdenes por estado (diagnóstico, presupuesto, aprobación, en proceso, prueba, listo, entregado), tareas y cronómetro por técnico, pruebas de calidad por tipo de equipo, garantías.
- **Presupuestos y mensajes por WhatsApp** (recibido, presupuesto, listo, demora).
- **Venta de mostrador con el facturador del Sistema VB:** atajos F1–F12 (medios de pago, borrar operación, cliente, cantidad, quitar línea, buscar y **F12 cobrar**), lector de códigos (Enter agrega), «⚡ Más vendidos», tarjetas por rubro y ticket con cantidad, precio e importe. En el celular, barra inferior con el total para seguir vendiendo si se corta la luz de la PC.
- **Caja y cobros, inventario de repuestos** (pantallas y baterías de celular, pines de carga, repuestos de PC y audio), proveedores y compras, clientes con historial de equipos, rentabilidad y notificaciones.

## Compilar
`python3 build.py` arma `index.html` desde `fuente/`. Pruebas: `cd fuente/t && VBFILE=index.html node walk.js` (también `flows.js`, `ui.js`, `ui2.js`, `resp.js`, `smoke.js`).

Desarrollado por **Vincular Business**.

## V27.64 · estética final de Vincular Business (06/12/2026)
- Negro #0B0B0D y naranja #FF841A como el resto de las demos (sólo colores y letra: no cambia ninguna función ni dato). Plan VB Pro.
- Se aplica con `python3 <AlmacenRAVE>/tools/demos/vb_skin.py servicio index.html` (idempotente).

## V27.74 · listas nuevas, Vender con cantidad y acceso por el logo (19/12/2026)
- **Listas** con el diseño nuevo de Vincular Business: «Filtrar», «Columnas» y «Fecha» al lado del buscador, paginado abajo (filas por página), columnas que se ocultan y se recuerdan, iniciales del nombre y botón de WhatsApp.
- **Vender:** se elige el artículo, el cursor pasa a la cantidad y con Enter vuelve a «Buscar». Con el lector de código suma 1 y sigue.
- **Periféricos y ticket:** «¿Qué querés configurar?» baja hasta la sección elegida e interruptores con su forma (balanza).
- **Para entrar al sistema:** doble clic en el logo de la web o «Acceso del equipo»; lo indica una franja chica abajo en la web (se puede cerrar). Sin claves: se elige el usuario.
- **Sin Centro Inteligente** en la demo (es del plan Pro y Total). «Menú y web» con Menú público y Legal.
- Se aplica sobre el `index.html` publicado con `python3 tools/vb_v2.py index.html` (kit en `tools/vb2_kit.js`, armado desde la fuente de AlmacenRAVE).
