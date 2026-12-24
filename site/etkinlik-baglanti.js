// Sitedeki eski claude.ai etkinlik bağlantılarını site içi etkinlik sayfasına çevirir (Claude hesabı gerekmez).
(() => {
  // Google girişi ana sayfaya dönerse, girişi başlatan sayfaya (ör. öğretmen paneli) geri gönder
  try { const d = localStorage.getItem('pusulaDon'); if (d && /access_token=|[?&]code=/.test(location.hash + location.search) && location.pathname === '/' && /^\/[a-z-]+\.html$/.test(d)) { localStorage.removeItem('pusulaDon'); location.replace(d + location.search + location.hash); return; } } catch (_) {}
  const ic = /^https?:\/\/(ogrenme-?pusulasi\.vercel\.app)(\/etkinlik\.html\?[^#\s]*(#.*)?)$/;
  function cevir(a) {
    if (a.dataset.etk) return; a.dataset.etk = '1';
    const h = a.getAttribute('href') || '';
    let yeni = window.etkinlikAdresi ? window.etkinlikAdresi(h) : null;
    const m = !yeni && h.match(ic); if (m) yeni = m[2];
    if (!yeni) return;
    a.setAttribute('href', yeni); a.removeAttribute('target'); a.removeAttribute('rel');
    const al = a.getAttribute('aria-label'); if (al) a.setAttribute('aria-label', al.replace(/\s*\(yeni sekme\)[^,]*,?.*$/, '').replace(/aç \(yeni sekme\)/i, 'aç'));
    if (/A[çc]\s*↗/.test(a.textContent)) a.textContent = 'Etkinliği aç ▶';
  }
  const tara = () => document.querySelectorAll('a[href*="claude.ai/"],a[href*="/etkinlik.html?"]').forEach(cevir);
  new MutationObserver(tara).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tara); else tara();
})();
