<!-- Medición de Campañas © 2026 Andrea Suárez — El Atajo. Ver LICENSE.md. -->
# Construir la capa de medición en el código

Cuando el sitio no emite nada todavía. El objetivo es que el código no sepa nada de GA4, de
Ads ni de Meta: **solo empuja eventos al `dataLayer`** y GTM reparte. Añadir o quitar una red
publicitaria pasa a ser trabajo de GTM, no un deploy.

Nunca pegues el snippet de un pixel en el código del sitio. Un pixel dentro del repositorio
es un despliegue cada vez que marketing cambia de idea.

## Las cuatro piezas

1. **Un módulo de eventos** con los nombres en un objeto exportado, un `track()` que empuja al
   `dataLayer`, y las utilidades de formato.
2. **Un módulo de atribución** que captura los parámetros de campaña de la URL de entrada.
3. **Un componente puente** que emite las vistas de navegación interna y los clics en los CTA
   de contacto.
4. **Columnas en la base de datos** para guardar la atribución con cada conversión.

## Módulo de eventos

```ts
declare global {
  interface Window { dataLayer?: Record<string, unknown>[] }
}

/** Los nombres se usan tal cual en los activadores de GTM. */
export const events = {
  pageView: "page_view_spa",       // navegación cliente, la primera carga la cuenta GA4
  leadFormStart: "lead_form_start",// primer campo tocado: mide abandono, no es conversión
  generateLead: "generate_lead",   // conversión: enviado Y guardado
  whatsappClick: "whatsapp_click",
  phoneClick: "phone_click",
  emailClick: "email_click",
} as const;

export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...params });
}
```

Dos utilidades que hacen falta después:

**`pageTypeFromPath()`** — traduce el pathname a un tipo de página (`home`, `services`,
`blog_post`, `contact`, `other`). Constrúyelo desde el mapa de rutas del proyecto, no con
expresiones regulares sueltas, para que un sitio multiidioma haga caer `/es/servicios` y
`/en/services` en el mismo tipo. De ahí salen las audiencias por sección sin depender de la
URL literal.

**`normalizePhone()`** — a E.164 (`+1XXXXXXXXXX`). Es el formato que exigen las conversiones
mejoradas de Google y la coincidencia avanzada de Meta. Se normaliza **en el sitio**: si se
manda como lo escribió el usuario, la coincidencia baja y no hay aviso de que algo va mal.

## Atribución

Sin cookies si el recorrido es corto (anuncio → landing → contacto): `sessionStorage` basta.

Qué capturar de la URL: `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`,
`utm_term`, y los identificadores de clic **`gclid`, `gbraid`, `wbraid`** (Google, los dos
últimos para iOS), **`fbclid`** (Meta) y **`msclkid`** (Microsoft). Más `landing_page` y
`referrer`.

La regla que importa: **si la URL trae parámetros nuevos, se reescribe**; si no, se conserva
lo guardado. Un clic nuevo en un anuncio reatribuye la visita, y navegar por el sitio no borra
el origen. Truncar cada valor (200 caracteres sobran) y envolver el acceso a
`sessionStorage` en `try/catch`: en modo privado lanza excepción y no puede tumbar la página.

Deja escrito el límite: quien cierra la pestaña y vuelve por búsqueda orgánica se atribuye a
orgánico. Para ventanas más largas hace falta una cookie propia.

## El componente puente

Un solo componente de cliente montado en el layout:

**Estado del `dataLayer`.** Un push **sin `event`** con el idioma y la atribución. Queda como
estado que cualquier tag posterior lee con una variable de capa de datos. El tipo de página
conviene empujarlo antes, en el propio HTML, para que esté disponible desde la primera vista.

**Vistas de navegación interna.** La primera carga la cuenta la etiqueta de GA4; estas son las
siguientes. Dos trampas:

- Hay que **saltarse el primer render** o se duplica la vista inicial.
- El framework escribe el `<title>` en un commit *posterior* al efecto: si lo lees ahí, GA4
  recibe el título de la página anterior o vacío. Espera a que cambie —reintentando cada
  50 ms, con tope de ~600 ms para que dos páginas con el mismo título no pierdan la vista— y
  guarda el último título en un ref para distinguir "aún no cambió" de "ya cambió".

**Clics en CTA.** Un solo oyente delegado en `document` con `capture: true`, que mira el
`href` del `<a>` más cercano: `wa.me`, `tel:`, `mailto:`. Mucho mejor que un `onClick` por
botón, porque los CTA de contacto están repartidos por cabecera, pie, barra móvil y contenido.
Para saber cuál trabaja, un `data-cta` en los contenedores y, si no lo hay, deducirlo de
`header` / `footer` / `content`.

## El formulario

**Campos ocultos con la atribución.** Se rellenan en un efecto de cliente escribiendo
directamente en los inputs, no con estado de React: en SSR no existe la URL de entrada, y así
no hay re-render ni diferencias entre el HTML del servidor y el del navegador.

**`lead_form_start`** en el primer foco, con un ref que impida repetirlo.

**`generate_lead` solo cuando el servidor confirma que se guardó**, nunca al pulsar el botón.
Con un ref que evite duplicarlo si hay re-render. El evento lleva:

- **`lead_id`**: el id de la fila. Es la clave de deduplicación en las dos plataformas —
  `transaction_id` en Ads, `eventID` en Meta— y lo que permite cruzar la conversión con el
  caso real más adelante. Genera el id en el servidor **antes** del insert y devuélvelo: así
  no hace falta un `select` de vuelta, que además suele estar bloqueado por RLS.
- **`user_data`** con el correo y el teléfono normalizado, capturados en el submit. Es lo que
  alimenta las conversiones mejoradas; las etiquetas los cifran antes de enviarlos. Documenta
  que van sin hash en el `dataLayer` de esa página y cómo quitarlos si el cliente prefiere
  (se pierde un 10-30 % de coincidencia en Ads, nada más).
- La atribución completa.

## Base de datos

Columnas sueltas para lo que se filtra a diario —`gclid`, `utm_source`, `utm_medium`,
`utm_campaign`, `landing_page`, `referrer`— y un `jsonb` para el resto, para no añadir una
columna cada vez que aparezca un parámetro nuevo. Un índice parcial sobre los que traen
`gclid`, ordenados por fecha, que es justo la consulta de las conversiones offline.

**El insert tiene que sobrevivir a que la migración no esté aplicada.** Si faltan las columnas,
reintenta sin ellas y deja el aviso en los logs: un lead vale demasiado como para perderlo por
un despliegue a medias.

## Antes de dar la capa por buena

Ejecuta `scripts/verificar-datalayer.mjs` contra el sitio ya desplegado y comprueba que
aparecen todos los eventos, que `generate_lead` trae `lead_id` y `user_data`, que el teléfono
sale en E.164, y que la fila llegó a la base de datos con el `gclid` de prueba dentro.
