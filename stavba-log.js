/* TOJAKO stavba: tiché měření pro administraci (stavba.tojako.cz/admin/).
   Ukládá do Supabase: chyby na webu, co lidé hledají, dotazy na Tojíka, otevřené inspirace a kopii poptávek.
   Neukládá cookies ani IP. Když Supabase neodpoví, web běží dál beze změny. */
(function () {
  'use strict';
  if (window.__tjLog) return; window.__tjLog = 1;
  var SB = 'https://hlmadxspcvczdplhnnrg.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhsbWFkeHNwY3ZjemRwbGhubnJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI4NDA1NjAsImV4cCI6MjEwODQxNjU2MH0.jq92cZQj9jm-wA7xmOW8D8xxuZOpXv4m03nAhOfnebw';
  var F = window.fetch.bind(window);
  // Nepočítat vlastní návštěvy (prohlížeč, kde byla otevřena administrace nebo ?nolog), testy a roboty
  try { if (/[?&]nolog\b/.test(location.search)) localStorage.setItem('tj_admin', '1'); } catch (e) { }
  var ja = false; try { ja = localStorage.getItem('tj_admin') === '1'; } catch (e) { }
  var off = !!(ja || navigator.webdriver || /Headless|bot|crawl|spider|Lighthouse/i.test(navigator.userAgent) ||
      /^(localhost|127\.|192\.168\.)/.test(location.hostname) || /[?&]nolog\b/.test(location.search));
  var vid = '';
  try { vid = sessionStorage.getItem('tj_vid') || Math.random().toString(36).slice(2, 10); sessionStorage.setItem('tj_vid', vid); } catch (e) { }
  var poslano = {}, pocet = 0;
  function rpc(fn, body) {
    try {
      return F(SB + '/rest/v1/rpc/' + fn, { method: 'POST', keepalive: true,
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify(body) }).catch(function () { });
    } catch (e) { }
  }
  function zapis(druh, text, detail) {
    if (off) return;
    text = String(text || '').trim(); if (!text) return;
    var k = druh + '|' + text; if (poslano[k] || pocet > 80) return; poslano[k] = 1; pocet++;
    rpc('stavba_zapis', { p_druh: druh, p_text: text, p_detail: detail ? String(detail) : null,
      p_url: location.pathname + location.search + location.hash, p_ua: navigator.userAgent, p_navstevnik: vid });
  }
  window.tjLog = zapis;

  // Návštěvy: každé zobrazení stránky (bez cookies, bez IP). Zdroj = jen doména, odkud člověk přišel.
  try {
    var ref = ''; try { var rh = document.referrer ? new URL(document.referrer).hostname : ''; if (rh && rh !== location.hostname) ref = rh.replace(/^www\./, ''); } catch (e) { }
    var utm = /[?&]utm_source=([^&#]+)/.exec(location.search); if (utm) ref = decodeURIComponent(utm[1]);
    if (/[?&](gclid|gbraid|wbraid)=/.test(location.search)) ref = 'google (reklama)';
    var dev = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobil' : (/iPad|Tablet/i.test(navigator.userAgent) ? 'tablet' : 'počítač');
    var first = ''; try { first = sessionStorage.getItem('tj_ref') === null ? '1' : ''; if (first) sessionStorage.setItem('tj_ref', ref); else ref = sessionStorage.getItem('tj_ref') || ''; } catch (e) { }
    // počítat jen skutečné lidi: až po interakci (scroll, klik, klávesa, dotyk) nebo po 5 s viditelné stránky
    var det = JSON.stringify({ z: ref || 'přímo', d: dev, n: first }), hot = false, vis = 0, tmr;
    var fire = function () { if (hot) return; hot = true; zapis('stranka', location.pathname, det); ['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { window.removeEventListener(ev, fire, true); }); clearInterval(tmr); };
    ['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, fire, { capture: true, passive: true }); });
    tmr = setInterval(function () { if (document.visibilityState === 'visible') { vis++; if (vis >= 5) fire(); } }, 1000);
  } catch (e) { }

  // Chyby
  window.addEventListener('error', function (e) {
    if (!e || !e.message) return;
    zapis('chyba', e.message, [e.filename, e.lineno, e.error && e.error.stack].filter(Boolean).join(' | '));
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason; var m = r && (r.message || String(r)); if (!m || /abort/i.test(m)) return;
    zapis('chyba', 'Promise: ' + m, r && r.stack);
  });

  // Hledání a Tojík (zachytí se dřív, než web pole vymaže)
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f || !f.id) return;
    if (f.id === 'hsQform') { var q = document.getElementById('hsQ'); if (q) zapis('hledani', q.value); }
    if (f.id === 'tjForm') { var t = document.getElementById('tjI'); if (t) zapis('tojik', t.value); }
  }, true);

  // Otevřené inspirace (web při otevření mění adresu na #i-číslo)
  var rs = history.replaceState;
  function insp(url) {
    var m = /#i-(\d+)/.exec(String(url || '')); if (!m) return;
    var n = m[1], nazev = '';
    try { var G = window.__t && window.__t.G; var g = G && (G[+n - 1]); if (g) nazev = [g.r, g.s].filter(Boolean).join(' · '); } catch (e) { }
    zapis('inspirace', '#' + n + (nazev ? ' ' + nazev : ''), null);
  }
  history.replaceState = function (s, t, u) { try { insp(u); } catch (e) { } return rs.apply(this, arguments); };
  if (/#i-\d+/.test(location.hash)) insp(location.hash);
  if (location.pathname.indexOf('/inspirace/') === 0 && location.pathname.length > 11) zapis('inspirace', location.pathname, 'statická stránka');

  // Kopie poptávek: když web posílá formulář na FormSubmit, uloží se i do administrace
  window.fetch = function (u, o) {
    try {
      if (!off && String(u).indexOf('formsubmit.co') > -1 && o && o.body && typeof o.body.forEach === 'function') {
        var d = {};
        o.body.forEach(function (v, k) { if (k.charAt(0) === '_') return; d[k] = (typeof v === 'string') ? v : ('[příloha] ' + (v && v.name || '')); });
        var sub = o.body.get && o.body.get('_subject');
        rpc('stavba_poptavka', { p_predmet: sub || '', p_jmeno: d['Jméno'] || '', p_telefon: d['Telefon'] || '', p_email: d['E-mail'] || '',
          p_obsah: d, p_url: location.href });
      }
    } catch (e) { }
    return F.apply(window, arguments);
  };

  // Oznámení nad webem (zapíná se v administraci)
  function oznameni() {
    F(SB + '/rest/v1/stavba_nastaveni?klic=eq.oznameni&select=hodnota', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (a) {
        var h = a && a[0] && a[0].hodnota; if (!h || !h.zapnuto || !h.text) return;
        var b = document.createElement('div'); b.className = 'tj-oznameni';
        b.setAttribute('style', 'background:#1f2a24;color:#fff;font:600 14px/1.4 system-ui,sans-serif;text-align:center;padding:9px 40px 9px 14px;position:relative;z-index:50');
        b.textContent = h.text;
        if (h.odkaz) { b.style.cursor = 'pointer'; b.onclick = function () { location.href = h.odkaz; }; }
        var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Zavřít'); x.textContent = '×';
        x.setAttribute('style', 'position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:0;color:#fff;font-size:22px;cursor:pointer');
        x.onclick = function (e) { e.stopPropagation(); b.remove(); }; b.appendChild(x);
        document.body.insertBefore(b, document.body.firstChild);
      }).catch(function () { });
  }
  if (document.body) oznameni(); else document.addEventListener('DOMContentLoaded', oznameni);
})();
