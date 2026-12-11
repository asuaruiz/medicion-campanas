<!-- Medición de Campañas © 2026 Andrea Suárez — El Atajo. Ver LICENSE.md. -->
# Configuración dentro de cada plataforma

Lo que no se hace en GTM. Es donde más se atasca la gente, porque el runbook habla de tags y
de pronto el paso está en otra web.

## Google Analytics 4

**Medición mejorada — la doble cuenta.** GA4 > Administrar > Flujo de datos > Medición
mejorada. El interruptor de *Vistas de página* no se puede apagar (ni hay que apagarlo). Hay
que pulsar **Mostrar configuración avanzada** debajo de ese bloque y desmarcar la casilla
**«La página cambia en función de los eventos del historial de navegación»**. Si se deja
activa junto con un tag propio de vista SPA, cada navegación interna se cuenta dos veces.

*Cargas de página* se queda marcada: esa es la vista normal al entrar.

**Eventos clave.** GA4 > Administrar > Eventos. Solo se pueden marcar como conversión los
eventos que **ya llegaron alguna vez**. Es un paso de después de la prueba en vivo, no de
antes; ponerlo al final del runbook evita una búsqueda inútil.

**Interacciones con formularios** de la medición mejorada emite `form_start` y `form_submit`:
no chocan con eventos propios que se llamen distinto. No hay que apagarla.

## Google Ads

### Crear la acción de conversión

Objetivos > Conversiones > Nueva acción > **Sitio web**.

- Fuentes de datos: solo **Conversiones en un sitio web**. *Conversiones de llamadas
  telefónicas* es el sistema de números de reenvío de Google, que necesita extensiones de
  llamada y un script que sustituye el teléfono en la página; si los clics en `tel:` ya se
  miden como conversión web, activarla duplica el trabajo y las cifras. *Conversiones sin
  conexión* se añade más adelante, cuando haya casos cerrados que subir.
- **Manualmente con código**, no "automáticamente sin código": la detección automática mira
  clics y URLs, y un formulario que se envía sin cambiar de URL no le da nada que detectar.
  Además no permite pasar el `transaction_id`.

Configuración de la acción:

| Campo | Valor | Por qué |
| --- | --- | --- |
| Categoría | Envío de formulario de clientes potenciales | |
| Valor | mismo valor para cada conversión, 1 USD | con valor constante el algoritmo se comporta igual que sin valor; "valores diferentes" espera un valor por evento que el tag no manda |
| Recuento | **Una** | dos envíos de la misma persona siguen siendo un caso |
| Ventana de clic | **90 días** | ciclos largos, y coincide con el límite de las conversiones offline |
| Atribución | basada en datos | |

El aviso de que la etiqueta "todavía no se instaló" es normal hasta que se publique GTM.

### Conversiones mejoradas

Se activan **a nivel de cuenta**, no dentro de cada acción: Objetivos > Conversiones >
Configuración. Aceptar las condiciones y elegir el método **Google Tag Manager**. La pantalla
de la acción solo enlaza ahí. La parte de GTM está en `gtm-tags.md`.

### Conversiones offline con gclid

Para cuando el negocio cierra semanas después de la conversión web. Requiere que el `gclid`
se haya guardado con el lead.

```sql
select gclid,
       to_char(created_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI:SS+0000') as conversion_time,
       name, phone
from leads
where gclid is not null
  and created_at > now() - interval '90 days'
order by created_at desc;
```

Ads > Conversiones > Cargas > plantilla *Conversiones offline con GCLID*. Límite: **90 días
desde el clic**. Al subir el valor real, el algoritmo aprende a buscar casos que se cierran,
no formularios sueltos.

### Remarketing

No necesita tag propio: basta la etiqueta de Google. Las listas se hacen en Ads > Audiencias
con `page_type` (visitó tal sección, leyó el blog) y con "empezó el formulario y no lo
terminó".

## Meta

**Verificación del dominio**, en Business Settings, con un registro TXT en el DNS. Y después,
en Events Manager > Configuración de eventos agregados, priorizar los ocho eventos con la
conversión principal en primer lugar. **Sin esto, buena parte del tráfico de iPhone no se
atribuye ni se puede excluir del retargeting.** Va antes de gastar el primer euro en iOS.

**Audiencias de retargeting** (Events Manager > Públicos), por orden de rentabilidad:

- Empezaron el formulario y no lo terminaron: la más rentable, para recordar el WhatsApp.
- `content_category` de la sección comercial, últimos 14 días: intención alta, poco volumen.
- Visitantes de 30 días sin conversión: el público grande.
- Lectores del blog: frío, para vídeo y notoriedad.

## Pendientes que conviene dejar escritos

- **Consent Mode v2 y banner de cookies**: si el tráfico es solo de EE. UU. hoy no bloquea
  nada, pero es obligatorio para anunciarse en Europa.
- **API de conversiones de Meta** (server-side): mejora la atribución en iOS. Si los eventos
  ya llevan un `eventID` estable, la mitad del trabajo está hecha.
- **Ventana de atribución**: si la atribución vive en `sessionStorage`, quien cierra la
  pestaña y vuelve por búsqueda orgánica se atribuye a orgánico. Para ventanas más largas hace
  falta una cookie propia.
