// Ana sayfada "Öğretmenlerimizden paylaşımlar": yalnızca ana yöneticinin ONAYLADIĞI dosyalar gösterilir.
// Onaysız dosyalar veritabanı güvenlik kuralları gereği ziyaretçiye hiç gönderilmez.
// Etkileşimli oyunlar (HTML) site içindeki oynatıcıda (/etkinlik.html?p=...) açılır.
(() => {
  // Google girişi ana sayfaya dönerse, girişi başlatan sayfaya (öğretmen paneli) geri gönder
  try { const d = localStorage.getItem('pusulaDon'); if (d && /access_token=|[?&]code=/.test(location.hash + location.search) && location.pathname === '/' && /^\/[a-z-]+\.html$/.test(d)) { localStorage.removeItem('pusulaDon'); location.replace(d + location.search + location.hash); return; } } catch (_) {}
  // Yönetici bağlantısının yanına öğretmen paylaşım paneli bağlantısı
  const panelBag = () => { const adm = document.querySelector('a[href="/admin.html"]'); if (adm && !document.querySelector('a[href="/paylas.html"]')) { const l = document.createElement('a'); l.href = '/paylas.html'; l.textContent = 'Öğretmen paylaşım paneli'; l.style.marginLeft = '16px'; adm.parentNode.insertBefore(l, adm.nextSibling); } };
  setTimeout(panelBag, 1500);
  const KOVA = 'ogretmen-paylasimlari';
  const css = document.createElement('style');
  css.textContent = '#ogrPay{margin:0 0 22px}#ogrPay h2{margin:0 0 6px}#ogrPay .op-f{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}' +
    '#ogrPay select{font:inherit;padding:8px 10px;border-radius:10px;border:2px solid #c9d6df;background:#fff}' +
    '#ogrPay .op-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}' +
    '#ogrPay .op-k{background:#fff;border:2px solid #dbe6ee;border-radius:14px;overflow:hidden;display:flex;flex-direction:column}' +
    '#ogrPay .op-r{aspect-ratio:4/3;background:#f3f6f9;display:grid;place-items:center;overflow:hidden}#ogrPay .op-r img{width:100%;height:100%;object-fit:cover}' +
    '#ogrPay .op-r span{width:64px;height:80px;border-radius:8px;background:#d93a2b;color:#fff;display:grid;place-items:center;font-weight:800}' +
    '#ogrPay .op-r span.oyun{width:auto;height:auto;padding:14px 18px;border-radius:14px;background:#1f8a5b;font-size:20px;text-align:center;line-height:1.2}' +
    '#ogrPay .op-i{padding:10px 12px;display:flex;flex-direction:column;gap:4px;flex:1}#ogrPay .op-i b{line-height:1.3}#ogrPay .op-i small{color:#5a6675}' +
    '#ogrPay .op-a{display:flex;gap:6px;margin-top:auto;padding-top:6px;flex-wrap:wrap}#ogrPay .op-a a{font-weight:700;font-size:14px;padding:7px 12px;border-radius:10px;border:2px solid #12334c;color:#12334c;text-decoration:none;background:#fff}#ogrPay .op-a a.d{background:#12334c;color:#fff}';
  document.head.append(css);
  const dosyaAdi = (x, ek) => x.title.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 60) + ek;
  async function basla() {
    const box = document.getElementById('teamContent'); if (!box) return;
    let cfg; try { const r = await fetch('/api/content?config=1'); if (!r.ok) return; cfg = await r.json(); } catch (_) { return; }
    const base = String(cfg.url || '').replace(/\/+$/, ''), h = { apikey: cfg.key };
    let rows = [];
    try { const r = await fetch(base + '/rest/v1/pusula_paylasimlar?select=id,title,description,file_path,category,sinif,ogretmen,dosya_turu,created_at&approved=eq.true&order=created_at.desc&limit=60', { headers: h }); if (!r.ok) return; rows = await r.json(); } catch (_) { return; }
    if (!Array.isArray(rows) || !rows.length) return;
    let urls = {};
    try { const r = await fetch(base + '/storage/v1/object/sign/' + KOVA, { method: 'POST', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 21600, paths: rows.map(x => x.file_path) }) });
      const j = await r.json(); (j || []).forEach(x => { if (x.signedURL) urls[x.path] = base + '/storage/v1' + x.signedURL; }); } catch (_) {}
    rows = rows.filter(x => urls[x.file_path]); if (!rows.length) return;
    const sec = document.createElement('div'); sec.id = 'ogrPay';
    const h2 = document.createElement('h2'); h2.textContent = 'Öğretmenlerimizden paylaşımlar';
    const f = document.createElement('div'); f.className = 'op-f';
    const sel = (ad, vals) => { const s = document.createElement('select'); s.setAttribute('aria-label', ad); s.append(new Option(ad + ': hepsi', '')); [...new Set(vals)].forEach(v => s.append(new Option(v, v))); return s; };
    const sS = sel('Sınıf', rows.map(x => x.sinif)), sK = sel('Kategori', rows.map(x => x.category)); f.append(sS, sK);
    const l = document.createElement('div'); l.className = 'op-l';
    const ciz = () => { l.replaceChildren(...rows.filter(x => (!sS.value || x.sinif === sS.value) && (!sK.value || x.category === sK.value)).map(x => {
      const u = urls[x.file_path], k = document.createElement('article'); k.className = 'op-k';
      const oyun = x.dosya_turu === 'text/html';
      const r = document.createElement('div'); r.className = 'op-r';
      if (/^image\//.test(x.dosya_turu)) { const im = document.createElement('img'); im.src = u; im.alt = x.title; im.loading = 'lazy'; r.append(im); }
      else { const s = document.createElement('span'); if (oyun) { s.className = 'oyun'; s.textContent = '🎮 Etkileşimli oyun'; } else s.textContent = 'PDF'; r.append(s); }
      const i = document.createElement('div'); i.className = 'op-i';
      const b = document.createElement('b'); b.textContent = x.title;
      const m = document.createElement('small'); m.textContent = [x.ogretmen, x.sinif, x.category].filter(Boolean).join(' · ');
      i.append(b, m);
      if (x.description) { const d = document.createElement('small'); d.textContent = x.description.slice(0, 160); i.append(d); }
      const a = document.createElement('div'); a.className = 'op-a';
      const g = document.createElement('a'); g.className = 'd';
      if (oyun) { g.href = '/etkinlik.html?p=' + encodeURIComponent(x.id); g.textContent = '▶ Sitede aç'; }
      else { g.href = u; g.target = '_blank'; g.rel = 'noopener'; g.textContent = 'Görüntüle'; }
      const ind = document.createElement('a'); ind.href = u + '&download=' + encodeURIComponent(dosyaAdi(x, oyun ? '.html' : /pdf/.test(x.dosya_turu) ? '.pdf' : '.jpg')); ind.textContent = oyun ? 'İnternetsiz indir' : 'İndir';
      a.append(g, ind); i.append(a); k.append(r, i); return k; })); };
    sS.onchange = sK.onchange = ciz; ciz();
    sec.append(h2, f, l); box.before(sec);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
