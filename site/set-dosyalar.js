// "Ekibimizden yeni içerikler" bölümünde içeriğe eklenmiş PDF ve fotoğrafları gösterir.
// İçerik metnindeki "[dosya] Ad | https://...supabase.co/storage/v1/object/public/pusula-dosyalar/..." satırları dosya kartına dönüşür.
(() => {
  const box = document.getElementById('teamContent');
  if (!box) return;
  const PRE = '/storage/v1/object/public/pusula-dosyalar/';
  const RE = /^\[dosya\]\s*(.*?)\s*\|\s*(https:\/\/\S+)\s*$/;
  const css = document.createElement('style');
  css.textContent = '.pd-files{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0 4px}' +
    '.pd-file{display:inline-flex;align-items:center;gap:10px;padding:12px 16px;border-radius:12px;border:2px solid #12334c;color:#12334c;background:#fff;font-weight:700;text-decoration:none;min-height:48px}' +
    '.pd-file:hover,.pd-file:focus-visible{background:#12334c;color:#fff}' +
    '.pd-ic{display:inline-grid;place-items:center;width:30px;height:36px;border-radius:4px;background:#d93a2b;color:#fff;font-size:11px;font-weight:800;flex:none}' +
    '.pd-img{display:block;border-radius:12px;overflow:hidden;border:2px solid #dbe3ea;max-width:260px}' +
    '.pd-img img{display:block;width:100%;height:auto}' +
    '.pd-link{margin:4px 0;vertical-align:middle}' +
    '.pd-up{margin-left:16px}' +
    '.pd-new{display:inline-block;margin-right:8px;padding:3px 10px;border-radius:999px;background:#d93a2b;color:#fff;font-size:14px;font-weight:800;vertical-align:middle;letter-spacing:.02em}' +
    'article.pd-isnew{border:3px solid #d93a2b;border-radius:14px;padding:12px 16px;background:#fff7f5}' +
    '@keyframes pdYan{0%,100%{opacity:1;transform:scale(1);box-shadow:0 0 0 0 rgba(217,58,43,.55)}50%{opacity:.55;transform:scale(1.06);box-shadow:0 0 0 7px rgba(217,58,43,0)}}' +
    '.pd-new{animation:pdYan 1.1s ease-in-out infinite}' +
    '#yeniSerit{margin:18px 0 8px;background:linear-gradient(120deg,#fff4f1,#fffbea);border:3px solid #d93a2b;border-radius:20px;padding:14px 16px}' +
    '#yeniSerit.acik{display:block!important}#yeniSerit[hidden]{display:none!important}' +
    '#yeniSerit .ys-bas{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 10px}' +
    '#yeniSerit .ys-bas h2{margin:0;font-size:1.3rem;color:#9b2318}' +
    '#yeniSerit .ys-bas .pd-new{font-size:15px;padding:5px 14px}' +
    '#yeniSerit .ys-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}' +
    '#yeniSerit .ys-k,#yzPanel .ys-k{display:flex;flex-direction:column;gap:8px;background:#fff;border:2px solid #f1c1b9;border-radius:14px;padding:10px 12px;color:#1d2733;text-decoration:none;min-height:96px}' +
    '#yeniSerit .ys-k b,#yzPanel .ys-k b{font-size:1rem;line-height:1.3}' +
    '#yeniSerit .ys-k small{color:#5a6675}' +
    '#yeniSerit .ys-ac,#yzPanel .ys-ac{margin-top:auto;display:flex;gap:8px;flex-wrap:wrap}' +
    '#yeniSerit .ys-ac a,#yeniSerit .ys-ac button,#yzPanel .ys-ac a,#yzPanel .ys-ac button{font:inherit;font-weight:700;font-size:.9rem;padding:7px 12px;border-radius:10px;border:2px solid #12334c;background:#fff;color:#12334c;text-decoration:none;cursor:pointer}' +
    '#yeniSerit .ys-ac a.dolu,#yzPanel .ys-ac a.dolu{background:#d93a2b;border-color:#d93a2b;color:#fff}' +
    '@media (max-width:700px){#yeniSerit .ys-liste{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px}#yeniSerit .ys-k{flex:0 0 78%;scroll-snap-align:start}}' +
    '#yuzen{position:fixed;left:12px;right:12px;bottom:14px;z-index:60;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none}' +
    '#yuzen>*{pointer-events:auto}' +
    '#yuzen .yz-yeni{font:inherit;font-weight:800;font-size:15px;border:0;border-radius:999px;padding:11px 18px;background:#d93a2b;color:#fff;cursor:pointer;box-shadow:0 6px 18px rgba(217,58,43,.35);animation:pdYan 1.1s ease-in-out infinite}' +
    '#yuzen .yz-wa{display:inline-flex;align-items:center;gap:8px;font-weight:800;font-size:15px;border-radius:999px;padding:11px 18px;background:#25d366;color:#fff;text-decoration:none;box-shadow:0 6px 18px rgba(20,120,60,.35)}' +
    '#yuzen .yz-wa svg{width:22px;height:22px;flex:none}' +
    '#yzPanel{position:fixed;left:12px;bottom:70px;z-index:61;width:min(420px,calc(100vw - 24px));max-height:min(70vh,560px);overflow:auto;background:#fff;border:3px solid #d93a2b;border-radius:18px;box-shadow:0 18px 40px rgba(20,40,80,.25);padding:12px}' +
    '#yzPanel[hidden]{display:none}' +
    '#yzPanel .ys-liste{display:grid!important;grid-template-columns:1fr!important;gap:8px}' +
    '#yzPanel .ys-k{flex:none!important}' +
    '#yzPanel .yz-ust{display:flex;justify-content:space-between;align-items:center;margin:0 0 8px}' +
    '#yzPanel .yz-ust b{color:#9b2318;font-size:1.1rem}' +
    '#yzPanel .yz-kapat{font:inherit;border:0;background:#f3f5f8;border-radius:10px;width:38px;height:34px;cursor:pointer;font-size:18px}' +
    '@media print{#yuzen,#yzPanel{display:none!important}}' +
    '@media (max-width:520px){#yuzen .yz-wa span{display:none}#yuzen .yz-wa{padding:12px}#yuzen .yz-yeni{font-size:14px;padding:10px 14px}}' +
    '@media (prefers-reduced-motion:reduce){.pd-new,#yuzen .yz-yeni{animation:none}}';
  document.head.append(css);

  // Metindeki internet adreslerini tıklanabilir "Aç" düğmesine çevirir.
  function linkify(a, p) {
    const text = p.textContent, re = /https?:\/\/[^\s<>"]+[^\s<>".,;:!?)]/g;
    const out = [];
    let last = 0, m;
    while ((m = re.exec(text))) {
      out.push(text.slice(last, m.index));
      const l = document.createElement('a');
      l.href = m[0]; l.target = '_blank'; l.rel = 'noopener'; l.className = 'pd-file pd-link'; l.textContent = 'Aç ↗';
      const h = a.querySelector('h3');
      l.setAttribute('aria-label', (h ? h.textContent.replace(/^Yeni eklendi/, '') + ': ' : '') + 'Aç (yeni sekme), ' + l.hostname);
      out.push(l);
      last = m.index + m[0].length;
    }
    if (!out.length) return;
    out.push(text.slice(last));
    p.replaceChildren(...out);
  }

  function enhance(a) {
    if (a.dataset.dosya) return;
    a.dataset.dosya = '1';
    const p = a.querySelector('p');
    if (!p) return;
    const files = [], rest = [];
    let isNew = false;
    for (const line of p.textContent.split('\n')) {
      const m = line.match(RE);
      if (m && m[2].includes(PRE)) files.push({ name: m[1] || 'Dosya', url: m[2] });
      else if (/^\s*\[yeni\]\s*$/i.test(line)) isNew = true;
      else rest.push(line);
    }
    if (isNew) {
      const h = a.querySelector('h3');
      const b = document.createElement('span'); b.className = 'pd-new'; b.textContent = 'Yeni eklendi';
      if (h) h.prepend(b);
      a.classList.add('pd-isnew');
      // Yeni içerikleri en üste al; kendi aralarındaki sırayı (en yeni üstte) koru
      const ilk = a.parentElement && [...a.parentElement.children].find(x => x !== a && !x.classList.contains('pd-isnew'));
      if (ilk && (ilk.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING)) ilk.before(a);
    }
    if (!files.length && !isNew) { linkify(a, p); return; }
    p.textContent = rest.join('\n').trim();
    if (!p.textContent) p.hidden = true;
    linkify(a, p);
    const wrap = document.createElement('div');
    wrap.className = 'pd-files';
    for (const f of files) {
      const link = document.createElement('a');
      link.href = f.url; link.target = '_blank'; link.rel = 'noopener';
      if (/\.pdf$/i.test(f.url)) {
        link.className = 'pd-file';
        const ic = document.createElement('span'); ic.className = 'pd-ic'; ic.textContent = 'PDF'; ic.setAttribute('aria-hidden', 'true');
        const t = document.createElement('span'); t.textContent = f.name + ' · Aç';
        link.append(ic, t);
        link.setAttribute('aria-label', f.name + ' PDF dosyasını aç');
      } else {
        link.className = 'pd-img';
        const img = document.createElement('img'); img.src = f.url; img.alt = f.name; img.loading = 'lazy';
        link.append(img);
      }
      wrap.append(link);
    }
    a.append(wrap);
  }
  // Ana sayfanın üstünde "Yeni eklenenler" şeridi: en yeni 6 içerik, yanıp sönen rozetle
  function serit() {
    const yeni = [...box.querySelectorAll('article.pd-isnew')].slice(0, 15);
    let sr = document.getElementById('yeniSerit');
    if (!yeni.length) { if (sr) sr.remove(); return; }
    const hero = document.querySelector('main .hero');
    if (!sr) {
      sr = document.createElement('section'); sr.id = 'yeniSerit'; sr.setAttribute('aria-label', 'Yeni eklenen içerikler');
      if (hero) hero.after(sr); else (document.querySelector('main') || document.body).prepend(sr);
      if (hero) { const gor = () => { const ac = !document.documentElement.classList.contains('duzen') || hero.classList.contains('acik'); sr.classList.toggle('acik', ac); sr.hidden = !ac; }; new MutationObserver(gor).observe(hero, { attributes: true, attributeFilter: ['class'] }); gor(); }
    }
    const bas = document.createElement('div'); bas.className = 'ys-bas';
    const rz = document.createElement('span'); rz.className = 'pd-new'; rz.textContent = 'YENİ EKLENDİ';
    const h2 = document.createElement('h2'); h2.textContent = 'Yeni eklenenler';
    bas.append(rz, h2);
    sr.replaceChildren(bas, kartlar(yeni));
    yuzen(yeni);
  }
  function kartlar(yeni, kapat) {
    const ls = document.createElement('div'); ls.className = 'ys-liste';
    for (const a of yeni) {
      const h = a.querySelector('h3');
      const ad = (h ? h.textContent : '').replace(/^Yeni eklendi/, '').replace(/^[^·]*·\s*/, '').trim();
      const k = document.createElement('div'); k.className = 'ys-k';
      const b = document.createElement('b'); b.textContent = ad;
      const ac = document.createElement('div'); ac.className = 'ys-ac';
      const ilk = a.querySelector('a.pd-link, a.pd-file');
      if (ilk) { const l = document.createElement('a'); l.className = 'dolu'; l.href = ilk.href; l.target = '_blank'; l.rel = 'noopener'; l.textContent = 'Aç ↗'; l.setAttribute('aria-label', ad + ': aç (yeni sekme)'); ac.append(l); }
      const g = document.createElement('button'); g.type = 'button'; g.textContent = 'Ayrıntı';
      g.onclick = () => { if (kapat) kapat(); if (location.hash && location.hash !== '#' && location.hash !== '#ana' && document.documentElement.classList.contains('duzen')) { location.hash = '#ana'; setTimeout(() => a.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350); return; } a.scrollIntoView({ behavior: 'smooth', block: 'start' }); a.animate && a.animate([{ boxShadow: '0 0 0 6px #ffd54a' }, { boxShadow: '0 0 0 0 transparent' }], { duration: 1600 }); };
      ac.append(g);
      k.append(b, ac); ls.append(k);
    }
    return ls;
  }
  // Her sayfada görünen yüzen düğmeler: yanıp sönen "Yeni eklendi" ve "WhatsApp ile ulaşın"
  const WA = '905076376574';
  function yuzen(yeni) {
    let y = document.getElementById('yuzen');
    if (!y) {
      y = document.createElement('div'); y.id = 'yuzen';
      const yb = document.createElement('button'); yb.type = 'button'; yb.className = 'yz-yeni'; yb.setAttribute('aria-expanded', 'false'); yb.setAttribute('aria-controls', 'yzPanel');
      const wa = document.createElement('a'); wa.className = 'yz-wa'; wa.target = '_blank'; wa.rel = 'noopener';
      wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Merhaba Elif Hocam, Öğrenme Pusulası sitesinden yazıyorum.');
      wa.setAttribute('aria-label', 'WhatsApp ile ulaşın');
      wa.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1c1.9 1.1 4 1.6 6.1 1.6 7 0 12.7-5.6 12.7-12.6S23 3 16 3zm0 23.1c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1 1.2 1.3-4-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.6C5.4 9.8 10.2 5.1 16 5.1s10.6 4.7 10.6 10.5S21.8 26.1 16 26.1zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6-.1-.2-.7-1.7-1-2.3-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg><span>WhatsApp ile ulaşın</span>';
      const pn = document.createElement('div'); pn.id = 'yzPanel'; pn.hidden = true; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Yeni eklenenler');
      const kapat = () => { pn.hidden = true; yb.setAttribute('aria-expanded', 'false'); };
      yb.onclick = () => { pn.hidden = !pn.hidden; yb.setAttribute('aria-expanded', String(!pn.hidden)); };
      document.addEventListener('keydown', e => { if (e.key === 'Escape') kapat(); });
      document.addEventListener('click', e => { if (!pn.hidden && !pn.contains(e.target) && e.target !== yb) kapat(); });
      y.append(yb, wa); document.body.append(y, pn);
      y.kapat = kapat;
    }
    const yb = y.querySelector('.yz-yeni'), pn = document.getElementById('yzPanel');
    yb.textContent = '🆕 Yeni eklendi (' + yeni.length + ')';
    const ust = document.createElement('div'); ust.className = 'yz-ust';
    const bb = document.createElement('b'); bb.textContent = 'Yeni eklenenler';
    const kp = document.createElement('button'); kp.type = 'button'; kp.className = 'yz-kapat'; kp.textContent = '✕'; kp.setAttribute('aria-label', 'Kapat'); kp.onclick = y.kapat;
    ust.append(bb, kp);
    pn.replaceChildren(ust, kartlar(yeni, y.kapat));
  }
  const run = () => { box.querySelectorAll('article').forEach(enhance); serit(); };
  new MutationObserver(run).observe(box, { childList: true });
  run();

  const adm = box.parentElement && box.parentElement.querySelector('a[href="/admin.html"]');
  if (adm && !document.querySelector('a[href="/dosya-yukle.html"]')) {
    const l = document.createElement('a');
    l.href = '/dosya-yukle.html'; l.className = 'pd-up'; l.textContent = 'PDF veya fotoğraf yükle';
    adm.after(l);
  }
})();