// Öğrenme Pusulası – her telefonda aynı Türkçe ses.
// Etkinlikler konuşmak için tarayıcının sesini (speechSynthesis) kullanır. Bazı telefonlarda Türkçe ses
// yüklü değildir ya da tarayıcı (WhatsApp/Instagram içi tarayıcılar vb.) hiç konuşmaz. Bu betik, önceden
// hazırlanmış ses kayıtları varsa onları çalar; yoksa telefonun kendi sesine geri döner.
(() => {
  'use strict';
  if (window.__pusulaSes) return; window.__pusulaSes = true;
  const KOK = '/ses/';
  const N = window.speechSynthesis || null;
  const nSpeak = N && N.speak ? N.speak.bind(N) : null, nCancel = N && N.cancel ? N.cancel.bind(N) : null;
  let liste = null;
  const hazir = fetch(KOK + 'liste.json', { cache: 'force-cache' }).then(r => r.ok ? r.json() : []).then(a => { liste = new Set(a); }).catch(() => { liste = new Set(); });

  const temizle = s => String(s || '').normalize('NFC').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{25A0}-\u{25FF}]/gu, ' ');
  const anahtar = s => temizle(s).toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const parcala = s => temizle(s).split(/(?<=[.!?…:;])\s+|\n+/).map(x => x.replace(/\s+/g, ' ').trim()).filter(x => anahtar(x));
  const ozet = async s => { const b = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12); };

  const ses = new Audio(); ses.preload = 'auto';
  // iPhone/Android: ilk dokunuşta ses çalmaya izin al
  const ac = () => { try { ses.muted = true; const p = ses.play(); if (p && p.then) p.then(() => { ses.pause(); ses.muted = false; }).catch(() => { ses.muted = false; }); } catch (_) {} };
  ['pointerdown', 'touchstart', 'keydown'].forEach(t => addEventListener(t, function f() { ses.src = ses.src || (KOK + 'sessiz.mp3'); ac(); removeEventListener(t, f, true); }, true));

  let nesil = 0, aktif = null, konusuyor = false;
  const tarayiciSesiVar = () => { try { const v = N.getVoices(); return !v.length || v.some(x => /^tr/i.test(x.lang)); } catch (_) { return true; } };
  const ate = (u, tur) => { try { u.dispatchEvent(new Event(tur)); } catch (_) { try { u['on' + tur] && u['on' + tur]({ type: tur }); } catch (_) {} } };
  function bitir(tur) { const u = aktif; aktif = null; konusuyor = false; if (u) ate(u, tur); }
  function cal(dosya, hiz, n) {
    return new Promise(ok => {
      if (n !== nesil) return ok(false);
      ses.src = KOK + dosya + '.mp3'; ses.playbackRate = hiz;
      const son = v => { ses.onended = ses.onerror = null; ok(v); };
      ses.onended = () => son(true); ses.onerror = () => son(false);
      const p = ses.play(); if (p && p.catch) p.catch(() => son(false));
    });
  }
  async function speak(u) {
    const n = ++nesil; try { ses.pause(); } catch (_) {}
    if (aktif) bitir('error');
    const metin = u && u.text != null ? String(u.text) : '';
    if (!liste) { try { await Promise.race([hazir, new Promise(r => setTimeout(r, 1500))]); } catch (_) {} }
    if (n !== nesil) return;
    const parca = parcala(metin); let dosya = [];
    if (liste && parca.length) for (const p of parca) { const h = await ozet(anahtar(p)); if (liste.has(h)) dosya.push(h); }
    if (n !== nesil) return;
    if (dosya.length !== parca.length) {
      // Kaydı olmayan bir parça var: telefonun kendi sesi varsa onu kullan; yoksa kaydı olan parçaları çal
      if (nSpeak && tarayiciSesiVar()) { try { nSpeak(u); return; } catch (_) {} }
      if (!dosya.length) { aktif = u; ate(u, 'start'); setTimeout(() => { if (n === nesil && aktif === u) bitir('end'); }, 60); return; }
    }
    aktif = u; konusuyor = true; ate(u, 'start');
    const hiz = Math.min(1.3, Math.max(0.7, (Number(u.rate) || 1) / 0.9));
    for (const d of dosya) { const ok = await cal(d, hiz, n); if (n !== nesil) return; if (!ok) { // kayıt çalınamadıysa telefonun sesiyle dene
        if (nSpeak && aktif === u) { aktif = null; konusuyor = false; try { nSpeak(u); } catch (_) { ate(u, 'error'); } } else bitir('error'); return; } }
    if (n === nesil) bitir('end');
  }
  function cancel() { nesil++; try { ses.pause(); } catch (_) {} if (aktif) bitir('error'); if (nCancel) try { nCancel(); } catch (_) {} }

  if (N) {
    try { N.speak = speak; N.cancel = cancel; } catch (_) {}
  } else {
    // Tarayıcıda hiç konuşma yoksa (bazı uygulama içi tarayıcılar) yerine geçen basit bir sürüm
    class Soz extends EventTarget { constructor(t) { super(); this.text = t || ''; this.lang = 'tr-TR'; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null; ['start', 'end', 'error', 'boundary', 'pause', 'resume', 'mark'].forEach(e => { this['on' + e] = null; this.addEventListener(e, ev => { const f = this['on' + e]; if (typeof f === 'function') f.call(this, ev); }); }); } }
    const yedek = { speak, cancel, pause() {}, resume() {}, getVoices: () => [], get speaking() { return konusuyor; }, get pending() { return false; }, get paused() { return false; }, onvoiceschanged: null, addEventListener() {}, removeEventListener() {} };
    try { Object.defineProperty(window, 'speechSynthesis', { value: yedek, configurable: true }); } catch (_) { window.speechSynthesis = yedek; }
    if (!window.SpeechSynthesisUtterance) window.SpeechSynthesisUtterance = Soz;
  }
  window.pusulaSesAnahtar = anahtar; window.pusulaSesParcala = parcala;
})();
