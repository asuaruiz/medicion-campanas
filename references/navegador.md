<!-- Medición de Campañas © 2026 Andrea Suárez — El Atajo. Ver LICENSE.md. -->
# Montarlo en el navegador con Claude in Chrome

Claude hace los clics en Tag Manager, Analytics, Ads y Meta. La persona solo inicia sesión
con dos cuentas: su Gmail (Google) y su Facebook (Meta).

## Antes de empezar

1. Comprueba que existen las herramientas `mcp__claude-in-chrome__*`. Si no están, dilo y
   explica cómo activarlas (extensión Claude in Chrome y `/chrome` en Claude Code). Mientras
   tanto, el runbook sirve para hacerlo a mano.
2. Abre una pestaña nueva en `https://tagmanager.google.com` y pide a la persona:
   «Inicia sesión con el Gmail de tu negocio y avísame».
   Si anuncia en Facebook o Instagram, abre otra en `https://business.facebook.com` y pide:
   «Inicia sesión con tu Facebook y avísame».
3. Nunca escribas correos, contraseñas ni códigos de verificación, ni resuelvas CAPTCHA.
   Si aparece una de esas pantallas, para y pásasela a la persona.
4. Confirma en pantalla qué cuenta quedó abierta antes de tocar nada.
   Hazlo en **cada herramienta**: es normal tener varias cuentas de Google, y que Tag Manager y
   Analytics estén en cuentas distintas; Meta suele abrir el último negocio usado. Pregunta cuál
   es, o cámbiala desde el menú de cuenta si ya hay sesión iniciada.
5. Si el navegador no permite entrar a un sitio, pide a la persona que dé permiso a la
   extensión para ese dominio. No busques otro camino.

## Qué se pregunta siempre antes de hacerlo

Agrupa en un solo mensaje lo que se vaya a necesitar, y espera un sí:

- crear una cuenta, contenedor, propiedad, flujo de datos, acción de conversión o pixel;
- aceptar términos de servicio (di cuáles);
- publicar en GTM;
- cualquier cambio en una cuenta que ya está en uso.

Nunca añadas formas de pago, actives campañas, cambies presupuestos ni des accesos a otros.
No borres nada que ya exista: si hay etiquetas previas, repórtalas.

## Orden

1. **Analytics:** busca la propiedad del dominio o créala, con su flujo web. Anota el `G-`.
2. **Tag Manager:** busca el contenedor o créalo. Anota el `GTM-` y ponlo en el código.
3. **Google Ads** (solo si tiene cuenta): crea la acción de conversión. Anota `AW-` y etiqueta.
4. **Meta** (solo si anuncia en Facebook o Instagram): en Business Suite confirma el negocio
   correcto; en el Administrador de eventos busca el conjunto de datos del dominio o créalo
   (pixel web). Anota el ID. El pixel se instala desde GTM, nunca pegado en el código.
   Verifica el dominio y revisa en «Probar eventos» que lleguen `PageView` y `Lead`.
   Las audiencias de retargeting, solo si la persona las pide.
5. **GTM, variables, activadores y etiquetas:** genera un JSON de contenedor según
   `gtm-tags.md` e impórtalo (Administrar > Importar contenedor) en un **espacio de trabajo
   nuevo**, con la opción **Combinar**, nunca Sobrescribir. Si la importación falla, créalos
   uno a uno. Antes, mira si el código ya carga un pixel por su cuenta (se contaría doble).
6. **Vista previa:** envía el formulario de prueba y comprueba que cada etiqueta se dispara.
   La vista previa abre ventanas nuevas. Si no aparecen en tu grupo de pestañas, captura la URL
   envolviendo `window.open` antes de pulsar Preview. No dispares compras o registros falsos en
   un sitio en producción: cuentan en Analytics. Dilo como pendiente de probar.
7. **Publicar:** enseña el resumen de cambios, pide el sí y publica.
8. En Analytics marca el evento clave cuando ya haya llegado al menos una vez.

## Cómo moverse sin romper nada

- Lee la pantalla (`read_page`, `find`) antes de cada clic: las interfaces cambian y el
  idioma varía.
- Después de cada paso comprueba que se guardó.
- Si algo falla dos o tres veces, para, di dónde quedó y da la receta manual de ese paso.
