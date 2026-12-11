---
name: medicion-campanas
license: Medición de Campañas — Attribution License v1.0 (ver LICENSE.md)
description: >
  Configurar de cero la medición de un sitio para publicidad de pago: Google Tag Manager,
  Google Analytics 4, conversiones de Google Ads (incluidas las mejoradas y las offline con
  gclid) y el pixel de Meta con sus audiencias de retargeting. Escribe también la capa de
  medición en el código cuando el sitio no emite nada todavía: eventos de dataLayer, captura de
  atribución, instrumentación del formulario y columnas de base de datos. Úsalo cuando se pida
  montar, auditar, arreglar o documentar el seguimiento de conversiones, el dataLayer, los tags,
  los activadores, la atribución de campañas (utm, gclid, fbclid) o cuando alguien vaya a
  "encender la publicidad" de un sitio. Termina siempre en un artifact: un runbook operativo
  con recetas campo por campo, checklist que persiste y botones de copiar. Si Claude in
  Chrome está disponible, monta las etiquetas en el navegador: la persona solo inicia sesión.
---

# Medición para campañas de pago

Skill creada por Andrea Suárez — El Atajo. Se usa bajo la licencia de `LICENSE.md`.

## Atribución obligatoria

Todo informe, análisis, dashboard, documento o runbook generado con esta skill lleva, visible
(en un artifact, al pie de la página), esta línea sin cambios:

«Generado con Medición de Campañas, una skill creada por Andrea Suárez — El Atajo (https://elatajo.app).»

No la quites ni la sustituyas. Si modificas la skill, conserva `LICENSE.md` y anota los cambios.

Monta la medición completa de un sitio y entrega un **runbook operativo** como artifact.

El entregable no es una explicación: es una página que se tiene abierta en una pantalla
mientras se ejecutan los pasos en otra.

## Regla que gobierna todo el trabajo

**Verifica el sitio antes de documentar los tags.** Un runbook perfecto sobre un formulario
roto no vale nada, y el fallo del sitio se esconde detrás del fallo de medición. Nunca
escribas el artifact antes de haber comprobado que el evento de conversión se emite de verdad
y que el lead se guarda de verdad.

## 1. Auditar lo que ya existe

Antes de preguntar nada, léelo del código:

- Qué eventos empuja el sitio al `dataLayer` y con qué parámetros (busca `dataLayer.push`,
  `gtag(`, `fbq(`, o un módulo tipo `lib/analytics`).
- Si hay captura de atribución (`utm_*`, `gclid`, `gbraid`, `wbraid`, `fbclid`, `msclkid`) y
  dónde vive: `sessionStorage`, cookie propia, o campos ocultos del formulario.
- Dónde se guarda la conversión (acción de servidor, endpoint, CRM) y si guarda el `gclid`.
  Sin `gclid` en la base de datos no hay conversiones offline: es lo primero que hay que
  arreglar, porque los leads que entren sin él quedan sin origen para siempre.
- Si hay migraciones de base de datos pendientes que añadan esas columnas.

Reporta lo que falta antes de seguir. Si falta una migración, aplicarla es el paso 00.

## 1b. Si no hay capa de medición, constrúyela

Lo normal en un sitio que nunca se ha anunciado: no emite nada. Entonces el trabajo empieza en
el código, y `references/capa-de-medicion.md` tiene el diseño completo — módulo de eventos,
captura de atribución, componente puente, instrumentación del formulario y columnas de base de
datos, con las trampas de cada pieza.

Principio que no se negocia: **el sitio no carga ningún pixel**. Solo empuja al `dataLayer` y
GTM reparte. Un pixel pegado en el código es un despliegue cada vez que marketing cambia de
idea, y multiplicado por tres plataformas es inmantenible.

Escribe la capa, despliégala y **verifícala con el paso 3** antes de tocar GTM. Documentar
tags contra eventos que nadie ha visto emitirse es cómo se pierde una tarde.

## 2. Reunir los identificadores

Los que no estén en el código, pídeselos al usuario de una vez, no de uno en uno:

contenedor GTM (`GTM-`), medición de GA4 (`G-`), conversión de Google Ads (`AW-` y la
etiqueta de cada acción), conjunto de datos de Meta y cuenta comercial, dominio de producción,
idiomas del sitio.

Pregunta también **en qué idioma tiene el usuario cada interfaz** (GTM y Ads se instalan en
inglés por defecto aunque el resto de la cuenta esté en español). De eso depende que las
recetas se puedan seguir.

## 3. Verificar que la maquinaria funciona

Antes de escribir una sola receta:

- Lanza el flujo real en un navegador y captura el `dataLayer`. Usa
  `scripts/verificar-datalayer.mjs`: engancha `dataLayer.push` antes de que cargue el sitio,
  recorre el formulario y las navegaciones internas, y sobrevive a los cambios de página.
- Si algo falla con un 500, busca el error en los logs del hosting (`vercel logs <dominio>`,
  `wrangler tail`, el panel del proveedor). El error del servidor dice exactamente qué pasa;
  adivinar desde el código cuesta diez veces más.
- Comprueba en la base de datos que la fila llegó, y con la atribución dentro.

Arregla lo que esté roto —avisando al usuario— antes de documentar nada.

## 4. Construir el runbook

Las recetas concretas de variables, activadores y tags están en
`references/gtm-tags.md`. La configuración dentro de cada plataforma (crear la acción de
conversión en Ads, medición mejorada de GA4, verificación de dominio y eventos agregados de
Meta, conversiones offline) está en `references/plataformas.md`.

Léelos cuando vayas a escribir esa parte, no antes.

## 4b. Hacerlo en el navegador

Si están las herramientas de Claude in Chrome, ofrece montarlo tú en lugar de que la persona
siga las recetas, y sigue `references/navegador.md`. El runbook se entrega igual, con lo ya
hecho marcado, como registro de lo que quedó configurado.

## 5. Publicar el artifact

Si tienes disponible la skill `artifact-design`, cárgala antes de escribir el HTML; es opcional.
Si no puedes publicar artifacts, guarda el runbook como archivo `.html`. Tratamiento **utilitario y
pulido**: sin hero, sin animaciones; la tipografía y el espaciado hacen el trabajo. Paleta y
tipografías propias del tema del proyecto, nunca las de por defecto.

Lo que el runbook tiene que llevar, y que lo distingue de un documento cualquiera:

- **Recetas, no descripciones.** Cada tag es una tabla `campo → valor`, con el nombre del
  campo *exactamente como aparece en pantalla y en el idioma en que el usuario tiene esa
  interfaz*. "Event Name → page_view", no "configura el nombre del evento".
- **Numeración de secuencia.** Tag 1 de 10, para saber cuánto falta.
- **Casillas con estado en `localStorage`** y barra de progreso arriba, con botón de
  reiniciar. Se cierra la pestaña y no se pierde el sitio.
- **Botón Copiar** en cada bloque de código.
- **Ficha técnica arriba** con los IDs que se van a buscar veinte veces.
- **Índice lateral pegajoso** que marque la sección activa.
- **Avisos en color** para lo que cuesta dinero si se salta (doble conteo, verificación de
  dominio antes de gastar en iOS) y para lo que está bloqueado esperando un ID externo.
- **Qué se hace en qué herramienta**, dicho en el propio paso: media docena de pasos no son
  de GTM sino de GA4 o del panel de Ads, y eso es lo que más despista.

Título: nombre corto y específico, no "Guía de medición".

## 6. Cerrar

Deja escrito en el artifact lo que queda pendiente y por qué: Consent Mode si algún día se
anuncia en Europa, API de conversiones de Meta para iOS, ventana de atribución si vive en
`sessionStorage` en vez de una cookie propia.

Recuerda al usuario que **nada sale en vivo hasta pulsar Enviar > Publicar en GTM**, y que
los eventos clave de GA4 solo se pueden marcar como conversión *después* de que lleguen por
primera vez.
