// Tek seferlik: Telefon oyunu cümlelerini Gemini TTS ile seslendirir (anahtar Vercel ortam değişkeninden okunur, hiçbir yere yazılmaz).
import fs from 'node:fs';
const KEY = process.env.GEMINI_API_KEY; const OUT = 'public/_tts'; fs.mkdirSync(OUT, { recursive: true });
const rapor = { basla: new Date().toISOString(), model: null, ses: 'Leda', tamam: [], hata: [] };
const yaz = () => fs.writeFileSync(OUT + '/rapor.json', JSON.stringify(rapor, null, 1));
const PARCA = {"d2ab19e03abc": "Tuşlara dokun, rakamları dinle.", "18791368f9bd": "Karttaki numarayı sırayla çevir.", "bee6060f9af0": "Acil durumda yüz on ikiyi ararız.", "64addf547016": "Haydi birlikte çevirelim.", "c067133d3325": "Bir daha bak.", "270541a9706a": "Aferin!", "dfd77c91c00a": "Yüz on iki yalnızca gerçek acil durumlarda aranır.", "cb26aa869ad1": "Tebrikler!", "990e69363723": "Bütün numarayı ezberledin!", "c90e32d1e617": "Alo!", "e70677254754": "Aferin, numarayı doğru çevirdin!", "8af22540a3ae": "Merhaba!", "522c170938b0": "Haydi telefon numaranı birlikte çevirelim.", "277f0979905b": "Sıfır", "bd93f256f3f6": "Bir", "6394210ce21a": "İki", "f80c815b1a2e": "Üç", "c8625ac7dfe6": "Dört", "7d15c9424d44": "Beş", "15074004ce88": "Altı", "51f9f22e4bb0": "Yedi", "613fba760d39": "Sekiz", "02d0de666044": "Dokuz", "d37cda16d023": "Yıldız", "1a17cc4d0e22": "Kare", "89bd1af1a9cd": "Şimdi bütün rakamlar saklandı.", "03dfb979e08c": "Numaranı ezberden çevir.", "b871ddf34a46": "Kartta bazı rakamlar saklandı.", "de55d970ca6e": "Hatırlamaya çalış."};
const bekle = ms => new Promise(r => setTimeout(r, ms));
const BITIS = Date.now() + 25 * 60 * 1000;
async function main() {
  if (!KEY) { rapor.hata.push('anahtar yok'); return yaz(); }
  let modeller = [];
  try { const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': KEY } }); const j = await r.json(); modeller = (j.models || []).map(m => m.name.replace('models/', '')).filter(n => /tts/i.test(n)); rapor.tumTts = modeller; } catch (e) { rapor.hata.push('liste: ' + e.message); }
  const sira = ['gemini-2.5-flash-tts', 'gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-tts', 'gemini-2.5-pro-preview-tts'];
  const aday = [...sira.filter(m => modeller.includes(m)), ...modeller.filter(m => !sira.includes(m) && /flash/.test(m)), ...modeller.filter(m => !sira.includes(m)), ...sira].filter((v, i, a) => a.indexOf(v) === i);
  for (const [k, t] of Object.entries(PARCA)) {
    let ok = false;
    for (let deneme = 0; deneme < 6 && !ok && Date.now() < BITIS; deneme++) {
      const model = rapor.model || aday[Math.min(deneme, aday.length - 1)];
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: 'Küçük bir çocukla konuşan sıcak, neşeli ve çok anlaşılır bir Türkçe öğretmen sesiyle, acele etmeden söyle: ' + t }] }],
            generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Leda' } } } } }) });
        const j = await r.json().catch(() => ({}));
        if (r.status === 429) { const d = /(\d+)s/.exec(JSON.stringify(j)); rapor.hata.push(`${k} 429`); yaz(); await bekle(((d ? +d[1] : 30) + 2) * 1000); continue; }
        if (!r.ok) { rapor.hata.push(`${k} ${model} ${r.status} ${String(j.error && j.error.message || '').slice(0, 160)}`); yaz(); if (r.status === 404 || r.status === 400) continue; await bekle(5000); continue; }
        const part = (((j.candidates || [])[0] || {}).content || {}).parts || []; const a = part.find(p => p.inlineData);
        if (!a) { rapor.hata.push(`${k} ses yok`); continue; }
        fs.writeFileSync(`${OUT}/${k}.b64`, a.inlineData.data); rapor.model = model; rapor.mime = a.inlineData.mimeType; rapor.tamam.push(k); ok = true; yaz();
      } catch (e) { rapor.hata.push(`${k} ${e.message}`); await bekle(3000); }
    }
    await bekle(1500);
  }
  rapor.bitis = new Date().toISOString(); yaz();
}
await main().catch(e => { rapor.hata.push('genel ' + e.message); yaz(); });
