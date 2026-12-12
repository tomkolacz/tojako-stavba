// Spočítá ceny tak, jak je ukazuje web (app.js), a uloží je do _prices.json pro statické stránky.
// Spouští robot: potřebuje web na http://localhost:8765/ a Chrome (CHROME=cesta).
const fs = require('fs');
const { chromium } = require(process.env.PW || 'playwright-core');
const paths = [process.env.CHROME, '/usr/bin/google-chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean);
(async () => {
  const exe = paths.find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.env.SITE || 'http://localhost:8765/', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.__t && window.__t.G && window.__t.G.length, null, { timeout: 30000 });
  const out = await p.evaluate(() => Object.fromEntries(window.__t.G.map(g => [g.ids[0], { p: g.p, a: g.a, i: g.g + 1 }])));
  fs.writeFileSync('_prices.json', JSON.stringify(out));
  try { // průvodce styly (const S v app.js) pro statické stránky /styly/<slug>/
    const A = fs.readFileSync('app.js', 'utf8'), i = A.indexOf('const S={') + 8;
    let d = 0, j = i, q = null;
    for (; j < A.length; j++) { const c = A[j];
      if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; }
      if (c === "'" || c === '"' || c === '`') q = c; else if (c === '{') d++; else if (c === '}' && --d === 0) break; }
    const S = Function('return (' + A.slice(i, j + 1) + ')')();
    fs.writeFileSync('_styles.json', JSON.stringify(S)); console.log('styly', Object.keys(S).length);
  } catch (e) { console.error('styly selhaly:', e.message); }
  console.log('ceny', Object.keys(out).length, 'chyby', errs.length);
  await b.close();
})().catch(e => { console.error('export selhal:', e.message); process.exit(1); });
