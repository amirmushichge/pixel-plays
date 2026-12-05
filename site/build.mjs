// Builds the static home page, sitemap, robots and llms.txt from site/games.json,
// and writes search/share tags into each game's <head> between PP-SEO markers.
// Run after adding a game: node site/build.mjs   (the output is committed; Vercel serves plain files)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'site/games.json'), 'utf8'));
const SITE = data.site;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const byline = g => g.authors.filter(a => a[0] !== 'Engine' && a[0] !== 'Concept').map(a => a[1]).join(', ');
const today = new Date().toISOString().slice(0, 10);

const DESC = 'Small browser games in isometric pixel art. Play free in any browser, on a phone or a laptop. Open source under MIT; anyone can add a game.';

// ---------- home page ----------
const card = g => `
      <li class="card">
        <a href="${g.id}/">
          <img src="img/${g.id}.png" width="1000" height="750" alt="${esc(g.title)}: ${esc(g.line)}" loading="lazy">
          <span class="t">${esc(g.title)}</span>
          <span class="l">${esc(g.line)}</span>
        </a>
        <span class="by">by ${g.authors.filter(a => a[0] !== 'Engine' && a[0] !== 'Concept').map(a => `<a href="${esc(a[2])}" rel="noopener">${esc(a[1])}</a>`).join(', ')}</span>
      </li>`;
const tool = t => `
      <li class="card">
        <a href="${esc(t.href)}" rel="noopener">
          ${t.img && fs.existsSync(path.join(ROOT, t.img)) ? `<img src="${t.img}" width="1000" height="750" alt="${esc(t.title)}" loading="lazy">` : `<span class="plus" aria-hidden="true"></span>`}
          <span class="t">${esc(t.title)} ↗</span>
          <span class="l">${esc(t.line)}</span>
        </a>
      </li>`;

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': SITE + '/#site', name: 'Pixel Plays', url: SITE + '/', description: DESC,
      publisher: { '@type': 'Person', name: 'Amir Mushich', url: 'https://amirmushich.com/' } },
    { '@type': 'ItemList', name: 'Pixel Plays games', itemListElement: data.games.map((g, i) => ({
      '@type': 'ListItem', position: i + 1, url: `${SITE}/${g.id}/`, name: g.title })) },
  ],
};

const home = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Pixel Plays: small isometric pixel games to play in your browser</title>
<meta name="description" content="${esc(DESC)}">
<link rel="canonical" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Pixel Plays">
<meta property="og:title" content="Pixel Plays">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:url" content="${SITE}/">
<meta property="og:image" content="${SITE}/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@AmirMushich">
<link rel="icon" href="img/icon.png">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>
  :root { --ink: #1c1b19; --muted: #8b877f; --paper: #fff; --line: #e7e4de; }
  * { box-sizing: border-box; }
  html { background: var(--paper); color: var(--ink); font: 13px/1.45 ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace; -webkit-text-size-adjust: 100%; }
  body { margin: 0; padding: 0 max(16px, env(safe-area-inset-right)) 48px max(16px, env(safe-area-inset-left)); }
  a { color: inherit; }
  header { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 14px 0 0; }
  header nav { display: flex; gap: 20px; }
  header nav a, footer a { color: var(--muted); text-decoration: none; }
  header nav a:hover, footer a:hover { color: var(--ink); }
  .mark { font-weight: 600; text-decoration: none; }
  .intro { max-width: 520px; margin: 72px auto 64px; text-align: center; }
  .intro h1 { font: inherit; font-weight: 600; font-size: 13px; margin: 0 0 8px; }
  .intro p { margin: 0; color: var(--muted); }
  h2 { font: inherit; font-weight: 600; margin: 0 0 4px; padding-top: 24px; border-top: 1px solid var(--ink); display: flex; justify-content: space-between; }
  h2 span { color: var(--muted); font-weight: 400; }
  .grid { list-style: none; margin: 0 0 64px; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 8px 24px; }
  .card { display: flex; flex-direction: column; padding-bottom: 20px; }
  .card > a { display: flex; flex-direction: column; text-decoration: none; }
  .card img, .plus { width: 100%; height: auto; aspect-ratio: 4 / 3; display: block; image-rendering: auto; }
  .card > a:hover img { transform: translateY(-3px); }
  .card img { transition: transform .25s ease; }
  .t { font-weight: 600; margin-top: 4px; }
  .l, .by { color: var(--muted); }
  .by a { color: var(--muted); text-underline-offset: 2px; }
  .by a:hover { color: var(--ink); }
  .plus { position: relative; }
  .plus::before, .plus::after { content: ""; position: absolute; left: 50%; top: 50%; background: var(--ink); transform: translate(-50%, -50%); }
  .plus::before { width: 48px; height: 8px; }
  .plus::after { width: 8px; height: 48px; }
  .about { max-width: 620px; margin: 0 0 64px; }
  .about p { margin: 0 0 12px; }
  footer { display: flex; flex-wrap: wrap; gap: 8px 20px; padding-top: 16px; border-top: 1px solid var(--line); color: var(--muted); }
  @media (max-width: 600px) { .intro { margin: 48px auto 40px; } header nav { gap: 14px; } .grid { grid-template-columns: 1fr 1fr; gap: 4px 12px; } .grid .l { font-size: 12px; } }
</style>
</head>
<body>
  <header>
    <a class="mark" href="./">Pixel Plays</a>
    <nav aria-label="Sections"><a href="#games">Games</a><a href="#tools">Tools</a><a href="https://github.com/amirmushichge/pixel-plays" rel="noopener">GitHub</a></nav>
  </header>
  <main>
    <section class="intro">
      <h1>Small isometric pixel games for the browser</h1>
      <p>Each game is one small place you can play in a minute, on a phone or a laptop. Free, open source, and anyone can add a game.</p>
    </section>
    <section id="games" aria-labelledby="games-h">
      <h2 id="games-h">Games <span>${data.games.length}</span></h2>
      <ul class="grid">${data.games.map(card).join('')}
      </ul>
    </section>
    <section id="tools" aria-labelledby="tools-h">
      <h2 id="tools-h">Tools <span>${data.tools.length}</span></h2>
      <ul class="grid">${data.tools.map(tool).join('')}
      </ul>
    </section>
    <section class="about" aria-labelledby="about-h">
      <h2 id="about-h">About</h2>
      <p>Pixel Plays is a set of small browser games drawn as isometric pixel dioramas: a bocce court, the Old Bridge in Mostar, a rooftop before a storm, a beach, a laneway. Every game runs in the browser with no install and no account.</p>
      <p>The engine draws each scene in code at 360×280 pixels and scales it up, so the games load fast on any device. The code is open under the MIT License. To add a game, fork the <a href="https://github.com/amirmushichge/pixel-plays">GitHub repo</a>, add a folder and open a pull request; accepted games appear here with their author's name.</p>
      <p>Made by <a href="https://amirmushich.com/">Amir Mushich</a> from a concept by <a href="https://x.com/awwbhi2" rel="noopener">abhi</a>, with games by ${(l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l.join(''))(data.games.filter(g => g.community).map(g => `<a href="${esc(g.authors[0][2])}" rel="noopener">${esc(g.authors[0][1])}</a>`))}${(data.contributors || []).map(c => `, and ${esc(c.what)} by <a href="${esc(c.url)}" rel="noopener">${esc(c.name)}</a>`).join('')}.</p>
    </section>
  </main>
  <footer>
    <span>Built by <a href="https://amirmushich.com/">Amir Mushich</a></span>
    <a href="https://github.com/amirmushichge/pixel-plays" rel="noopener">Code (MIT)</a>
    <a href="https://x.com/AmirMushich" rel="noopener">X</a>
  </footer>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), home);

// ---------- per-game head tags ----------
for (const g of data.games) {
  const file = path.join(ROOT, g.id, 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  const nl = html.includes('\r\n') ? '\r\n' : '\n';
  const desc = `${g.about} Free to play in your browser. ${g.community ? 'Made by ' + byline(g) + ' on the Pixel Plays engine.' : 'A Pixel Plays game.'}`;
  const gld = { '@context': 'https://schema.org', '@type': 'VideoGame', name: g.title, url: `${SITE}/${g.id}/`, description: g.about,
    image: `${SITE}/img/${g.id}-og.png`, genre: 'Casual', gamePlatform: 'Web browser', applicationCategory: 'Game', operatingSystem: 'Any',
    isAccessibleForFree: true, license: 'https://opensource.org/licenses/MIT',
    author: g.authors.filter(a => a[0] !== 'Engine').map(a => ({ '@type': 'Person', name: a[1], url: a[2] })),
    isPartOf: { '@type': 'WebSite', name: 'Pixel Plays', url: SITE + '/' }, playMode: 'SinglePlayer' };
  const block = [
    '<!-- PP-SEO -->',
    `<meta name="description" content="${esc(desc)}">`,
    `<link rel="canonical" href="${SITE}/${g.id}/">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Pixel Plays">',
    `<meta property="og:title" content="${esc(g.title)} · Pixel Plays">`,
    `<meta property="og:description" content="${esc(g.line)}">`,
    `<meta property="og:url" content="${SITE}/${g.id}/">`,
    `<meta property="og:image" content="${SITE}/img/${g.id}-og.png">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<link rel="icon" href="../img/icon.png">',
    `<script type="application/ld+json">${JSON.stringify(gld)}</script>`,
    '<!-- /PP-SEO -->',
  ].join(nl);
  html = html.replace(/<!-- PP-SEO -->[\s\S]*?<!-- \/PP-SEO -->\r?\n?/, '');
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(g.title)}: ${esc(g.line.replace(/\.$/, ''))} · Pixel Plays</title>`);
  html = html.replace(/(<title>[^<]*<\/title>\r?\n)/, `$1${block}${nl}`);
  fs.writeFileSync(file, html);
}

// ---------- sitemap, robots, llms.txt ----------
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc><lastmod>${today}</lastmod></url>
${data.games.map(g => `  <url><loc>${SITE}/${g.id}/</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, 'llms.txt'), `# Pixel Plays

> Small browser games in isometric pixel art, free to play at ${SITE}/. Open source under MIT (https://github.com/amirmushichge/pixel-plays). Made by Amir Mushich (https://amirmushich.com/) and community contributors.

## Games
${data.games.map(g => `- [${g.title}](${SITE}/${g.id}/): ${g.about} Controls: ${g.input}. By ${byline(g)}.`).join('\n')}

## Tools
${data.tools.map(t => `- [${t.title}](${t.href}): ${t.line}`).join('\n')}

## How it works
- Every game is one HTML page of plain JavaScript. A shared engine draws the scene in code on a 360x280 canvas and scales it up; there are no image assets or build step.
${(data.contributors || []).map(c => `- ${c.what[0].toUpperCase() + c.what.slice(1)}: ${c.name} (${c.url}).
`).join('')}- Anyone can add a game: fork the repo, add a folder with index.html, add it to GAMES in shell.js and site/games.json, open a pull request. Accepted games are listed on the site with the author's name.
`);
console.log('built', data.games.length, 'games,', data.tools.length, 'tools');
