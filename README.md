# Medición de Campañas

Skill para Claude Code que monta la medición de un sitio para publicidad de pago: Google Tag Manager, Google Analytics 4, conversiones de Google Ads y el pixel de Meta.

Creada por **Andrea Suárez — El Atajo** ([elatajo.app](https://elatajo.app)).

> **Atribución obligatoria.** Puedes usarla gratis, también en trabajos comerciales, si mantienes este reconocimiento visible:
>
> «Generado con Medición de Campañas, una skill creada por Andrea Suárez — El Atajo (https://elatajo.app).»

## Qué hace

- Revisa tu sitio y te dice qué falta. Si no hay capa de medición, escribe el código.
- Prepara variables, activadores y etiquetas de Tag Manager.
- Con Claude in Chrome puede montarlo en el navegador: tú inicias sesión con Google y Facebook, y das el sí antes de crear, aceptar o publicar.
- Entrega una guía paso a paso con casillas y botones para copiar.

## Así se ve la guía que entrega

Ejemplo con datos ficticios.

![Guía de ejemplo: ficha técnica, progreso y primeras recetas](ejemplo/guia-1.png)
![Guía de ejemplo: etiquetas con botón de copiar y atribución](ejemplo/guia-2.png)

## Instalar

**Descarga directa:** baja el ZIP de la [última versión](https://github.com/asuaruiz/medicion-campanas/releases/latest) y descomprímelo en `~/.claude/skills/`.

**Con git:**

```bash
git clone https://github.com/asuaruiz/medicion-campanas.git ~/.claude/skills/medicion-campanas
```

Abre Claude Code en la carpeta de tu proyecto.

## Usar

Escribe en Claude Code:

```
/medicion-campanas
```

O pídelo con tus palabras:

```
Usa la skill medicion-campanas y monta la medición de mi sitio.
```

Para el modo navegador necesitas la extensión [Claude in Chrome](https://claude.com/chrome) y activarla con `/chrome`.

Revisa en la vista previa de Tag Manager antes de publicar.

## Dependencias

- **Obligatorio:** Claude Code.
- **Opcional:** Claude in Chrome, para el modo navegador.
- **Opcional:** la skill `artifact-design`, para el diseño de la guía.
- **Opcional:** Node, Playwright y Google Chrome, para `scripts/verificar-datalayer.mjs`.

## Licencia

**Medición de Campañas — Attribution License v1.0** · [LICENSE.md](LICENSE.md)

Copyright © 2026 Andrea Suárez — El Atajo.

Se concede gratuitamente el permiso para utilizar, copiar, modificar y distribuir esta skill, tanto para fines personales como profesionales y comerciales, sujeto a las siguientes condiciones:

### 1. Atribución obligatoria

Toda utilización de la skill deberá incluir un reconocimiento visible a su autora original.

Los informes, análisis, dashboards, documentos y demás resultados generados mediante esta skill deberán incluir la siguiente atribución:

«Generado con Medición de Campañas, una skill creada por Andrea Suárez — El Atajo (https://elatajo.app).»

### 2. Conservación de la autoría

No se permite eliminar, ocultar o sustituir los créditos de autoría originales.

### 3. Modificaciones y redistribución

Se permite modificar y redistribuir la skill siempre que se conserve esta licencia, la atribución original y se identifiquen las modificaciones realizadas.

### 4. Propiedad intelectual

Los derechos sobre la skill original permanecen en poder de su autora. Ningún usuario podrá atribuirse la autoría del trabajo original.

### 5. Exclusión de garantías

La skill se proporciona sin garantías de ningún tipo. La autora no será responsable de daños, pérdidas o decisiones derivadas de su utilización.

Los derechos no concedidos expresamente mediante esta licencia quedan reservados.
