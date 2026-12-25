// "Öneri ve sohbet" düğmesi: ziyaretçiler öneri/soru yazar, yalnızca yöneticinin ONAYLADIĞI gönderiler herkese görünür.
// Onay bekleyen gönderiler veritabanı güvenlik kuralları gereği ziyaretçilere hiç gönderilmez.
(() => {
  if (document.getElementById('sohbetDugme')) return;
  const css = document.createElement('style');
  css.textContent = `
#sohbetDugme{position:fixed;right:12px;bottom:84px;z-index:62;display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:10px 16px;border:0;border-radius:999px;background:#12334c;color:#fff;font:700 16px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 8px 22px rgba(18,51,76,.35);cursor:pointer}
#sohbetDugme:focus-visible,#sohbetPanel :focus-visible{outline:3px solid #f2b705;outline-offset:2px}
#sohbetDugme span.y{display:inline}
#sohbetPanel{position:fixed;right:12px;bottom:146px;z-index:63;width:min(440px,calc(100vw - 24px));max-height:min(74vh,640px);display:flex;flex-direction:column;background:#fff;border:3px solid #12334c;border-radius:20px;box-shadow:0 20px 44px rgba(18,51,76,.3);font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#12334c;overflow:hidden}
#sohbetPanel[hidden]{display:none}
#sohbetPanel header{display:flex;align-items:center;gap:8px;padding:12px 14px;background:#eef6f8;border-bottom:1px solid #d6e2ea}
#sohbetPanel header b{flex:1;font-size:18px}
#sohbetPanel header button{border:0;background:#fff;border-radius:10px;min-width:40px;min-height:40px;font-size:18px;cursor:pointer;color:#12334c}
#sohbetPanel .sk{display:flex;gap:6px;padding:10px 14px 0}
#sohbetPanel .sk button{flex:1;min-height:42px;border-radius:12px;border:2px solid #12334c;background:#fff;color:#12334c;font:inherit;font-weight:700;cursor:pointer}
#sohbetPanel .sk button[aria-pressed=true]{background:#12334c;color:#fff}
#sohbetPanel .ic{overflow:auto;padding:12px 14px 14px;flex:1}
#sohbetPanel .msj{background:#f6f9fb;border-radius:14px;padding:10px 12px;margin:0 0 10px}
#sohbetPanel .msj .ust{font-size:13.5px;color:#5a6675;margin-bottom:4px}
#sohbetPanel .msj .ust b{color:#12334c}
#sohbetPanel .msj p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
#sohbetPanel .yanit{margin-top:8px;border-left:4px solid #17803d;background:#eaf7ef;border-radius:8px;padding:6px 10px;font-size:15px}
#sohbetPanel .yanit b{color:#17663a}
#sohbetPanel label{display:block;font-weight:700;margin:10px 0 4px}
#sohbetPanel input[type=text],#sohbetPanel select,#sohbetPanel textarea{width:100%;box-sizing:border-box;font:inherit;padding:10px;border:2px solid #c9d6df;border-radius:12px;background:#fff;color:inherit}
#sohbetPanel .iki{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#sohbetPanel .kv{display:flex;gap:8px;align-items:flex-start;font-weight:400;font-size:14.5px}
#sohbetPanel .kv input{width:22px;height:22px;flex:none;margin-top:1px}
#sohbetPanel .gonder{width:100%;margin-top:12px;min-height:50px;border:0;border-radius:14px;background:#17803d;color:#fff;font:inherit;font-weight:800;font-size:17px;cursor:pointer}
#sohbetPanel .gonder:disabled{opacity:.5}
#sohbetPanel .durum{min-height:1.4em;font-weight:700;margin-top:8px}
#sohbetPanel .ok{color:#17663a}#sohbetPanel .hata{color:#b3261e}
#sohbetPanel .not{font-size:13.5px;color:#5a6675}
#sohbetPanel .bos{color:#5a6675;text-align:center;padding:16px 4px}
#sohbetPanel .tuzak{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
@media (max-width:520px){#sohbetDugme span.y{display:none}#sohbetDugme{padding:10px 14px}#sohbetPanel{bottom:146px;max-height:68vh}}
@media print{#sohbetDugme,#sohbetPanel{display:none!important}}`;
  document.head.append(css);

  const el = (t, p, ...k) => { const e = document.createElement(t); Object.entries(p || {}).forEach(([a, v]) => { if (v == null || v === false) return; if (a === 'class') e.className = v; else if (a.startsWith('on')) e.addEventListener(a.slice(2), v); else e.setAttribute(a, v === true ? '' : v); }); k.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const dugme = el('button', { id: 'sohbetDugme', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'sohbetPanel' }, '💬', el('span', { class: 'y' }, 'Öneri yaz'));
  const ic = el('div', { class: 'ic' });
  const sL = el('button', { type: 'button', 'aria-pressed': 'true' }, 'Paylaşılanlar'), sY = el('button', { type: 'button', 'aria-pressed': 'false' }, '✍️ Öneri yaz');
  const panel = el('section', { id: 'sohbetPanel', hidden: true, role: 'dialog', 'aria-label': 'Öneri ve sohbet' },
    el('header', {}, el('b', {}, '💬 Öneri ve sohbet'), el('button', { type: 'button', 'aria-label': 'Kapat', onclick: () => ac(false) }, '✕')),
    el('div', { class: 'sk' }, sL, sY), ic);
  document.body.append(dugme, panel);
  const ac = (v) => { const w = document.getElementById('waMenu'); if (w && v) w.hidden = true; panel.hidden = !v; dugme.setAttribute('aria-expanded', String(v)); if (v) liste(); };
  dugme.onclick = () => ac(panel.hidden);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { ac(false); dugme.focus(); } });
  sL.onclick = () => liste(); sY.onclick = () => form();
  const sekme = (k) => { sL.setAttribute('aria-pressed', String(k === 'l')); sY.setAttribute('aria-pressed', String(k === 'y')); };

  let cfg = null;
  const ayar = async () => { if (cfg) return cfg; const r = await fetch('/api/content?config=1'); if (!r.ok) throw Error('Bağlantı kurulamadı.'); const j = await r.json(); cfg = { url: String(j.url || '').replace(/\/+$/, ''), key: j.key }; return cfg; };
  const tarih = t => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  async function liste() {
    sekme('l'); ic.replaceChildren(el('p', { class: 'bos' }, 'Yükleniyor…'));
    try {
      const c = await ayar();
      const r = await fetch(c.url + '/rest/v1/pusula_oneriler?select=id,ad,rol,tur,metin,yanit,created_at&onayli=eq.true&order=created_at.desc&limit=100', { headers: { apikey: c.key } });
      if (!r.ok) throw Error(); const rows = await r.json();
      ic.replaceChildren(el('p', { class: 'not', style: 'margin-top:0' }, 'Ziyaretçilerimizin onaylanan önerileri ve yanıtlarımız. Siz de yazabilirsiniz; mesajınız onaylandıktan sonra burada görünür.'),
        el('button', { type: 'button', class: 'gonder', style: 'margin:0 0 12px', onclick: form }, '✍️ Öneri veya soru yaz'),
        ...(rows.length ? rows.map(x => el('article', { class: 'msj' }, el('div', { class: 'ust' }, el('b', {}, x.ad), ' · ' + x.rol + ' · ' + x.tur + ' · ' + tarih(x.created_at)), el('p', {}, x.metin),
          x.yanit ? el('div', { class: 'yanit' }, el('b', {}, 'Öğrenme Pusulası: '), x.yanit) : null)) : [el('p', { class: 'bos' }, 'Henüz yayımlanmış bir öneri yok. İlk öneriyi siz yazın!')]));
    } catch (_) { ic.replaceChildren(el('p', { class: 'bos' }, 'Öneriler şu anda yüklenemedi. Biraz sonra tekrar deneyin.')); }
  }

  function form() {
    sekme('y');
    const ad = el('input', { type: 'text', id: 'snAd', maxlength: '40', placeholder: 'Adınız veya takma ad (isteğe bağlı)', autocomplete: 'off' });
    const rol = el('select', { id: 'snRol' }, ['Öğretmen', 'Veli', 'Öğrenci', 'Diğer'].map(x => el('option', {}, x)));
    const tur = el('select', { id: 'snTur' }, ['Öneri', 'Soru', 'Teşekkür', 'Hata bildirimi'].map(x => el('option', {}, x)));
    const metin = el('textarea', { id: 'snMetin', rows: '5', maxlength: '1000', placeholder: 'Önerinizi, sorunuzu veya istediğiniz materyali yazın…', required: true });
    const say = el('span', { class: 'not' }, '0 / 1000'); metin.addEventListener('input', () => say.textContent = metin.value.length + ' / 1000');
    const kv = el('input', { type: 'checkbox', id: 'snKv' });
    const tuzak = el('input', { type: 'text', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    const durum = el('p', { class: 'durum', role: 'status', 'aria-live': 'polite' });
    const gonder = el('button', { type: 'submit', class: 'gonder' }, 'Gönder');
    const f = el('form', {}, el('p', { class: 'not', style: 'margin-top:0' }, 'Mesajınız önce ekibimizce okunur; onaylanırsa adınızla birlikte herkese açık görünür. E-posta veya telefon istemiyoruz.'),
      el('label', { for: 'snAd' }, 'Ad'), ad,
      el('div', { class: 'iki' }, el('div', {}, el('label', { for: 'snRol' }, 'Ben bir'), rol), el('div', {}, el('label', { for: 'snTur' }, 'Konu'), tur)),
      el('label', { for: 'snMetin' }, 'Mesajınız'), metin, say,
      el('label', { class: 'kv', for: 'snKv' }, kv, el('span', {}, 'Mesajımda öğrenci adı, fotoğraf, telefon, adres gibi kişisel bilgi yok.')),
      el('div', { class: 'tuzak' }, el('label', {}, 'Bu alanı boş bırakın', tuzak)), gonder, durum,
      el('button', { type: 'button', class: 'gonder', style: 'background:#fff;color:#12334c;border:2px solid #12334c', onclick: liste }, '← Paylaşılanlara dön'));
    f.onsubmit = async e => {
      e.preventDefault(); durum.className = 'durum';
      const m = metin.value.trim();
      if (tuzak.value) return;
      if (m.length < 3) { durum.textContent = 'Lütfen mesajınızı yazın.'; durum.classList.add('hata'); metin.focus(); return; }
      if (!kv.checked) { durum.textContent = 'Kişisel bilgi olmadığını onaylayan kutuyu işaretleyin.'; durum.classList.add('hata'); return; }
      if (/(\+?90\s?)?0?5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}|[\w.+-]+@[\w-]+\.[\w.]+/.test(m)) { durum.textContent = 'Lütfen telefon numarası veya e-posta yazmayın.'; durum.classList.add('hata'); return; }
      try { const son = +localStorage.getItem('pusulaOneriSon') || 0; if (Date.now() - son < 60000) { durum.textContent = 'Yeni bir mesaj için lütfen bir dakika bekleyin.'; durum.classList.add('hata'); return; } } catch (_) {}
      gonder.disabled = true; durum.textContent = 'Gönderiliyor…';
      try {
        const c = await ayar();
        const r = await fetch(c.url + '/rest/v1/pusula_oneriler', { method: 'POST', headers: { apikey: c.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ ad: ad.value.trim().slice(0, 40) || 'Ziyaretçi', rol: rol.value, tur: tur.value, metin: m.slice(0, 1000) }) });
        if (!r.ok) { const t = await r.text(); throw Error(/çok fazla/.test(t) ? 'Şu anda çok fazla gönderi var. Lütfen biraz sonra deneyin.' : 'Gönderilemedi. Lütfen tekrar deneyin.'); }
        try { localStorage.setItem('pusulaOneriSon', String(Date.now())); } catch (_) {}
        f.replaceChildren(el('p', { class: 'durum ok', style: 'font-size:18px' }, '🌟 Teşekkürler! Mesajınız bize ulaştı.'), el('p', {}, 'Ekibimiz okuduktan sonra onaylanırsa “Paylaşılanlar” bölümünde görünecek.'), el('button', { type: 'button', class: 'gonder', onclick: liste }, 'Paylaşılanları gör'));
      } catch (err) { durum.textContent = err.message; durum.classList.add('hata'); gonder.disabled = false; }
    };
    ic.replaceChildren(f); setTimeout(() => metin.focus(), 50);
  }
})();

// WhatsApp düğmesi: Elif Yıldıztepe ve Yusuf Kaya arasında seçim
(() => {
  const KISI = [['Elif Yıldıztepe', '905076376574', 'Merhaba Elif Hocam, Öğrenme Pusulası sitesinden yazıyorum.'], ['Yusuf Kaya', '905378768725', 'Merhaba Yusuf Hocam, Öğrenme Pusulası sitesinden yazıyorum.']];
  const st = document.createElement('style');
  st.textContent = '#waMenu{position:fixed;right:12px;bottom:146px;z-index:64;background:#fff;border:3px solid #1ea952;border-radius:18px;box-shadow:0 18px 40px rgba(0,0,0,.25);padding:10px;width:min(300px,calc(100vw - 24px));font:16px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#12334c}#waMenu[hidden]{display:none}#waMenu b{display:block;padding:4px 6px 8px}#waMenu a{display:flex;align-items:center;gap:10px;padding:12px;border-radius:12px;text-decoration:none;color:#12334c;font-weight:700;background:#effaf3;margin-top:6px;min-height:48px}#waMenu a:hover,#waMenu a:focus-visible{background:#d5f2df;outline:3px solid #f2b705}#waMenu a span{font-size:22px}';
  document.head.append(st);
  const m = document.createElement('div'); m.id = 'waMenu'; m.hidden = true; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'WhatsApp ile kime yazmak istersiniz?');
  const b = document.createElement('b'); b.textContent = 'WhatsApp ile kime yazmak istersiniz?'; m.append(b);
  KISI.forEach(([ad, no, msj]) => { const a = document.createElement('a'); a.href = 'https://wa.me/' + no + '?text=' + encodeURIComponent(msj); a.target = '_blank'; a.rel = 'noopener'; const i = document.createElement('span'); i.textContent = '💬'; i.setAttribute('aria-hidden', 'true'); a.append(i, ad); a.onclick = () => { m.hidden = true; }; m.append(a); });
  document.body.append(m);
  const bagla = () => { document.querySelectorAll('a.yz-wa:not([data-menu])').forEach(w => { w.dataset.menu = '1'; w.setAttribute('aria-haspopup', 'true'); w.addEventListener('click', e => { e.preventDefault(); const p = document.getElementById('sohbetPanel'); if (p) p.hidden = true; m.hidden = !m.hidden; if (!m.hidden) m.querySelector('a').focus(); }); }); };
  bagla(); new MutationObserver(bagla).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', e => { if (!m.hidden && !e.target.closest('#waMenu, a.yz-wa')) m.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') m.hidden = true; });
})();
