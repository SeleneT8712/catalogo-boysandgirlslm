/* Buscador Boys & Girls LM
   Busca en todo el catálogo (productos.json) desde la página de inicio y desde cada página del catálogo.
   Uso: <div id="buscador"></div> donde se quiera la barra, y <script src="https://catalogo.boysandgirlslm.com/buscador.js" defer></script>
   Si no hay #buscador, la barra se agrega debajo del encabezado. */
(function () {
  var CAT = 'https://catalogo.boysandgirlslm.com';
  var IDX_URL = CAT + '/productos.json';
  var MAX = 40;

  // Palabras que la gente escribe y a qué se refieren
  // (los nombres de las piezas vienen en inglés, así que cada palabra en español también busca su versión en inglés)
  var SIN = {
    peluche: ['jellycat', 'peluche'], oso: ['bear', 'osito'], osito: ['bear', 'osito'], conejo: ['bunny', 'conejito'], conejito: ['bunny', 'conejito'],
    tractor: ['john deere', 'tractor'], montable: ['ride', 'montable'], tenis: ['sneaker', 'shoe', 'on cloud'], zapato: ['shoe', 'boot', 'calzado'],
    pijama: ['pijama', 'pajama', 'sleep'], navidad: ['navide', 'christmas', 'santa', 'holiday'], navidena: ['navide', 'christmas', 'santa', 'holiday'],
    maquillaje: ['makeup', 'maquillaje'], termo: ['owala'], botella: ['owala', 'bottle'], vaso: ['owala', 'tumbler', 'cup'],
    polo: ['polo', 'ralph lauren'], vestido: ['dress', 'vestido'], sueter: ['sweater', 'cardigan', 'sueter'], chamarra: ['jacket', 'coat', 'chaqueta', 'chamarra'],
    abrigo: ['coat', 'jacket', 'abrigo'], playera: ['tee', 't shirt', 'playera'], camisa: ['shirt', 'camisa'], pantalon: ['pant', 'jean', 'legging', 'pantalon'],
    short: ['short'], falda: ['skirt', 'falda'], gorro: ['hat', 'beanie', 'cap'], calcetin: ['sock'], sudadera: ['hoodie', 'sweatshirt', 'sudadera'],
    mameluco: ['bodysuit', 'romper', 'one piece', 'coverall'], conjunto: ['set', 'conjunto'], bolsa: ['bag', 'bolsa'], llavero: ['charm', 'keychain', 'llavero'],
    nina: ['girl', 'nina'], nino: ['boy', 'nino'], bebe: ['baby', 'bebe'], mama: ['mujer', 'women', 'mama'], papa: ['hombre', 'men', 'papa']
  };
  function sinonimos(t) {
    if (SIN[t]) return SIN[t];
    // plurales: vestidos -> vestido, pantalones -> pantalon
    return SIN[t.replace(/s$/, '')] || SIN[t.replace(/es$/, '')] || null;
  }

  function norm(s) {
    return (s || '').toString().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9ñ' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function esc(s) {
    return (s || '').toString().replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function money(n) { return n ? '$' + Number(n).toLocaleString('en-US') + ' MXN' : ''; }

  var css = '' +
    '.bgs{position:relative;max-width:1200px;margin:0 auto;padding:12px 20px;box-sizing:border-box;font-family:"Work Sans",system-ui,sans-serif;color:var(--ink,#1E2433)}' +
    '.bgs label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}' +
    '.bgs-box{display:flex;align-items:center;gap:10px;background:var(--panel,#FFFFFF);border:1.5px solid var(--line,#E2CBD4);border-radius:999px;padding:0 8px 0 18px;min-height:52px;box-shadow:0 2px 10px rgba(163,19,77,.06)}' +
    '.bgs-box:focus-within{border-color:var(--brand-eyebrow,#A3134D);box-shadow:0 0 0 3px rgba(163,19,77,.15)}' +
    '.bgs-box svg{flex:none;color:var(--brand-eyebrow,#A3134D)}' +
    '.bgs input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:16px;padding:14px 0;color:var(--ink,#1E2433)}' +
    '.bgs input::-webkit-search-cancel-button,.bgs input::-webkit-search-decoration{-webkit-appearance:none;display:none}' +
    '.bgs-x{border:0;background:transparent;color:var(--muted,#4A4F5C);font-size:22px;width:44px;height:44px;border-radius:50%;cursor:pointer}' +
    '.bgs-res{position:absolute;left:20px;right:20px;top:calc(100% - 4px);background:var(--panel,#FFFFFF);border:1px solid var(--line,#F0E3E8);border-radius:16px;box-shadow:0 12px 32px rgba(30,36,51,.16);max-height:min(70vh,560px);overflow:auto;z-index:50}' +
    '.bgs-res[hidden]{display:none}' +
    '.bgs-h{font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted,#4A4F5C);padding:14px 18px 6px}' +
    '.bgs-cats{display:flex;flex-wrap:wrap;gap:8px;padding:4px 18px 10px}' +
    '.bgs-cat{display:inline-flex;align-items:center;gap:6px;background:#FBE6EE;color:#A3134D;text-decoration:none;font-weight:700;font-size:.9rem;border-radius:999px;padding:8px 14px;min-height:40px;box-sizing:border-box}' +
    '.bgs-cat span{color:#7A0E3A;font-weight:500}' +
    '.bgs-it{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:12px 18px;text-decoration:none;color:var(--ink,#1E2433);border-top:1px solid var(--line,#F7EEF1)}' +
    '.bgs-it:hover,.bgs-it:focus{background:rgba(163,19,77,.07);outline:0}' +
    '.bgs-n{font-weight:600;line-height:1.3}' +
    '.bgs-m{font-size:.85rem;color:var(--muted,#4A4F5C);margin-top:2px}' +
    '.bgs-p{flex:none;font-weight:700;color:var(--brand-eyebrow,#A3134D);font-size:.95rem}' +
    '.bgs-e{padding:18px;color:var(--muted,#4A4F5C);line-height:1.5}' +
    '.bgs-e a{color:#1F7A45;font-weight:700}' +
    '.bgs-more{padding:12px 18px 16px;font-size:.88rem;color:var(--muted,#4A4F5C)}' +
    '.bgs-hit{outline:3px solid #A3134D;outline-offset:4px;border-radius:14px;transition:outline-color 2s}' +
    '@media (max-width:640px){.bgs{padding:10px 16px}.bgs-res{left:8px;right:8px}}';

  var idx = null, loading = null;
  function load() {
    if (idx) return Promise.resolve(idx);
    if (window.__BGS_INDEX) { idx = prep(window.__BGS_INDEX); return Promise.resolve(idx); }
    if (!loading) loading = fetch(IDX_URL).then(function (r) { return r.json(); }).then(function (d) { idx = prep(d); return idx; });
    return loading;
  }
  // d = {pages:[[slug,titulo],...], items:[[nombre,marca,tipo,precio,pagina],...]}
  function prep(d) {
    var pages = d.pages.map(function (p) { return { slug: p[0], title: p[1], n: 0, key: norm(p[1] + ' ' + p[0].replace(/-/g, ' ')) }; });
    var items = d.items.map(function (it) {
      var pg = pages[it[4]]; pg.n++;
      return { name: it[0], marca: it[1], tipo: it[2], price: it[3], page: pg,
        key: norm(it[0] + ' ' + it[1] + ' ' + it[2] + ' ' + pg.title + ' ' + pg.slug.replace(/-/g, ' ')) };
    });
    return { pages: pages, items: items };
  }
  function terms(q) {
    return norm(q).split(' ').filter(Boolean).map(function (t) {
      var s = sinonimos(t); return s ? [t].concat(s.map(norm)) : [t];
    });
  }
  function has(key, alts) {
    for (var i = 0; i < alts.length; i++) if (key.indexOf(alts[i]) > -1) return true;
    return false;
  }
  function search(q) {
    var ts = terms(q); if (!ts.length) return null;
    var cats = idx.pages.filter(function (p) { return p.n && ts.every(function (a) { return has(p.key, a); }); });
    var out = [];
    for (var i = 0; i < idx.items.length; i++) {
      var it = idx.items[i];
      if (ts.every(function (a) { return has(it.key, a); })) {
        var n = norm(it.name), sc = 0;
        ts.forEach(function (a) { if (has(n, a)) sc += 2; if (n.indexOf(a[0]) === 0) sc += 1; });
        if (cats.indexOf(it.page) > -1) sc += 3; // primero lo de la sección que coincide (ej. peluche -> Jellycat)
        out.push([sc, it]);
      }
    }
    out.sort(function (a, b) { return b[0] - a[0]; });
    return { cats: cats, items: out.map(function (x) { return x[1]; }) };
  }
  function link(it) { return CAT + '/' + it.page.slug + '?buscar=' + encodeURIComponent(it.name); }

  function mount() {
    if (document.querySelector('.bgs')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var host = document.getElementById('buscador');
    var w = document.createElement('div'); w.className = 'bgs'; w.setAttribute('role', 'search');
    w.innerHTML = '<label for="bgs-q">Buscar en el catálogo</label>' +
      '<div class="bgs-box"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>' +
      '<input id="bgs-q" type="search" autocomplete="off" enterkeyhint="search" placeholder="¿Qué buscas? Jellycat, pijama, tractor…">' +
      '<button type="button" class="bgs-x" aria-label="Borrar búsqueda" hidden>×</button></div>' +
      '<div class="bgs-res" hidden></div>';
    if (host) host.appendChild(w);
    else {
      var hd = document.querySelector('header, .topbar-wrap');
      if (hd && hd.parentNode) hd.parentNode.insertBefore(w, hd.nextSibling); else document.body.insertBefore(w, document.body.firstChild);
    }
    var inp = w.querySelector('input'), res = w.querySelector('.bgs-res'), x = w.querySelector('.bgs-x'), tm;
    function render() {
      var q = inp.value; x.hidden = !q;
      if (norm(q).length < 2) { res.hidden = true; return; }
      res.hidden = false;
      if (!idx) res.innerHTML = '<div class="bgs-e">Buscando…</div>';
      load().then(function () {
        if (inp.value !== q) return;
        var r = search(q), h = '';
        if (r.cats.length) {
          h += '<div class="bgs-h">Secciones</div><div class="bgs-cats">' + r.cats.slice(0, 6).map(function (p) {
            return '<a class="bgs-cat" href="' + CAT + '/' + p.slug + '">' + esc(p.title) + ' <span>' + p.n + '</span></a>';
          }).join('') + '</div>';
        }
        if (r.items.length) {
          h += '<div class="bgs-h">' + r.items.length + (r.items.length === 1 ? ' artículo' : ' artículos') + '</div>';
          h += r.items.slice(0, MAX).map(function (it) {
            return '<a class="bgs-it" href="' + link(it) + '"><div><div class="bgs-n">' + esc(it.name) + '</div><div class="bgs-m">' +
              esc([it.marca, it.page.title].filter(function (v, i, a) { return v && a.indexOf(v) === i; }).join(' · ')) + '</div></div><div class="bgs-p">' + money(it.price) + '</div></a>';
          }).join('');
          if (r.items.length > MAX) h += '<div class="bgs-more">Escribe más palabras para ver menos resultados.</div>';
        }
        if (!h) h = '<div class="bgs-e">No encontramos “' + esc(q) + '”. Pregúntanos por <a href="https://wa.me/526688328530?text=' +
          encodeURIComponent('Hola, estoy buscando: ' + q) + '" target="_blank" rel="noopener">WhatsApp</a>, lo conseguimos sobre pedido.</div>';
        res.innerHTML = h;
        if (window.gtag) gtag('event', 'buscar', { termino: q.slice(0, 60), resultados: r.items.length });
      }).catch(function () { res.innerHTML = '<div class="bgs-e">No se pudo cargar el buscador. Intenta de nuevo.</div>'; });
    }
    inp.addEventListener('focus', function () { load().catch(function () {}); });
    inp.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(render, 150); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var a = res.querySelector('a'); if (a && !res.hidden) { e.preventDefault(); location.href = a.href; } }
      if (e.key === 'Escape') { res.hidden = true; inp.blur(); }
    });
    x.addEventListener('click', function () { inp.value = ''; render(); inp.focus(); });
    document.addEventListener('click', function (e) { if (!w.contains(e.target)) res.hidden = true; });
  }

  // En el catálogo: al llegar desde el buscador, ir directo a la pieza y marcarla
  function irAPieza() {
    var q = new URLSearchParams(location.search).get('buscar'); if (!q) return;
    var t = norm(q), hit = null;
    document.querySelectorAll('.card').forEach(function (c) {
      var n = c.querySelector('.card-name'); if (!hit && n && norm(n.textContent) === t) hit = c;
    });
    if (!hit) return;
    if (hit.hidden) hit.hidden = false;
    setTimeout(function () {
      hit.scrollIntoView({ behavior: 'smooth', block: 'center' });
      hit.classList.add('bgs-hit');
      setTimeout(function () { hit.classList.remove('bgs-hit'); }, 4000);
    }, 300);
  }

  function start() { mount(); irAPieza(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
