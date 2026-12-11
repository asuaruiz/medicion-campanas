// Medición de Campañas © 2026 Andrea Suárez — El Atajo. Ver LICENSE.md.
/**
 * Captura el dataLayer de un flujo real en un navegador de verdad.
 *
 *   node verificar-datalayer.mjs https://ejemplo.com/es/contacto
 *
 * Engancha `dataLayer.push` ANTES de que cargue nada del sitio y manda cada evento a Node,
 * así los eventos sobreviven a los cambios de página: si se guardan en `window` se pierden
 * en la siguiente navegación y parece que el sitio no emite nada.
 *
 * Playwright no suele estar en el proyecto. Si `import 'playwright'` falla:
 *   find ~/.npm/_npx -maxdepth 3 -type d -name playwright
 * y se importa por ruta absoluta. Si los navegadores descargados no coinciden con la versión
 * de la librería, `chromium.launch({ channel: 'chrome' })` usa el Chrome instalado y evita
 * la descarga.
 */
import { chromium } from 'playwright';

const url = process.argv[2];
if (!url) {
  console.error('Uso: node verificar-datalayer.mjs <url> [--enviar-formulario]');
  process.exit(1);
}
const enviar = process.argv.includes('--enviar-formulario');

const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext();

const events = [];
await ctx.exposeFunction('__record', (json) => events.push(JSON.parse(json)));
await ctx.addInitScript(() => {
  window.dataLayer = window.dataLayer || [];
  const orig = window.dataLayer.push.bind(window.dataLayer);
  window.dataLayer.push = (...args) => {
    for (const a of args) { try { window.__record(JSON.stringify(a)); } catch {} }
    return orig(...args);
  };
});

// Que un clic de prueba no abra WhatsApp de verdad.
await ctx.route('**://wa.me/**', (r) => r.fulfill({ status: 200, body: 'ok' }));

const page = await ctx.newPage();
const problems = [];
page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
page.on('response', (r) => {
  if (r.status() >= 500) problems.push(`${r.status()} ${r.request().method()} ${r.url()}`);
});

// Parámetros de campaña de prueba: sin ellos no se comprueba la atribución.
const test = new URL(url);
if (!test.searchParams.has('gclid')) {
  test.searchParams.set('utm_source', 'test');
  test.searchParams.set('utm_medium', 'cpc');
  test.searchParams.set('utm_campaign', 'prueba');
  test.searchParams.set('gclid', 'TEST123');
}
await page.goto(test.toString(), { waitUntil: 'networkidle' });
console.log('Cargada:', page.url());

if (enviar) {
  // Ajustar los selectores al formulario del proyecto.
  await page.fill('input[name="name"]', 'Prueba de medicion');
  await page.fill('input[name="phone"]', '(645) 243-4490');
  const email = page.locator('input[name="email"]');
  if (await email.count()) await email.fill('prueba@example.com');
  const consent = page.locator('input[type="checkbox"][name*="consent"]');
  if (await consent.count()) await consent.first().check();
  await page.click('button[type="submit"]');
  await page.waitForTimeout(6000);
  console.log('Formulario enviado');
}

// Navegación interna: si aquí no sale nada, no hay evento de vista SPA.
const internal = page.locator('header a[href^="/"]:not([href="#"])').nth(1);
if (await internal.count()) {
  await internal.click().catch(() => {});
  await page.waitForTimeout(1500);
  console.log('Navegación interna:', page.url());
}

// Un CTA de contacto.
const cta = page.locator('a[href*="wa.me"], a[href^="tel:"], a[href^="mailto:"]').first();
if (await cta.count()) { await cta.click().catch(() => {}); await page.waitForTimeout(1000); }

console.log('\n--- dataLayer ---');
for (const e of events) console.log(JSON.stringify(e));
console.log('\n--- errores ---');
console.log(problems.length ? problems.join('\n') : 'ninguno');

await browser.close();
