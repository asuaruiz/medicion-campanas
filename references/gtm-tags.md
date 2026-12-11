<!-- Medición de Campañas © 2026 Andrea Suárez — El Atajo. Ver LICENSE.md. -->
# Recetas de GTM

Los nombres de campo van en inglés porque es como se instala GTM por defecto. Si el usuario
lo tiene en español, tradúcelos en el artifact: Tag Configuration = Configuración de la
etiqueta, Triggering = Activación, Custom Event = Evento personalizado.

## La pantalla de un tag nuevo

Conviene explicarla una vez al principio del artifact, porque desorienta:

1. Arriba a la izquierda, donde dice `Untitled Tag`: el **nombre**.
2. Caja `Tag Configuration`: click dentro y se elige el **tipo**; después aparecen sus campos.
3. Caja `Triggering`: click dentro y se elige el **activador**.
4. `Save`, arriba a la derecha.

Y el truco que ahorra errores: para meter una variable en un campo se escribe `{{` y GTM
despliega la lista. Escribir el nombre a mano sin llaves es el fallo más común.

## Variables

Una **Data Layer Variable** por cada nombre que se use en un tag; el nombre de la variable es
idéntico al de la capa de datos. Las típicas:

`site_locale`, `page_type`, `cta_location`, `form_source`, `lead_id`, `page_path`,
`page_title`, `page_location`, `utm_source`, `utm_campaign`, `gclid`, `user_data`

Cualquier variable que devuelva un **objeto** (como `user_data`) necesita
`Data Layer Version 2`, o llega incompleta.

Para bajar dentro de un objeto, GTM entiende el punto: una Data Layer Variable llamada
`user_data.email` devuelve esa clave. Hace falta para las conversiones mejoradas.

## Activadores

Todos de tipo **Custom Event**, con el nombre del evento que emite el sitio:

| Nombre | Evento |
| --- | --- |
| Vista SPA | `page_view_spa` |
| Lead enviado | `generate_lead` |
| Lead iniciado | `lead_form_start` |
| Contacto directo | `whatsapp_click\|phone_click\|email_click` — marcar *use regex matching* |
| Clic WhatsApp | `whatsapp_click` (opcional: solo si se quiere una conversión aparte) |

## Tags de GA4

Tipo **Google Analytics: GA4 Event**, con el `Measurement ID` del tag de Google del contenedor.

| Nombre | Event Name | Event Parameters | Trigger |
| --- | --- | --- | --- |
| GA4 — Vista SPA | `page_view` | page_location, page_title, page_path, page_type | Vista SPA |
| GA4 — Lead | `generate_lead` | form_source, site_locale, lead_id | Lead enviado |
| GA4 — Contacto | `{{Event}}` | cta_location, page_type | Contacto directo |

`{{Event}}` como nombre hace que los tres clics entren con su propio nombre desde un solo tag.

## Tags de Google Ads

**Etiqueta de Google**: tipo `Google Tag`, `Tag ID` = `AW-XXXXXXXXX`, trigger
`Initialization - All Pages`. Alimenta remarketing y es la que guarda el `gclid` en cookie.
Con ella instalada **no hace falta el tag Conversion Linker**: ese era para sitios sin
etiqueta de Google.

**Conversión**: tipo `Google Ads Conversion Tracking`.

| Campo | Valor |
| --- | --- |
| Conversion ID | los dígitos del `AW-`, sin prefijo |
| Conversion Label | la etiqueta de *esa* acción (distinta por cada acción de conversión) |
| Conversion Value | vacío si el valor real llega luego por conversiones offline |
| Transaction ID | `{{lead_id}}` — es lo que impide contar dos veces el mismo lead |
| Triggering | Lead enviado |

Una acción secundaria para WhatsApp y teléfono usa el mismo Conversion ID con **otra**
Conversion Label y el trigger *Contacto directo*.

## Conversiones mejoradas: el paso que la documentación se salta

El campo `Include user-provided data from your website` **no acepta una Data Layer Variable
normal**. Solo admite variables de tipo *User-Provided Data*. Hay que armarla:

1. Data Layer Variable `user_data.email`.
2. Data Layer Variable `user_data.phone_number`.
3. Variable de tipo **User-Provided Data** > `Manual configuration`:
   Email = `{{user_data.email}}`, Phone = `{{user_data.phone_number}}`.
4. En el tag de conversión, marcar la casilla y elegir esa variable.
5. En Ads, activar las conversiones mejoradas a nivel de cuenta (ver `plataformas.md`).

El teléfono tiene que ir en formato internacional (`+1XXXXXXXXXX`). Si el sitio no lo
normaliza, normalízalo en el sitio, no en GTM.

## Tags de Meta

Los cuatro son **Custom HTML**. El de Base tiene que crearse primero: define `fbq` y sin él
los otros tres fallan solos.

| Nombre | Trigger | Nota |
| --- | --- | --- |
| Meta — Base | Initialization - All Pages | marcar `Support document.write` |
| Meta — PageView SPA | Vista SPA | sin esto las audiencias por sección se quedan cortas |
| Meta — Lead | Lead enviado | `eventID` con el id del lead, para deduplicar si algún día se añade la API de conversiones |
| Meta — Contact | Contacto directo | |

```html
<!-- Base -->
<script>
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', 'ID_DEL_CONJUNTO_DE_DATOS');
fbq('track', 'PageView', {content_category: '{{page_type}}', content_name: '{{site_locale}}'});
</script>

<!-- PageView SPA -->
<script>fbq('track','PageView',{content_category:'{{page_type}}'});</script>

<!-- Lead -->
<script>fbq('track','Lead',{content_category:'{{page_type}}'},{eventID:'{{lead_id}}'});</script>

<!-- Contact -->
<script>fbq('track','Contact',{content_name:'{{cta_location}}'});</script>
```

## Antes de publicar

Preview contra el dominio real, entrar con `?utm_source=test&gclid=TEST123`, recorrer el flujo
entero, y confirmar en la base de datos que la fila trae `gclid = TEST123`. Extensiones Tag
Assistant y Meta Pixel Helper para ver que los tags disparan.

**Nada sale en vivo hasta Submit > Publish.**
