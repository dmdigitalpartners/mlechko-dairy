/**
 * Fast static SEO regression check. No dependencies, no server, no browser.
 *
 *   node scripts/seo/check.mjs                 # check the working tree
 *   node scripts/seo/check.mjs --live          # also check production responses
 *   node scripts/seo/check.mjs --root <dir>    # check another copy of the site
 *
 * The browser-based companion is ../../seo-check.mjs (rendered DOM, console errors).
 * Facts in SITE are the single source of truth for name/address/phone/hours.
 * If the shop changes one of them, change it here first and let the check find
 * every place that still shows the old value.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const rootArg = args.indexOf('--root');
const ROOT = rootArg >= 0
  ? resolve(args[rootArg + 1])
  : resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const SITE = {
  origin: 'https://www.mlechko-magazin.com',
  stagingHost: 'mlechko-dairy.vercel.app',
  phone: '+359878232365',
  phoneDisplay: '0878 232 365',
  street: 'бул. Пещерско шосе 26',
  postalCode: '4002',
  locality: 'Пловдив',
  // Pin of the Google Business Profile listing, read 2026-12-11.
  geo: { latitude: 42.1405633, longitude: 24.7306409 },
  hours: [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:30', closes: '20:00' },
    { days: ['Saturday'], opens: '08:30', closes: '14:30' },
  ],
};

let failures = 0;
let passes = 0;
const fail = (where, msg) => { failures++; console.log(`  FAIL  ${where}: ${msg}`); };
const check = (ok, where, msg) => (ok ? passes++ : fail(where, msg));

const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const stripComments = (h) => h.replace(/<!--[\s\S]*?-->/g, '');
const markupOnly = (h) => stripComments(h).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1] ?? null;
const meta = (html, name) => {
  const tag = (html.match(/<meta\b[^>]*>/gi) ?? [])
    .find((t) => (attr(t, 'name') ?? attr(t, 'property'))?.toLowerCase() === name);
  return tag ? attr(tag, 'content') : null;
};

// ---- deploy exclusions -------------------------------------------------------
const ignore = existsSync(join(ROOT, '.vercelignore'))
  ? read('.vercelignore').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
  : [];
const isExcluded = (path) => ignore.some((raw) => {
  const rule = raw.replace(/^\//, '').replace(/\/$/, '');
  if (rule.includes('*')) {
    const re = new RegExp('^' + rule.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '(/|$)');
    return re.test(path);
  }
  return path === rule || path.startsWith(`${rule}/`);
});

// ---- pages -------------------------------------------------------------------
const htmlFiles = readdirSync(ROOT).filter((f) => f.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(f));
const indexable = htmlFiles.filter((f) => f !== '404.html');
const urlFor = (f) => `${SITE.origin}/${f === 'index.html' ? '' : f}`;
const titles = new Map();
const descriptions = new Map();

for (const file of htmlFiles) {
  const raw = read(file);
  const html = stripComments(raw);
  const body = markupOnly(raw);
  const robots = `${meta(html, 'robots') ?? ''} ${meta(html, 'googlebot') ?? ''}`;

  check(/<html[^>]*\slang="bg"/i.test(html), file, 'missing lang="bg"');
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1].trim();
  check(!!title, file, 'missing <title>');
  const h1 = body.match(/<h1\b/gi)?.length ?? 0;
  check(h1 === 1, file, `expected exactly one <h1>, found ${h1}`);

  if (file === '404.html') {
    check(/noindex/i.test(robots), file, '404 page must stay noindex');
  } else {
    check(!/noindex/i.test(robots), file, 'accidental noindex on an indexable page');
    const desc = meta(html, 'description');
    check(!!desc, file, 'missing meta description');
    const canonical = html.match(/<link\s+rel="canonical"[^>]*>/i)?.[0];
    check(!!canonical && attr(canonical, 'href') === urlFor(file), file, `canonical must be ${urlFor(file)}`);
    if (title) { check(!titles.has(title), file, `duplicate <title> with ${titles.get(title)}`); titles.set(title, file); }
    if (desc) { check(!descriptions.has(desc), file, `duplicate description with ${descriptions.get(desc)}`); descriptions.set(desc, file); }
  }

  for (const img of body.match(/<img\b[^>]*>/gi) ?? []) {
    check(/\salt="/.test(img), file, `<img> without alt: ${attr(img, 'src')}`);
  }

  // Every local file a page references must exist AND be deployed.
  const refs = new Set();
  for (const m of html.matchAll(/\s(?:src|href|poster)="([^"]+)"/g)) refs.add(m[1]);
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) m[1].split(',').forEach((s) => refs.add(s.trim().split(/\s+/)[0]));
  const css = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>|\sstyle="([^"]*)"/gi)]
    .map((m) => m[1] ?? m[2]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of css.matchAll(/url\(\s*['"]?([^'")]+?)['"]?\s*\)/g)) refs.add(m[1]);
  for (const m of html.matchAll(new RegExp(`${SITE.origin}/([^"'\\s<>#?]+)`, 'g'))) refs.add('/' + m[1]);
  for (const ref of refs) {
    if (/^(https?:|tel:|mailto:|viber:|data:|#)/.test(ref) || ref.includes('${')) continue;
    const path = decodeURIComponent(ref.split(/[?#]/)[0]).replace(/^\//, '');
    if (!path) continue;
    check(existsSync(join(ROOT, path)), file, `broken reference: ${ref}`);
    check(!isExcluded(path), file, `references a file that .vercelignore keeps out of production: ${path}`);
  }

  // In-page anchors.
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of body.matchAll(/\shref="#([^"]+)"/g)) check(ids.has(m[1]), file, `anchor #${m[1]} has no target`);

  for (const m of html.matchAll(/href="tel:([^"]+)"/g)) check(m[1] === SITE.phone, file, `tel: link is ${m[1]}, expected ${SITE.phone}`);
  const allowedHours = SITE.hours.map((h) => `${h.opens}-${h.closes}`);
  for (const m of text(body).matchAll(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/g)) {
    check(allowedHours.includes(`${m[1]}-${m[2]}`), file, `visible hours "${m[0]}" are not in SITE.hours`);
  }
  check(!/гк\.\s*Младежки/.test(text(body)), file, 'address uses "гк." — the site standard is "кв. Младежки хълм"');
}

// ---- structured data ---------------------------------------------------------
const home = read('index.html');
const nodes = [];
for (const file of htmlFiles) {
  for (const m of stripComments(read(file)).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      nodes.push(...(data['@graph'] ?? [data]));
      passes++;
    } catch (e) { fail(file, `JSON-LD does not parse: ${e.message}`); }
  }
}
check(!/"(aggregateRating|reviews?)"\s*:|"(Review|AggregateRating)"/.test(JSON.stringify(nodes)), 'JSON-LD',
  'self-serving review/rating markup is against Google policy for a local business');

const biz = nodes.find((n) => n['@type'] === 'GroceryStore');
check(!!biz, 'JSON-LD', 'GroceryStore node missing');
if (biz) {
  check(biz.telephone === SITE.phone, 'JSON-LD', 'telephone differs from SITE.phone');
  check(biz.address?.streetAddress === SITE.street, 'JSON-LD', 'streetAddress differs');
  check(biz.address?.postalCode === SITE.postalCode, 'JSON-LD', 'postalCode differs');
  check(biz.address?.addressLocality === SITE.locality, 'JSON-LD', 'addressLocality differs');
  check(biz.geo?.latitude === SITE.geo.latitude && biz.geo?.longitude === SITE.geo.longitude, 'JSON-LD', 'geo differs from the Google listing pin');
  const got = (biz.openingHoursSpecification ?? []).map((h) => `${[].concat(h.dayOfWeek).join(',')} ${h.opens}-${h.closes}`);
  const want = SITE.hours.map((h) => `${h.days.join(',')} ${h.opens}-${h.closes}`);
  check(JSON.stringify(got) === JSON.stringify(want), 'JSON-LD', 'opening hours differ from SITE.hours');
}
check(nodes.some((n) => n['@type'] === 'WebSite' && n.name && n.url === `${SITE.origin}/`), 'JSON-LD', 'WebSite node (site name) missing');

const homeText = text(markupOnly(home));
check(homeText.includes(SITE.street), 'index.html', 'street address not visible');
check(homeText.includes(SITE.phoneDisplay), 'index.html', 'phone not visible');
for (const h of SITE.hours) check(homeText.includes(`${h.opens} – ${h.closes}`), 'index.html', `hours ${h.opens} – ${h.closes} not visible`);

// FAQ markup must say exactly what the visitor sees.
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const visibleFaq = new Map([...stripComments(home).matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)]
  .map((m) => [norm(text(m[1])), norm(text(m[2]))]));
const faq = nodes.find((n) => n['@type'] === 'FAQPage');
check(!!faq, 'JSON-LD', 'FAQPage node missing');
if (faq) {
  check(faq.mainEntity.length === visibleFaq.size, 'FAQ', `${faq.mainEntity.length} in JSON-LD, ${visibleFaq.size} visible`);
  for (const q of faq.mainEntity) {
    check(visibleFaq.get(norm(q.name)) === norm(q.acceptedAnswer.text), 'FAQ', `markup and visible text differ for "${q.name}"`);
  }
}

// ---- crawl files -------------------------------------------------------------
const robots = read('robots.txt');
check(new RegExp(`^Sitemap:\\s*${SITE.origin}/sitemap.xml`, 'm').test(robots), 'robots.txt', 'Sitemap line missing');
check(!/^\s*Disallow:\s*\/\*?\s*(#.*)?$/im.test(robots), 'robots.txt', 'a "Disallow: /" rule is present — confirm it is intentional');

for (const name of ['og:title', 'og:description', 'og:image']) check(!!meta(stripComments(home), name), 'index.html', `missing ${name}`);

const sitemap = read('sitemap.xml');
check(/<urlset\b[\s\S]*<\/urlset>\s*$/.test(sitemap), 'sitemap.xml', 'not a complete <urlset> document');
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
for (const f of indexable) check(locs.includes(urlFor(f)), 'sitemap.xml', `missing ${urlFor(f)}`);
for (const loc of locs) check(indexable.some((f) => urlFor(f) === loc), 'sitemap.xml', `lists a URL with no indexable page: ${loc}`);
const today = new Date().toISOString().slice(0, 10);
for (const m of sitemap.matchAll(/<lastmod>(.*?)<\/lastmod>/g)) check(/^\d{4}-\d{2}-\d{2}$/.test(m[1]) && m[1] <= today, 'sitemap.xml', `bad lastmod ${m[1]}`);

const vercel = JSON.parse(read('vercel.json'));
for (const rule of vercel.headers ?? []) {
  const noindex = rule.headers.some((h) => h.key.toLowerCase() === 'x-robots-tag' && /noindex/i.test(h.value));
  if (noindex) check(rule.has?.some((c) => c.value === SITE.stagingHost), 'vercel.json', 'noindex header is not limited to the staging host');
}
for (const dir of ['docs/', 'scripts/']) check(ignore.includes(dir), '.vercelignore', `${dir} must not be deployed`);

// ---- production (optional) ---------------------------------------------------
if (args.includes('--live')) {
  const head = (url) => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000) })
    .catch((e) => ({ status: 0, headers: new Headers(), error: e.message }));
  for (const loc of locs) {
    const r = await head(loc);
    check(r.status === 200, 'live', `${loc} -> ${r.status}`);
    check(!/noindex/i.test(r.headers.get('x-robots-tag') ?? ''), 'live', `${loc} sends noindex`);
  }
  for (const from of ['http://mlechko-magazin.com/', 'https://mlechko-magazin.com/', 'http://www.mlechko-magazin.com/']) {
    const r = await head(from);
    check([301, 308].includes(r.status), 'live', `${from} should redirect permanently, got ${r.status}`);
  }
  const missing = await head(`${SITE.origin}/this-page-does-not-exist`);
  check(missing.status === 404, 'live', `unknown URL should be 404, got ${missing.status}`);
  const staging = await head(`https://${SITE.stagingHost}/`);
  check(/noindex/i.test(staging.headers.get('x-robots-tag') ?? ''), 'live', 'staging host lost its noindex header');
  const liveHome = await fetch(`${SITE.origin}/`).then((r) => r.text()).catch(() => '');
  const same = liveHome.trim() === home.trim();
  console.log(`  INFO  live homepage ${same ? 'matches' : 'DIFFERS from'} the local index.html`);
}

console.log(`\n${failures ? `${failures} FAILED` : 'ALL PASSED'} (${passes} checks passed)`);
process.exit(failures ? 1 : 0);
