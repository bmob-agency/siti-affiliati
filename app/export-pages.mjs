/** Copia nell’app i testi delle pagine generate da Astro (dist) e ne ricava i dati della lingua inglese. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const { parse } = createRequire(import.meta.url)('node-html-parser');
export const slug = (route) => route.replace(/^\/|\/$/g, '').replaceAll('/', '__') || 'home';

export function exportPages({ dist, app }) {
const out = path.join(app, 'public/pages');
fs.mkdirSync(out, { recursive: true });
const files = fs
  .readdirSync(dist, { recursive: true })
  .filter((f) => f.endsWith('index.html'))
  .sort();

const routeOf = (f) => `/${f.replace(/index\.html$/, '')}`;
const routes = new Set(files.map(routeOf));
const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() ?? '';

/** I file copiati dal sito (foto, loghi) che servono alla prova. */
const assets = new Set();
/** I loghi «8.webp» sono ritagliati a quadrato: si chiede il file intero. */
const wholeLogo = (s) => s.replace(/\/img\/(profile_img\/[\w.]+)\/8\.webp/g, '/image/format=webp,width=200/$1');
const localize = (html) =>
  wholeLogo(html)
    .replace(/(?<=(?:src|srcset|href)="|, |&quot;)\/(images\/[^" ,&]+|[\w-]+\.(?:svg|png|webp|jpg))/g, (_, file) => {
      assets.add(file);
      return `%BASE%${file}`;
    })
    .replace(/(?<=href="|&quot;activityUrl&quot;:&quot;)\/(?!\/)/g, '%BASE%');

function card(el) {
  return {
    // Le card nelle guide non hanno un id: lo dice il link al tour.
    id: Number(el.getAttribute('href')?.match(/-t(\d+)\//)?.[1] ?? (el.getAttribute('data-tour-card') ?? el.getAttribute('id') ?? '').replace(/^tour-/, '')),
    title: el.getAttribute('data-tour-title') ?? text(el.querySelector('h3')),
    href: el.getAttribute('href'),
    photo: el.getAttribute('data-tour-photo') ?? el.querySelector('img')?.getAttribute('src'),
    meta: text(el.querySelector('.static-experience-card-meta')),
    price: text(el.querySelector('.static-experience-card-price')) || el.getAttribute('data-tour-price'),
    rating: Number(el.getAttribute('data-sort-rating')) || null,
    reviews: Number(el.getAttribute('data-review-count')) || 0,
    ratingText: text(el.querySelector('.static-experience-card-rating')),
    amount: Number(el.getAttribute('data-sort-price')) || 0,
    tags: (el.getAttribute('data-filter-tags') ?? '').split(' ').filter(Boolean),
  };
}

/** Percorso visibile per le pagine che lo hanno solo nei dati: stesse voci, stessi indirizzi. */
function addBreadcrumb(doc, main) {
  if (main.querySelector('nav[aria-label="Breadcrumb"]')) return;
  const list = doc
    .querySelectorAll('script[type="application/ld+json"]')
    .flatMap((s) => JSON.parse(s.textContent)['@graph'])
    .find((node) => node['@type'] === 'BreadcrumbList');
  if (!list) return;
  const items = list.itemListElement.map((item, i) =>
    i === list.itemListElement.length - 1
      ? `<span aria-current="page">${item.name}</span>`
      : `<a href="${new URL(item.item).pathname}">${item.name}</a>`,
  );
  const nav = `<nav class="crumbs" aria-label="Breadcrumb">${items.join(' › ')}</nav>`;
  const first = main.querySelector('*');
  if (first.rawTagName === 'div') first.insertAdjacentHTML('afterbegin', nav);
  else first.insertAdjacentHTML('beforebegin', `<div class="wrap">${nav}</div>`);
}

const photoCredits = { it: new Map(), en: new Map() };

function convert(file) {
  const doc = parse(fs.readFileSync(path.join(dist, file), 'utf8'), { comment: false });
  const route = routeOf(file);
  const main = doc.querySelector('main');
  const lang = doc.querySelector('html').getAttribute('lang').startsWith('en') ? 'en' : 'it';
  const isCatalogPage = ['/escursioni/', '/en/boat-tours/'].includes(route);
  const catalogIntroNode = isCatalogPage ? main.querySelector('.catalog-intro') : null;
  const catalogIntroHtml = catalogIntroNode ? localize(catalogIntroNode.toString()) : '';

  const filterSource = main.querySelector('tour-filter-controls');
  const filters = [];
  const anyOf = filterSource?.getAttribute('data-any-of')?.split(' ') ?? [];
  for (const button of filterSource?.querySelectorAll('.filter-dropdown [data-filter-key]') ?? []) {
    filters.push({
      group: button.getAttribute('data-filter-group'),
      key: button.getAttribute('data-filter-key'),
      label: text(button),
    });
  }

  main.querySelectorAll('script, style, noscript, template, tour-filter-controls, [data-boat-chooser]').forEach((el) => el.remove());
  // Le icone richiamate da un disegno fuori da <main> resterebbero vuote.
  main.querySelectorAll('svg').forEach((svg) => svg.querySelector('use') && svg.remove());

  // Grafico prezzi: le schede stanno in una finestra che apriamo noi.
  let drill = [];
  const dialog = main.querySelector('dialog.tour-dialog');
  if (dialog) {
    drill = dialog.querySelectorAll('[data-keys]').map((el) => ({
      keys: el.getAttribute('data-keys').split(' '),
      card: card(el.querySelector('.static-experience-card')),
    }));
    dialog.remove();
  }

  // Ogni gruppo di schede tour diventa un segnaposto, riempito dall'app.
  const grids = [];
  const placeholder = (cards, filterable) => {
    grids.push({ cards: cards.map(card), filterable });
    return `<div data-tours="${grids.length - 1}"></div>`;
  };
  for (const grid of main.querySelectorAll('.static-experience-grid, .article-tours')) {
    const cards = grid.querySelectorAll('.static-experience-card');
    grid.replaceWith(placeholder(cards, filters.length > 0 && grids.length === 0));
  }
  for (const single of main.querySelectorAll('a.static-experience-card')) {
    single.replaceWith(placeholder([single], false));
  }

  const credits = doc.querySelector('.credits-dialog-list');
  // I crediti vanno nel footer dell'app: si raccolgono quelli di tutte le pagine, senza doppioni.
  for (const li of credits?.querySelectorAll('li') ?? []) {
    const clean = li.innerHTML.replace(/ (data-astro-[\w-]+(="[^"]*")?|class="[^"]*")/g, '').replace(/\n\s*/g, ' ');
    photoCredits[lang].set(li.querySelectorAll('a')[0]?.getAttribute('href') ?? clean, clean);
  }

  main.querySelectorAll('*').forEach((el) => {
    for (const name of Object.keys(el.attributes)) {
      if (name.startsWith('data-astro') || name === 'style' && el.rawTagName === 'img') el.removeAttribute(name);
    }
    const cls = el.getAttribute('class');
    if (cls) el.setAttribute('class', cls.split(/\s+/).filter((c) => !c.startsWith('astro-')).join(' '));
  });

  catalogIntroNode?.remove();
  addBreadcrumb(doc, main);
  // Il percorso di navigazione basta: niente secondo link «indietro» sotto.
  if (main.querySelector('.crumbs')) main.querySelectorAll('.back-to-tours, .lp-back-link, .price-return').forEach((el) => el.remove());
  const html = main.innerHTML.replace(/\n\s*/g, '\n');

  const alternate = doc
    .querySelectorAll('link[rel="alternate"]')
    .find((l) => l.getAttribute('hreflang')?.startsWith(lang === 'it' ? 'en' : 'it'));

  return {
    route,
    lang,
    title: text(doc.querySelector('title')),
    alternate: alternate ? new URL(alternate.getAttribute('href')).pathname : lang === 'it' ? '/en/' : '/',
    html: localize(html),
    grids,
    drill,
    filters,
    anyOf,
    ...(catalogIntroHtml ? { catalogIntroHtml } : {}),
    cardTitles: Object.fromEntries(grids.flatMap((g) => g.cards.map((c) => [c.id, c]))),
  };
}

const index = {};
const english = {};

for (const file of files) {
  const page = convert(file);
  const { cardTitles, ...data } = page;
  if (page.lang === 'en') Object.assign(english, cardTitles);
  index[page.route] = { lang: page.lang, title: page.title, alternate: page.alternate };
  // La home italiana è quella dell'app, scritta a mano.
  if (page.route === '/') continue;
  fs.writeFileSync(path.join(out, `${slug(page.route)}.json`), JSON.stringify(data));
}

for (const [route, page] of Object.entries(index)) {
  if (!routes.has(page.alternate)) throw new Error(`Manca la pagina in altra lingua di ${route}`);
}

for (const file of assets) {
  const from = path.join(dist, file);
  const to = path.join(app, 'public', file);
  if (!fs.existsSync(from)) throw new Error(`File non trovato nel sito: ${file}`);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (!fs.existsSync(to)) fs.copyFileSync(from, to);
}

fs.writeFileSync(
  path.join(app, 'data/credits.json'),
  JSON.stringify({ it: [...photoCredits.it.values()], en: [...photoCredits.en.values()] }, null, 1),
);
// Via soltanto le pagine che il sito non ha più.
const current = new Set(Object.keys(index).map((route) => `${slug(route)}.json`));
for (const file of fs.readdirSync(out)) if (!current.has(file)) fs.rmSync(path.join(out, file));
fs.writeFileSync(path.join(app, 'data/pages.json'), JSON.stringify(index, null, 1));
// Domande frequenti della home dell'app: le stesse della home del sito, in entrambe le lingue.
const faqsOf = (doc) => doc.querySelectorAll('#faq details').map((d) => ({ question: text(d.querySelector('summary')), answer: text(d.querySelector('p')) }));
const siteData = path.join(app, 'data/site.json');
const itFaqs = faqsOf(parse(fs.readFileSync(path.join(dist, 'index.html'), 'utf8')));
fs.writeFileSync(siteData, JSON.stringify({ ...JSON.parse(fs.readFileSync(siteData, 'utf8')), faqs: itFaqs }, null, 1));
// Testi inglesi della home dell'app, presi dalla home inglese del sito.
const en = parse(JSON.parse(fs.readFileSync(path.join(out, 'en.json'), 'utf8')).html.replaceAll('%BASE%', '/'));
fs.writeFileSync(
  path.join(app, 'data/english.json'),
  JSON.stringify({
    tours: Object.fromEntries(Object.values(english).map((c) => [c.id, { title: c.title, duration: c.meta, url: c.href }])),
    faqs: faqsOf(en),
    operators: en.querySelectorAll('.top-operators li a').map((a) => ({
      name: text(a.querySelector('.top-operator-name')),
      meta: text(a.querySelector('.top-operator-meta')),
      path: a.getAttribute('href'),
      logo: wholeLogo(a.querySelector('img')?.getAttribute('src') ?? ''),
    })),
  }),
);
console.log(`${Object.keys(index).length} pagine, ${assets.size} file`);
return index;
}
