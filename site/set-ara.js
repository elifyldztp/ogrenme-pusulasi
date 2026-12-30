// Konu arama ile çalışma kâğıdı üretici: öğretmen konuyu yazar, site kâğıdı hazırlar.
// Önce /api/uret (yapay zekâ) denenir; anahtar yoksa ya da hata olursa hazır şablonlar kullanılır.
(()=>{'use strict';
if(window.__konuAra)return;window.__konuAra=1;
const $=id=>document.getElementById(id);
function h(tag,attrs,...kids){const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs||{})){if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat()){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(String(c)))}return e}
const rnd=n=>Math.floor(Math.random()*n),karis=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const tr=s=>s.toLocaleLowerCase('tr-TR');

// ---------- Görünüm ----------
const CSS=`
#konu-ara .ka-form{display:grid;gap:12px}
#konu-ara .ka-ara{display:flex;gap:8px;flex-wrap:wrap}
#konu-ara .ka-ara input{flex:1 1 280px;font:inherit;font-size:18px;padding:12px 14px;border:2px solid #c9d3e0;border-radius:12px;min-width:0}
#konu-ara .ka-ara input:focus{outline:3px solid #f3b33d;border-color:#1f3a5f}
#konu-ara .ka-sec{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center}
#konu-ara .ka-sec label,#konu-ara fieldset label{display:inline-flex!important;flex-direction:row!important;gap:6px;align-items:center;font-weight:600;white-space:nowrap;width:auto!important;margin:0!important}
#konu-ara input[type=checkbox]{width:20px!important;height:20px;margin:0!important;flex:none}
#konu-ara .ka-sec select{width:auto!important}
#konu-ara .ka-sec select{font:inherit;padding:6px 8px;border-radius:8px;border:1.5px solid #c9d3e0}
#konu-ara fieldset{border:1.5px solid #e3e8ef;border-radius:12px;padding:8px 12px;margin:0;display:flex;flex-wrap:wrap;gap:8px 16px}
#konu-ara legend{font-weight:800;padding:0 4px}
#konu-ara .ka-ornek{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#konu-ara .ka-ornek button{font:inherit;font-size:14px;border:1.5px solid #c9d3e0;background:#fff;border-radius:999px;padding:4px 12px;cursor:pointer}
#konu-ara .ka-ornek button:hover{border-color:#1f3a5f}
#konu-ara .ka-liste{border:1.5px solid #e3e8ef;border-radius:12px;padding:8px 12px}
#konu-ara .ka-liste summary{font-weight:800;cursor:pointer}
#konu-ara .ka-ders{margin:8px 0}
#konu-ara .ka-ders>div{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
#konu-ara .ka-ders button{font:inherit;font-size:14px;border:1.5px solid #c9d3e0;background:#fff;border-radius:999px;padding:4px 12px;cursor:pointer}
#konu-ara .ka-ders button:hover{border-color:#1f3a5f}
#konu-ara .ka-durum{min-height:1.4em;font-weight:700}
#konu-ara .ka-durum.hata{color:#b3261e}
#konu-ara .ka-sonuc[hidden]{display:none}
#konu-ara .ka-araclar{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}
#konu-ara .ka-araclar button{font:inherit;font-weight:700;padding:10px 16px;border-radius:10px;border:2px solid #1f3a5f;background:#fff;color:#1f3a5f;cursor:pointer}
#konu-ara .ka-araclar button.bas1{background:#1f3a5f;color:#fff}
#konu-ara .ka-onizle{background:#e9edf2;border-radius:14px;padding:14px;overflow:auto}
#konu-ara .ka-onizle .kg{background:#fff;max-width:794px;margin:0 auto;box-shadow:0 2px 10px rgba(0,0,0,.12)}
#konu-ara .ka-yukle{display:inline-block;width:18px;height:18px;border:3px solid #c9d3e0;border-top-color:#1f3a5f;border-radius:50%;animation:kaDon 0.8s linear infinite;vertical-align:-3px;margin-right:8px}
@keyframes kaDon{to{transform:rotate(360deg)}}
.hero .ka-hizli{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 4px;max-width:640px}
.hero .ka-hizli input{flex:1 1 240px;font:inherit;font-size:17px;padding:11px 14px;border:2px solid #c9d3e0;border-radius:12px;min-width:0}
.hero .ka-hizli button{font:inherit;font-weight:800;padding:11px 18px;border-radius:12px;border:0;background:#1f3a5f;color:#fff;cursor:pointer}
.ka-kutu{position:relative;flex:1 1 280px;min-width:0;display:flex}
.ka-kutu>input{flex:1 1 auto;width:100%}
.ka-oneri{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:40;background:#fff;border:1.5px solid #c9d3e0;border-radius:14px;box-shadow:0 14px 34px rgba(20,40,80,.18);padding:6px;max-height:min(440px,70vh);overflow:auto;text-align:left}
.ka-oneri[hidden]{display:none}
.ka-oneri .bas{font-size:12px;font-weight:800;color:#5a6675;text-transform:uppercase;letter-spacing:.04em;padding:8px 10px 4px}
.ka-oneri .op{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:10px;cursor:pointer;color:#1d2733}
.ka-oneri .op:hover,.ka-oneri .op.akt{background:#eef3fa}
.ka-oneri .op .rz{flex:none;font-size:11px;font-weight:800;border-radius:999px;padding:3px 8px;margin-top:2px;color:#fff;background:#1f3a5f;white-space:nowrap}
.ka-oneri .op .rz.m{background:#2563eb}.ka-oneri .op .rz.t{background:#c2410c}.ka-oneri .op .rz.h{background:#15803d}.ka-oneri .op .rz.s{background:#475569}.ka-oneri .op .rz.ai{background:#7c3aed}
.ka-oneri .op b{display:block;font-size:16px;line-height:1.25}
.ka-oneri .op b mark{background:#fde68a;color:inherit;border-radius:3px;padding:0 1px}
.ka-oneri .op small{display:block;color:#5a6675;font-size:13px;line-height:1.3;margin-top:2px}
.ka-oneri .yok{padding:10px;color:#5a6675;font-size:14px}
.ka-oneri .ipucu{border-top:1px solid #e3e8ef;margin-top:4px;padding:8px 10px 4px;font-size:12px;color:#5a6675}
#konu-ara .ka-benzer{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 12px}
#konu-ara .ka-benzer b{font-size:14px;margin-right:4px}
#konu-ara .ka-benzer button,#konu-ara .ka-yakin button{font:inherit;font-size:14px;border:1.5px solid #c9d3e0;background:#fff;border-radius:999px;padding:4px 12px;cursor:pointer}
#konu-ara .ka-benzer button:hover,#konu-ara .ka-yakin button:hover{border-color:#1f3a5f}
#konu-ara .ka-yakin{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
`;
// A4 kâğıdın kendi stili (ekranda ve yazdırmada aynı)
const DKCSS=`.izgara.dikler{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 10px}.sor.dik{display:flex;justify-content:center;padding:6px 0;break-inside:avoid}.dk{display:inline-flex;flex-direction:column;font:700 26px/1 'Andika','Okul',sans-serif;color:#1a1a1a}.dk .dr{display:flex;justify-content:flex-end;gap:3px}.dk .dr span{width:28px;height:32px;display:grid;place-items:center}.dk .bas span{height:18px;font-size:13px;color:#777;font-weight:700}.dk .op{color:#c2271f}.dk .dc{border-top:3px solid #222;margin:4px 0 5px}.dk .kt{border:2px dashed #9a9a9a;border-radius:6px}.dk .kt.c{border-style:solid;border-color:#2e9b4f;color:#1d6b35}`;
const KCSS=`
.kg{font-family:'Okul','Nunito','Segoe UI',Arial,sans-serif;color:#1d2733;padding:14mm 14mm 12mm;box-sizing:border-box;font-size:14pt;line-height:1.35}
.kg *{box-sizing:border-box}
.kg .ust{display:flex;justify-content:space-between;gap:10mm;font-size:11pt;border-bottom:2px solid #1f3a5f;padding-bottom:3mm;margin-bottom:4mm}
.kg .ust b{color:#1f3a5f}
.kg .ust span{white-space:nowrap}
.kg h1{font-size:22pt;margin:0 0 1mm;color:#1f3a5f;line-height:1.15}
.kg .kaz{font-size:10pt;color:#5a6675;margin:0 0 5mm}
.kg .bol{margin:0 0 6mm;break-inside:avoid-page}
.kg .bol h2{font-size:14pt;margin:0 0 3mm;display:flex;gap:3mm;align-items:center}
.kg .bol h2 .no{display:inline-grid;place-items:center;width:9mm;height:9mm;border-radius:50%;background:#1f3a5f;color:#fff;font-size:12pt;flex:none}
.kg .sor{break-inside:avoid;margin:0 0 4mm}
.kg .sor .q{margin:0 0 2mm}
.kg .sec{display:flex;flex-wrap:wrap;gap:3mm}
.kg .sec span{border:2px solid #9aa8b8;border-radius:5mm;padding:2.5mm 5mm;font-size:16pt;min-width:24mm;text-align:center;background:#fff}
.kg .izg{border-bottom:1.6px solid #9aa8b8;height:11mm;margin:0 0 1mm}
.kg .bos{display:inline-block;min-width:22mm;border-bottom:1.6px solid #1d2733;margin:0 1mm}
.kg .esl{display:grid;grid-template-columns:1fr 26mm 1fr;row-gap:4mm;align-items:center}
.kg .esl .s,.kg .esl .g{border:2px solid #9aa8b8;border-radius:4mm;padding:3mm 4mm;font-size:15pt;display:flex;align-items:center;gap:3mm;min-height:14mm}
.kg .esl .s{justify-content:space-between}
.kg .esl .g{flex-direction:row-reverse;justify-content:space-between}
.kg .esl i{width:4mm;height:4mm;border-radius:50%;background:#1d2733;flex:none}
.kg .kes{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.kg .kes .s{display:flex;gap:3mm;align-items:center}
.kg .kes .s b{flex:1;border:2px solid #9aa8b8;border-radius:4mm;padding:3mm 4mm;font-size:15pt;font-weight:600}
.kg .kes .s u{width:36mm;height:15mm;border:2px dashed #9aa8b8;border-radius:3mm;flex:none;text-decoration:none}
.kg .parca{margin-top:4mm;border-top:2px dashed #9aa8b8;padding-top:3mm}
.kg .parca small{display:block;font-size:10pt;color:#5a6675;margin-bottom:2mm}
.kg .parca div{display:flex;flex-wrap:wrap;gap:3mm}
.kg .parca span{width:36mm;height:15mm;border:2px dashed #1d2733;border-radius:3mm;display:grid;place-items:center;font-size:14pt;text-align:center;padding:1mm}
.kg .metin{border:2px solid #c9d3e0;background:#f6f8fb;border-radius:4mm;padding:4mm 5mm;font-size:15pt;line-height:1.55;margin:0 0 4mm}
.kg svg.saat{width:15mm;height:15mm;vertical-align:middle;margin:0 2mm}
.kg svg.saat.b{width:30mm;height:30mm;display:block;margin:1mm 0 2mm}
.kg .esl svg.saat,.kg .kes svg.saat{width:22mm;height:22mm}
.kg.cvp svg.saat{width:9mm;height:9mm}
.kg .alt{border-top:1px solid #c9d3e0;margin-top:6mm;padding-top:2mm;font-size:9pt;color:#5a6675;display:flex;justify-content:space-between}
.kg.cvp{break-before:page}
.kg.cvp h2{font-size:13pt;margin:5mm 0 1.5mm;line-height:1.3}
.kg.cvp ol{font-size:12pt;padding-left:6mm;columns:2;column-gap:8mm}
.kg.cvp li{margin:0 0 1.5mm}
.kg .bol h2 .ik{font-size:13pt;flex:none}
.kg .dy{display:flex;gap:4mm;align-items:center;justify-content:space-between;border-bottom:1px dashed #d5dce5;padding-bottom:2.5mm}
.kg .dy .q{margin:0;flex:1}
.kg .dy .q b{border-bottom:2px solid #1f3a5f}
.kg .dyk{display:flex;gap:3mm;flex:none}
.kg .dyk span{width:11mm;height:11mm;border:2px solid #1d2733;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:14pt}
.kg .deg{display:flex;flex-wrap:wrap;gap:3mm 8mm;justify-content:space-between;border:1.5px solid #c9d3e0;border-radius:4mm;padding:3mm 4mm;margin-top:4mm;font-size:11pt;break-inside:avoid}
.kg .deg>div{display:flex;flex-wrap:wrap;gap:2mm 4mm;align-items:center}
.kg .deg .kt{display:inline-flex;gap:1.5mm;align-items:center}
.kg .deg .kt i{width:4.5mm;height:4.5mm;border:1.6px solid #1d2733;border-radius:1mm;display:inline-block}
.kg .deg .yz{font-size:16pt;border:1.6px solid #9aa8b8;border-radius:50%;width:10mm;height:10mm;display:inline-grid;place-items:center}
.kg.iri{font-size:17pt}
.kg.iri .bol h2{font-size:16pt}
.kg.iri .sec span{font-size:20pt;padding:3.5mm 6mm;min-width:30mm}
.kg.iri .esl .s,.kg.iri .esl .g,.kg.iri .kes .s b{font-size:18pt}
.kg.iri .izg{height:15mm}
.kg.iri .bos{min-width:30mm}
.kg.iri .metin{font-size:18pt}
.kg.iri .dyk span{width:13mm;height:13mm;font-size:16pt}
.kg img.em{height:1.45em;width:1.45em;vertical-align:-0.38em;margin:0 .06em;object-fit:contain}
.kg .q img.em{height:1.8em;width:1.8em;vertical-align:-0.5em}
.kg .qr{display:flex;align-items:center;gap:4mm;margin:0 0 2mm}
.kg .qr .q{margin:0;flex:1}
.kg .dy .qr{flex:1;margin:0}
.kg .rk{flex:none;width:19mm;height:19mm;border:2px solid #dbe3ee;border-radius:4mm;background:#f7f9fc;display:grid;place-items:center}
.kg .rk img.em{width:14mm;height:14mm;margin:0;vertical-align:middle}
.kg.iri .rk{width:24mm;height:24mm}.kg.iri .rk img.em{width:18mm;height:18mm}
.kg .sec span img.em{height:1.5em;width:1.5em}
.kg .esl img.em,.kg .kes img.em{height:2.3em;width:2.3em;vertical-align:-0.7em}
.kg .bol h2 .ik img.em{height:1.35em;width:1.35em;vertical-align:-0.3em}
.kg .deg .yz img.em{height:7mm;width:7mm;vertical-align:middle;margin:0}
.kg.cvp img.em{height:1.2em;width:1.2em;vertical-align:-0.25em}
.kg .alt span:nth-child(2){font-weight:700;color:#1f3a5f}
.kg{border:0}
.kg+.kg{break-before:page}
.kg .bant{display:flex;justify-content:space-between;align-items:center;gap:4mm;background:linear-gradient(120deg,#e6f1ff 0%,#fff6e5 100%);border:2px solid #cfe0f3;border-radius:6mm;padding:4mm 5mm;margin:0 0 3mm}
.kg .bant .bl{flex:1;min-width:0}
.kg .bant small{display:block;color:#2a6f97;font-weight:800;font-size:8.5pt;letter-spacing:.06em;text-transform:uppercase}
.kg .bant h1{margin:1mm 0 1mm}
.kg .bant .kaz{margin:0;color:#3d4b5c}
.kg .bant .br{display:flex;gap:1mm;flex:none}
.kg .bant .br img.em{width:19mm;height:19mm;margin:0;filter:drop-shadow(0 1.5mm 1.5mm rgba(30,60,90,.18))}
.kg .bant .br img.em:nth-child(2){transform:translateY(-2mm) rotate(-6deg)}
.kg .kim{display:flex;gap:4mm;font-size:11pt;margin:0 0 4mm}
.kg .kim span{flex:2;border:1.5px solid #d5e0ec;border-radius:3mm;padding:2mm 3mm;min-height:9mm;color:#5a6675}
.kg .kim span.k2{flex:1}
.kg .kim b{color:#1f3a5f;margin-right:1.5mm}
.kg .bol{border:2px solid var(--t,#e3eaf3);border-radius:5mm;padding:0 4mm 1.5mm;background:#fff;overflow:hidden}
.kg .bol h2{background:var(--t,#eef3f9);margin:0 -4mm 3mm;padding:2.3mm 4mm;color:#1d2733}
.kg .bol h2 .no{background:var(--c,#1f3a5f)}
.kg .sec span{border-color:color-mix(in srgb,var(--c,#9aa8b8) 45%,#9aa8b8)}
.kg .esl .s,.kg .esl .g{border-color:color-mix(in srgb,var(--c,#9aa8b8) 40%,#9aa8b8)}
.kg .bol.dv h2::after{content:' (devam)';font-weight:600;color:#5a6675;font-size:11pt}
.kg.sik{font-size:12.5pt;line-height:1.25}.kg.sik .esl{row-gap:2.5mm}.kg.sik .esl .s,.kg.sik .esl .g,.kg.sik .kes .s b{min-height:11mm;padding:2mm 3mm;font-size:13pt}.kg.sik .esl svg.saat,.kg.sik .kes svg.saat{width:17mm;height:17mm}.kg.sik .sor{margin-bottom:2.5mm}.kg.sik .rk{width:15mm;height:15mm}.kg.sik .rk img.em{width:11mm;height:11mm}.kg.sik .bant .br img.em{width:15mm;height:15mm}.kg.sik .bol{margin-bottom:4mm}
.kg .izgara{display:grid;grid-template-columns:1fr 1fr;gap:1mm 7mm}
.kg .izgara.tek,.kg.iri .izgara{grid-template-columns:1fr}
.kg .izgara .sor{margin:0 0 3mm}
.kg .izgara .sec span{min-width:18mm;padding:2mm 3.5mm;font-size:14pt}
.kg .sy{float:right;font-size:8.5pt;font-weight:800;color:#5a6675;letter-spacing:0}
.kg.cvp .bant{background:linear-gradient(120deg,#eef7ee,#fff6e5)}
.kg .dz{display:inline-block;font-size:10pt;font-weight:700;color:#fff;background:#2a9d8f;border-radius:99px;padding:1mm 3.5mm;margin-left:3mm;vertical-align:middle}
.kg .dz.orta{background:#e9a23b}.kg .dz.ileri{background:#c8493d}
.kg svg.ny{display:block;width:100%;height:auto;margin:0 0 1mm}
.kg .nyb{break-inside:avoid;margin:0 0 3mm}
.kg .ka{display:flex;gap:7mm;align-items:flex-start;flex-wrap:wrap}
.kg .ka table{border-collapse:collapse}
.kg .ka td{width:10.5mm;height:10.5mm;border:1.4px solid #9aa8b8;text-align:center;font-size:16pt;font-weight:700;font-family:'Okul',Arial,sans-serif;padding:0}
.kg .ka.k11 td{width:9mm;height:9mm;font-size:14pt}
.kg .ka ul{list-style:none;padding:0;margin:0;font-size:14pt;columns:1}
.kg .ka li{margin:0 0 2.5mm;display:flex;gap:2.5mm;align-items:center}
.kg .ka li i{width:5mm;height:5mm;border:1.6px solid #1d2733;border-radius:1mm;display:inline-block}
.kg.cvp .ka td{width:6mm;height:6mm;font-size:9pt;border-width:1px}
.kg.cvp .ka td.on{background:#ffe08a;font-weight:800}
@page{size:A4;margin:0}
@media print{.kg{box-shadow:none!important;max-width:none!important;margin:0!important;min-height:297mm}}
`;
const AND='https://cdn.jsdelivr.net/npm/@fontsource/andika@5.3.1/files/andika-';
const FONT="@font-face{font-family:'Okul';font-weight:100 900;font-display:swap;src:url('"+location.origin+"/okul.woff2') format('woff2')}"+
 "@font-face{font-family:'Andika';font-display:swap;src:url('"+AND+"latin-400-normal.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}"+
 "@font-face{font-family:'Andika';font-display:swap;src:url('"+AND+"latin-ext-400-normal.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}";
document.head.append(h('style',{text:FONT+CSS+KCSS+DKCSS}));

// ---------- Hazır şablonlar ----------
const NES=[['🍎','elma'],['🍌','muz'],['🍐','armut'],['🍇','üzüm'],['🍓','çilek'],['🍊','portakal'],['🚗','araba'],['⚽','top'],['🐱','kedi'],['🐶','köpek'],['🐟','balık'],['🌸','çiçek'],['⭐','yıldız'],['🎈','balon'],['📚','kitap'],['✏️','kalem'],['🐝','arı'],['🦆','ördek']];
const HECE={elma:'el-ma',muz:'muz',armut:'ar-mut',üzüm:'ü-züm',çilek:'çi-lek',portakal:'por-ta-kal',araba:'a-ra-ba',top:'top',kedi:'ke-di',köpek:'kö-pek',balık:'ba-lık',çiçek:'çi-çek',yıldız:'yıl-dız',balon:'ba-lon',kitap:'ki-tap',kalem:'ka-lem',arı:'a-rı',ördek:'ör-dek'};
const SINIR={kolay:5,orta:10,ileri:20};
const sec=(dogru,yanlis)=>{const s=karis([dogru,...yanlis]);return {secenekler:s.map(String),dogru:s.indexOf(dogru)}};
const yakin=(n,max,k)=>{const set=new Set();let g=0;while(set.size<k&&g++<200){const v=n+rnd(5)-2;if(v!==n&&v>=0&&v<=max+2)set.add(v)}return [...set]};
const SABLON=[
 {ad:'Toplama',k:/topla|toplam|\+/,
  uret(d,n){const q=tr(KA_SON||''),tek=/tek basamak/.test(q),eldesiz=/eldesiz/.test(q),eldeli=/eldeli/.test(q),iki=eldesiz||eldeli||/iki basamak/.test(q),dik=/alt ?alta|dikey|basamak tablosu/.test(q);
   if(tek||iki){const is=[],yz=[],es=[],gor=new Set();let g=0;while(yz.length<n&&g++<500){let a,b;
     if(tek){a=1+rnd(9);b=1+rnd(9);if(d==='kolay'&&a+b>10)continue}
     else{a=10+rnd(d==='kolay'?40:80);b=10+rnd(d==='kolay'?40:80);const bir=a%10+b%10,on=Math.floor(a/10)+Math.floor(b/10);if(eldesiz&&(bir>9||on>9))continue;if(eldeli&&(bir<10||a+b>99))continue;if(!eldeli&&!eldesiz&&a+b>99)continue}
     const kk=a+'+'+b;if(gor.has(kk))continue;gor.add(kk);const c=a+b;
     is.push({soru:`${a} + ${b} = ?`,...sec(c,[...new Set([c+1,c-1,c+10,c-10,c+2])].filter(v=>v>0&&v!==c).sort(()=>Math.random()-.5).slice(0,d==='ileri'?3:2))});
     yz.push({soru:`${a} + ${b} = ____`,cevap:String(c),...(dik?{dikey:[a,b,'+']}:{})});es.push({sol:`${a} + ${b}`,sag:String(c)})}
    const kaz=tek?'Tek basamaklı doğal sayılarla toplama işlemi yapar.':eldesiz?'İki basamaklı doğal sayılarla eldesiz toplama işlemi yapar.':eldeli?'İki basamaklı doğal sayılarla eldeli toplama işlemi yapar.':'İki basamaklı doğal sayılarla toplama işlemi yapar.';
    return {baslik:(dik?'Alt alta ':'')+(tek?'tek basamaklı sayılarla toplama':eldesiz?'eldesiz toplama yapalım':eldeli?'eldeli toplama yapalım':'toplama yapalım').replace(/^./,x=>dik?x:x.toLocaleUpperCase('tr')),kazanim:dik?kaz.replace(/(eldesiz |eldeli )?toplama işlemi/,m=>'alt alta '+m):kaz,isaretle:is,yaz:yz,eslestir:uniq(es)}}
   const m=SINIR[d];const is=[],yz=[],es=[];for(let i=0;i<n;i++){const a=1+rnd(Math.max(1,m-1)),b=1+rnd(Math.max(1,m-a)),c=a+b,[e]=NES[rnd(6)];
   is.push({soru:`${e.repeat(a)} + ${e.repeat(b)} = ?`,...sec(c,yakin(c,m,d==='ileri'?3:2))});yz.push({soru:`${a} + ${b} = ____`,cevap:String(c),...(/alt ?alta|dikey/.test(tr(KA_SON||''))?{dikey:[a,b,'+']}:{})});es.push({sol:`${a} + ${b}`,sag:String(c)})}
   return {baslik:'Toplama yapalım',kazanim:`${m} içinde toplama işlemi yapar.`,isaretle:is,yaz:yz,eslestir:uniq(es)}}},
 {ad:'Çıkarma',k:/çıkar|eksilt|fark/,
  uret(d,n){const m=SINIR[d];const is=[],yz=[],es=[];for(let i=0;i<n;i++){const a=2+rnd(m-1),b=1+rnd(a-1),c=a-b,[e]=NES[rnd(6)];
   is.push({soru:`${e.repeat(a)}  ${b} tanesi gitti. Kaç kaldı?`,...sec(c,yakin(c,m,d==='ileri'?3:2))});yz.push({soru:`${a} - ${b} = ____`,cevap:String(c)});es.push({sol:`${a} - ${b}`,sag:String(c)})}
   return {baslik:'Çıkarma yapalım',kazanim:`${m} içinde çıkarma işlemi yapar.`,isaretle:is,yaz:yz,eslestir:uniq(es)}}},
 {ad:'Sayma ve rakamlar',k:/say(ı|ma|alım)|rakam|kaç tane|nesne/,
  uret(d,n){const m=Math.min(SINIR[d],10);const is=[],yz=[],es=[];for(let i=0;i<n;i++){const c=1+rnd(m),[e,ad]=NES[rnd(NES.length)];
   is.push({soru:`${e.repeat(c)}  Kaç tane ${ad} var?`,...sec(c,yakin(c,m,2))});yz.push({soru:`${e.repeat(c)}  ____ tane`,cevap:String(c)});es.push({sol:e.repeat(c),sag:String(c)})}
   return {baslik:'Sayalım, rakamı bulalım',kazanim:`${m}'a kadar nesneleri sayar ve rakamla eşleştirir.`,isaretle:is,yaz:yz,eslestir:uniq(es,'sag')}}},
 {ad:'Büyük – küçük (karşılaştırma)',k:/büyük|küçük|karşılaştır|daha (fazla|az|çok)/,
  uret(d,n){const m=SINIR[d];const is=[],yz=[];for(let i=0;i<n;i++){let a=1+rnd(m),b=1+rnd(m);if(a===b)b=a===m?a-1:a+1;const [e]=NES[rnd(6)];
   is.push(d==='kolay'?{soru:'Hangisi daha çok?',secenekler:[e.repeat(a),e.repeat(b)],dogru:a>b?0:1}:{soru:'Hangisi daha büyük?',secenekler:[String(a),String(b)],dogru:a>b?0:1});
   yz.push({soru:`${a} ____ ${b}   ( > , < , = )`,cevap:a>b?'>':'<'})}
   return {baslik:'Hangisi daha çok?',kazanim:'İki sayıyı ya da nesne grubunu karşılaştırır.',isaretle:is,yaz:yz,eslestir:[]}}},
 {ad:'Önce – sonra (ardışık sayılar)',k:/önce|sonra|ardışık|sıra|ritmik/,
  uret(d,n){const m=SINIR[d];const is=[],yz=[];for(let i=0;i<n;i++){const a=1+rnd(m-1);is.push({soru:`${a} sayısından sonra hangi sayı gelir?`,...sec(a+1,[a-1,a+2].filter(v=>v>=0))});yz.push({soru:`${a-1<0?0:a-1}, ____, ${a+1}`,cevap:String(a)})}
   return {baslik:'Sayıların sırası',kazanim:'Bir sayıdan önce ve sonra gelen sayıyı söyler.',isaretle:is,yaz:yz,eslestir:[]}}},
 {ad:'Heceler',k:/hece|heceleme|bölme/,
  uret(d,n){const l=karis(NES.filter(([,a])=>d==='kolay'?HECE[a].split('-').length===2:true)).slice(0,n);
   return {baslik:'Heceleri bulalım',kazanim:'Kelimeleri hecelerine ayırır ve heceleri birleştirerek okur.',
    isaretle:l.map(([e,a])=>{const c=HECE[a].split('-').length;return {soru:`${e} ${a}: kaç hece?`,...sec(c,[1,2,3,4].filter(v=>v!==c).slice(0,2))}}),
    yaz:l.map(([e,a])=>({soru:`${e}  ${HECE[a].split('-').map(()=>'____').join(' - ')}`,cevap:HECE[a]})),
    eslestir:l.slice(0,5).map(([e,a])=>({sol:`${e} ${a}`,sag:HECE[a].replace(/-/g,' · ')}))}}},
 {ad:'İlk ses',k:/ses|harf|ilk ses|başlangıç/,
  uret(d,n){const l=karis(NES).slice(0,n);const harfler=[...new Set(NES.map(([,a])=>a[0]))];
   return {baslik:'İlk sesi bulalım',kazanim:'Kelimenin ilk sesini fark eder.',
    isaretle:l.map(([e,a])=>({soru:`${e} ${a} hangi sesle başlar?`,...sec(a[0],karis(harfler.filter(x=>x!==a[0])).slice(0,2))})),
    yaz:l.map(([e,a])=>({soru:`${e}  ____${a.slice(1)}`,cevap:a})),
    eslestir:uniq(l.slice(0,5).map(([e,a])=>({sol:e,sag:a[0]})),'sag')}}},
 {ad:'Renkler',k:/renk/,
  uret(d,n){const R=[['🍎','elma','kırmızı'],['🍌','muz','sarı'],['🐸','kurbağa','yeşil'],['🫐','yaban mersini','mavi'],['🍊','portakal','turuncu'],['🍇','üzüm','mor'],['☁️','bulut','beyaz'],['🐻','ayı','kahverengi']];const l=karis(R).slice(0,n);const ad=R.map(r=>r[2]);
   return {baslik:'Renkleri tanıyalım',kazanim:'Temel renkleri tanır ve söyler.',
    isaretle:l.map(([e,a,r])=>({soru:`${e} ${a} ne renk?`,...sec(r,karis(ad.filter(x=>x!==r)).slice(0,2))})),
    yaz:l.map(([e,a,r])=>({soru:`${e} ${a} ____ renktir.`,cevap:r})),
    eslestir:l.slice(0,5).map(([e,a,r])=>({sol:`${e} ${a}`,sag:r}))}}},
 {ad:'Mevsimler',k:/mevsim|(^|\s)kış|ilkbahar|sonbahar|yaz mevsim/,
  uret(d,n){const M=[['⛄','kardan adam','kış'],['🧤','eldiven','kış'],['🏖️','deniz','yaz'],['🍦','dondurma','yaz'],['🌷','lale','ilkbahar'],['🐣','civciv','ilkbahar'],['🍂','kuru yaprak','sonbahar'],['☔','şemsiye','sonbahar']];const l=karis(M).slice(0,n);const ad=['kış','yaz','ilkbahar','sonbahar'];
   return {baslik:'Mevsimleri tanıyalım',kazanim:'Mevsimleri ve mevsimlere ait özellikleri ayırt eder.',
    isaretle:l.map(([e,a,m])=>({soru:`${e} ${a} hangi mevsimi anlatır?`,...sec(m,karis(ad.filter(x=>x!==m)).slice(0,d==='kolay'?1:2))})),
    yaz:l.map(([e,a,m])=>({soru:`${e} ${a} ____ mevsiminde olur.`,cevap:m})),
    eslestir:uniq(l.map(([e,a,m])=>({sol:`${e} ${a}`,sag:m})),'sag').slice(0,4)}}},
 {ad:'Duygular',k:/duygu|his|mutlu|üzgün|kızgın/,
  uret(d,n){const D=[['😀','mutlu'],['😢','üzgün'],['😠','kızgın'],['😨','korkmuş'],['😲','şaşkın'],['😴','uykulu']];const l=karis(D).slice(0,Math.min(n,6));const ad=D.map(x=>x[1]);
   return {baslik:'Duygularımız',kazanim:'Temel duyguları yüz ifadelerinden tanır.',
    isaretle:l.map(([e,a])=>({soru:`${e} Bu çocuk nasıl hissediyor?`,...sec(a,karis(ad.filter(x=>x!==a)).slice(0,2))})),
    yaz:l.map(([e,a])=>({soru:`${e} Ben ____ hissediyorum.`,cevap:a})),
    eslestir:l.slice(0,5).map(([e,a])=>({sol:e,sag:a}))}}},
 {ad:'Geometrik şekiller',k:/şekil|geometri|kare|üçgen|daire/,
  uret(d,n){const G=[['🔺','üçgen'],['🟦','kare'],['🔵','daire'],['▬','dikdörtgen']];const l=Array.from({length:n},()=>G[rnd(4)]);const ad=G.map(x=>x[1]);
   return {baslik:'Şekilleri tanıyalım',kazanim:'Temel geometrik şekilleri tanır.',
    isaretle:l.map(([e,a])=>({soru:`${e} Bu hangi şekil?`,...sec(a,karis(ad.filter(x=>x!==a)).slice(0,2))})),
    yaz:l.map(([e,a])=>({soru:`${e} Bu bir ____.`,cevap:a})),
    eslestir:G.map(([e,a])=>({sol:e,sag:a}))}}}
];
function uniq(a,key='sol'){const s=new Set();return a.filter(x=>!s.has(x[key])&&s.add(x[key]))}
const DERS={'Toplama':'Matematik','Çıkarma':'Matematik','Sayma ve rakamlar':'Matematik','Büyük – küçük (karşılaştırma)':'Matematik','Önce – sonra (ardışık sayılar)':'Matematik','Geometrik şekiller':'Matematik','Heceler':'Türkçe','İlk ses':'Türkçe','Renkler':'Hayat Bilgisi','Mevsimler':'Hayat Bilgisi','Duygular':'Hayat Bilgisi'};
const tumKonular=()=>[...SABLON.map(s=>({...s,ders:DERS[s.ad]})),...((window.KA_KONULAR&&window.KA_KONULAR.liste)||[])];
let KA_SON='';
function sablonBul(konu){KA_SON=konu;const k=tr(konu);let en=null,ep=0;
 for(const s of SABLON){const m=k.match(s.k);let p=m?m[0].length:0;if(p&&(s.ad==='Toplama'||s.ad==='Çıkarma')&&!/problem/.test(k))p+=10;if(p>ep){ep=p;en=s}}
 const E=window.KA_KONULAR;if(E)for(const t of E.liste){const p=E.puan(t,konu);if(p>ep){ep=p;en=t}}
 return en}
function sablonKagit(s,d,n,turler,konu){if(/alt ?alta|dikey/.test(tr(String(konu||'')))&&(s.ad==='Toplama'))turler=['yaz',...turler.filter(t=>t!=='yaz')];const lim=parseInt((String(konu).match(/\d+/)||[])[0],10),eski=SINIR[d];if(lim>=3&&lim<=100)SINIR[d]=lim;let r;try{const adet=Math.max(3,n);r=s.uret(d,adet);r.eslestir=r.eslestir||[];r.dy=turler.includes('dy')?(s.uret(d,adet).isaretle||[]):[];for(let i=0;i<6&&r.eslestir.length&&r.eslestir.length<Math.min(6,adet);i++){const sag=new Set(r.eslestir.map(x=>x.sag)),sol=new Set(r.eslestir.map(x=>x.sol));for(const x of (s.uret(d,adet).eslestir||[]))if(!sag.has(x.sag)&&!sol.has(x.sol)){r.eslestir.push(x);sag.add(x.sag);sol.add(x.sol)}}}finally{SINIR[d]=eski}
 const b=[];const Y={isaretle:'Doğru olanı yuvarlak içine al.',eslestir:'Eşleştir.',yaz:'Boşlukları doldur.',dy:DYY};
 if(r.okuma)b.push({tur:'okuma',yonerge:'Metni oku. Soruları cevapla.',metin:r.okuma.metin,sorular:r.okuma.sorular});
 for(const t of turler){if(t==='okuma')continue;if(t==='dy'){const gor=new Set((turler.includes('isaretle')?r.isaretle||[]:[]).map(x=>x.soru));const ad=r.dy.filter(x=>x.secenekler&&x.secenekler.length>1);const q=[...ad.filter(x=>!gor.has(x.soru)),...ad.filter(x=>gor.has(x.soru))].slice(0,Math.max(3,n));if(q.length){const o=rnd(2);b.push({tur:'dy',yonerge:DYY,sorular:q.map((x,i)=>dyYap(x,(i+o)%2===0))})}continue}if(r.okuma&&t==='yaz')continue;if(t==='eslestir'){if(r.eslestir.length>=2)b.push({tur:t,yonerge:Y[t],ciftler:r.eslestir.slice(0,Math.min(6,Math.max(3,n)))})}else if(r[t]&&r[t].length)b.push({tur:t,yonerge:Y[t],sorular:r[t]})}
 if(!b.length)b.push({tur:'isaretle',yonerge:Y.isaretle,sorular:r.isaretle});
 return {baslik:r.baslik,kazanim:r.kazanim,bolumler:b}}

// ---------- Kâğıdı çiz ----------
// [[saat:S:D]] işaretini çizilmiş analog saate çevirir
const SVGNS='http://www.w3.org/2000/svg';
function saatSvg(sa,dk,b){const s=document.createElementNS(SVGNS,'svg');s.setAttribute('viewBox','0 0 100 100');s.setAttribute('class','saat'+(b?' b':''));
 let i='<circle cx="50" cy="50" r="46" fill="#fff" stroke="#1f3a5f" stroke-width="4"/>';
 for(let k=0;k<60;k++){const a=k*6*Math.PI/180,r1=k%5?42:39;i+=`<line x1="${50+r1*Math.sin(a)}" y1="${50-r1*Math.cos(a)}" x2="${50+44*Math.sin(a)}" y2="${50-44*Math.cos(a)}" stroke="#1f3a5f" stroke-width="${k%5?0.8:2}"/>`}
 for(let n=1;n<=12;n++){const a=n*30*Math.PI/180;i+=`<text x="${50+31*Math.sin(a)}" y="${50-31*Math.cos(a)+4}" font-size="11" font-weight="700" text-anchor="middle" fill="#1d2733" font-family="Okul,Arial,sans-serif">${n}</text>`}
 const ah=((sa%12)+dk/60)*30*Math.PI/180,am=dk*6*Math.PI/180;
 i+=`<line x1="50" y1="50" x2="${50+20*Math.sin(ah)}" y2="${50-20*Math.cos(ah)}" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/>`;
 i+=`<line x1="50" y1="50" x2="${50+33*Math.sin(am)}" y2="${50-33*Math.cos(am)}" stroke="#1f3a5f" stroke-width="3.2" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#1d2733"/>`;
 s.innerHTML=i;return s}
// Emojiler yerine tutarlı 3B resimler (Microsoft Fluent Emoji 3D, MIT lisanslı)
const EMJ_URL='https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/';
const EMJ={"🍎":"1f34e","🍌":"1f34c","🍐":"1f350","🍇":"1f347","🍓":"1f353","🍊":"1f34a","🚗":"1f697","⚽":"26bd","🐱":"1f431","🐶":"1f436","🐟":"1f41f","🌸":"1f338","⭐":"2b50","🎈":"1f388","📚":"1f4da","✏️":"270f-fe0f","🐝":"1f41d","🦆":"1f986","🐸":"1f438","🫐":"1fad0","☁️":"2601-fe0f","🐻":"1f43b","⛄":"26c4","🧤":"1f9e4","🏖️":"1f3d6-fe0f","🍦":"1f366","🌷":"1f337","🐣":"1f423","🍂":"1f342","☔":"2614","😀":"1f600","😢":"1f622","😠":"1f620","😨":"1f628","😲":"1f632","😴":"1f634","🔺":"1f53a","🟦":"1f7e6","🔵":"1f535","⭕":"2b55","🔗":"1f517","📖":"1f4d6","✅":"2705","✂":"2702-fe0f","😊":"1f60a","😐":"1f610","😟":"1f61f","🍋":"1f34b","🍒":"1f352","🪙":"1fa99","🔴":"1f534","🌙":"1f319","🟨":"1f7e8","🟩":"1f7e9","🍪":"1f36a","🐘":"1f418","🐭":"1f42d","🪶":"1fab6","🧱":"1f9f1","🦒":"1f992","🐇":"1f407","🚪":"1f6aa","🏢":"1f3e2","🏠":"1f3e0","🚲":"1f6b2","🎳":"1f3b3","🚂":"1f682","🌳":"1f333","🌿":"1f33f","🐜":"1f41c","☀️":"2600-fe0f","🥛":"1f95b","🦋":"1f98b","🐞":"1f41e","🧸":"1f9f8","🌈":"1f308","🐢":"1f422","🎒":"1f392","🍉":"1f349","↔":"2194-fe0f","🐦":"1f426","🪥":"1faa5","❄️":"2744-fe0f","🍞":"1f35e","🐄":"1f404","🐎":"1f40e","🐑":"1f411","🐐":"1f410","🐔":"1f414","🫏":"1facf","🐕":"1f415","🐿️":"1f43f-fe0f","🐻‍❄️":"1f43b-200d-2744-fe0f","🐓":"1f413","🦁":"1f981","🐺":"1f43a","🦊":"1f98a","🩺":"1fa7a","🚒":"1f692","✉️":"2709-fe0f","🍳":"1f373","💇":"1f487","🚜":"1f69c","✈️":"2708-fe0f","👮":"1f46e","🚌":"1f68c","🚢":"1f6a2","⛴️":"26f4-fe0f","🛶":"1f6f6","🚁":"1f681","🚦":"1f6a6","🟡":"1f7e1","🟢":"1f7e2","🦓":"1f993","🚸":"1f6b8","👁️":"1f441-fe0f","👂":"1f442","👃":"1f443","👅":"1f445","✋":"270b","🧼":"1f9fc","🧴":"1f9f4","🪮":"1faae","🧻":"1f9fb","✂️":"2702-fe0f","🥕":"1f955","🥚":"1f95a","🍟":"1f35f","🍬":"1f36c","🥤":"1f964","🍭":"1f36d","🥒":"1f952","🍆":"1f346","🥦":"1f966","🫑":"1fad1","🌧️":"1f327-fe0f","🌬️":"1f32c-fe0f","🔌":"1f50c","💊":"1f48a","🔥":"1f525","🌅":"1f305","🍽️":"1f37d-fe0f","🌇":"1f307","🏫":"1f3eb","🛏️":"1f6cf-fe0f","🌱":"1f331","🪵":"1fab5","🍃":"1f343","🇹🇷":"1f1f9-1f1f7","📕":"1f4d5","📦":"1f4e6","🎂":"1f382","🍕":"1f355","🦶":"1f9b6","👄":"1f444","🦷":"1f9b7","🦵":"1f9b5","👧":"1f467","🫖":"1fad6","🛁":"1f6c1","🛋️":"1f6cb-fe0f","📺":"1f4fa","📏":"1f4cf","🖍️":"1f58d-fe0f","📎":"1f4ce","🧮":"1f9ee","🧢":"1f9e2","🧣":"1f9e3","🧦":"1f9e6","👟":"1f45f","👖":"1f456","👕":"1f455","🕶️":"1f576-fe0f","📰":"1f4f0","🛍️":"1f6cd-fe0f","🫙":"1fad9","🥫":"1f96b","🥄":"1f944","📓":"1f4d3","🧎":"1f9ce","🛡️":"1f6e1-fe0f","✊":"270a","🏞️":"1f3de-fe0f","📞":"1f4de","🐰":"1f430","🐼":"1f43c","🐵":"1f435","🐷":"1f437","🙏":"1f64f","💐":"1f490","😔":"1f614","🤒":"1f912","🎵":"1f3b5","🏛️":"1f3db-fe0f","✍️":"270d-fe0f","🔍":"1f50d","🧵":"1f9f5","👤":"1f464","📍":"1f4cd","⏰":"23f0","🏃":"1f3c3","💧":"1f4a7","🚰":"1f6b0","💡":"1f4a1","📄":"1f4c4","🐒":"1f412","🪨":"1faa8","🪑":"1fa91"};
const EMJ_RE_G=/(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?|\p{Emoji_Modifier})*|[\u{1F1E6}-\u{1F1FF}]{2})/gu;
const EMJ_RE=/(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?|\p{Emoji_Modifier})*|[\u{1F1E6}-\u{1F1FF}]{2})/u;
function emResim(e){const cps=[...e].map(c=>c.codePointAt(0).toString(16)),st=cps.filter(c=>c!=='fe0f').join('-');const ad=[EMJ[e],cps.join('-'),st,st+'-fe0f'].filter((x,i,a)=>x&&a.indexOf(x)===i);
 const im=document.createElement('img');im.className='em';im.alt=e;im.decoding='async';im.draggable=false;let i=0;im.src=EMJ_URL+ad[0]+'.webp';
 im.onerror=()=>{i++;if(i<ad.length)im.src=EMJ_URL+ad[i]+'.webp';else im.replaceWith(document.createTextNode(e))};return im}
function emojiParca(x,f){x.split(EMJ_RE).forEach((p,i)=>{if(!p)return;if(i%2)f.append(emResim(p));else f.append(p)})}
function zengin(t,b){const f=document.createDocumentFragment();String(t).split(/(\[\[saat:\d+:\d+\]\])/).forEach(x=>{const m=x.match(/^\[\[saat:(\d+):(\d+)\]\]$/);if(m)f.append(saatSvg(+m[1],+m[2],b));else if(x)emojiParca(x,f)});return f}
const zSpan=(t,b)=>{const e=h('span');e.append(zengin(t,b));return e};

const BAS={isaretle:'İşaretle',eslestir:'Eşleştir',yaz:'Yaz',okuma:'Oku ve cevapla',dy:'Doğru mu, yanlış mı?',noktali:'Noktalı yazı',avi:'Kelime avı'};
// Soru tek bir resimle başlıyorsa resmi büyük kart olarak öne al
function basResim(t){const m=String(t).match(/^\s*(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?|\p{Emoji_Modifier})*|[\u{1F1E6}-\u{1F1FF}]{2})\s+(?=\p{L})/u);return m?[m[1],String(t).slice(m[0].length)]:[null,String(t)]}
function resimKart(e){return h('span',{class:'rk'},emResim(e))}
function dikeyCiz([a,b,op],cvp){const A=String(a),B=String(b),C=String(op==='+'?a+b:a-b),w=Math.max(A.length,B.length,C.length),pad=x=>Array(w-x.length).fill('').concat([...x]);const sat=(cl,ilk,ds,kutu)=>h('div',{class:'dr '+cl},h('span',{class:ilk==='+'||ilk==='−'?'op':'',text:ilk}),...ds.map(x=>h('span',{class:kutu?'kt'+(cvp?' c':''):'',text:kutu?(cvp?x:''):x})));const bas=['Y','O','B'].slice(3-w);return h('div',{class:'dk','aria-label':`${a} ${op} ${b}`},sat('bas','',Array(w-bas.length).fill('').concat(bas),false),sat('',' ',pad(A),false),sat('',op==='+'?'+':'−',pad(B),false),h('div',{class:'dc'}),sat('','',cvp?pad(C):Array(w).fill(''),true))}
function soruMetni(s){const [e,r]=basResim(s);const p=h('p',{class:'q'});r.split(/_{2,}/).forEach((x,i)=>{if(i)p.append(h('span',{class:'bos'},'\u00a0'));p.append(zengin(x,1))});return e?h('div',{class:'qr'},resimKart(e),p):p}
const DYY='Doğruysa D, yanlışsa Y harfini yuvarlak içine al.';
function dyYap(q,dt){const dg=q.secenekler[q.dogru],yan=q.secenekler.filter((_,i)=>i!==q.dogru),t=!yan.length||(dt==null?Math.random()<.5:dt),sc=t?dg:yan[rnd(yan.length)],so=String(q.soru);let on,son='';
 if(/_{2,}/.test(so)){const p=so.split(/_{2,}/);on=p[0];son=p.slice(1).join(' ')}else on=so.replace(/\s+$/,'')+' → ';return {on,sec:String(sc),son,cevap:t?'Doğru':'Yanlış'}}
// Yapay zekâ kâğıdına D/Y bölümü: işaretle sorularının yarısından üretilir
function dyEkle(k,turler){if(!turler.includes('dy')||k.bolumler.some(b=>b.tur==='dy'))return k;const i=k.bolumler.findIndex(b=>b.tur==='isaretle'&&b.sorular&&b.sorular.length>=2);if(i<0)return k;
 const b=k.bolumler[i],q=b.sorular.filter(x=>Array.isArray(x.secenekler)&&x.secenekler.length>1);if(!q.length)return k;
 let dyq;if(turler.includes('isaretle')&&q.length>=4){const y=Math.ceil(q.length/2);dyq=q.slice(y);b.sorular=q.slice(0,y)}else{dyq=q;if(!turler.includes('isaretle'))k.bolumler.splice(i,1)}
 const o=rnd(2);k.bolumler.push({tur:'dy',yonerge:DYY,sorular:dyq.map((x,i)=>dyYap(x,(i+o)%2===0))});return k}
const IKON={isaretle:'⭕',eslestir:'🔗',yaz:'✏️',okuma:'📖',dy:'✅',noktali:'✍️',avi:'🔍'};
const RENK=[['#2a9d8f','#e6f5f3'],['#e76f51','#fdece7'],['#3a86ff','#e8f0ff'],['#8e44ad','#f3e9f8'],['#d68910','#fef3e2'],['#2b9348','#e7f6ea'],['#c2185b','#fce8f1']];
// Kâğıttaki resimlerden başlık için üç tanesini seçer
function resimSec(k){const g=new Set();const ekle=t=>{for(const m of String(t||'').matchAll(EMJ_RE_G)){if(g.size<3&&!['⭕','🔗','✅','✏️','📖'].includes(m[0]))g.add(m[0])}};
 k.bolumler.forEach(b=>{(b.sorular||[]).forEach(q=>{ekle(q.soru);ekle(q.on);(q.secenekler||[]).forEach(ekle)});(b.ciftler||[]).forEach(c=>{ekle(c.sol);ekle(c.sag)})});
 const yed=['📚','✏️','⭐','🎒','🌈'];for(const e of yed){if(g.size>=3)break;g.add(e)}return [...g]}
const altBilgi=o=>h('div',{class:'alt'},h('span',{text:'ogrenme-pusulasi.vercel.app'}),h('span',{text:'Hazırlayan: Elif Yıldıztepe'}),h('span',{text:'Konu: '+o.konu}));
// ---- Noktalı yazı ----
function noktaliSatir(t,bos){const W=1000,F=62,cap=.725*F,xh=.508*F,ds=.30*F,ust=10,taban=ust+cap,H=Math.round(taban+ds+8);
 const sv=document.createElementNS(SVGNS,'svg');sv.setAttribute('viewBox',`0 0 ${W} ${H}`);sv.setAttribute('class','ny');
 const el=(n,a)=>{const e=document.createElementNS(SVGNS,n);for(const k in a)e.setAttribute(k,a[k]);sv.append(e);return e};
 el('rect',{x:0,y:ust,width:W,height:cap-xh,fill:'#e3f1fb'});[[ust,'#b9d6ec',1.4],[taban-xh,'#cfe2f1',1.2],[taban,'#5d7a95',2.2],[taban+ds,'#c9d8e6',1.2]].forEach(([y,c,w])=>el('line',{x1:0,x2:W,y1:y,y2:y,stroke:c,'stroke-width':w}));
 if(!bos&&t){const tek=t.length*F*.5+70,kez=Math.max(1,Math.min(4,Math.floor((W-20)/tek)));const tx=el('text',{x:14,y:taban,'font-family':'Andika','font-size':F,fill:'none',stroke:'#4f6378','stroke-width':1.7,'stroke-dasharray':'0 3.3','stroke-linecap':'round','stroke-linejoin':'round',style:'white-space:pre'});tx.textContent=Array(kez).fill(t).join('      ')}
 return sv}
// ---- Kelime havuzu (kâğıttaki cevaplardan) ----
function kelimeHavuzu(k){const ham=[];k.bolumler.forEach(b=>{if(b.tur==='isaretle')b.sorular.forEach(q=>ham.push(q.secenekler[q.dogru]));else if(b.tur==='eslestir')b.ciftler.forEach(c=>{ham.push(c.sag);ham.push(c.sol)});else if(b.tur==='dy')b.sorular.forEach(q=>{if(q.cevap==='Doğru')ham.push(q.sec)});else if(b.sorular)b.sorular.forEach(q=>ham.push(q.cevap))});
 const g=new Set(),out=[];for(let x of ham){x=String(x||'').replace(/\[\[saat:\d+:\d+\]\]/g,'').replace(EMJ_RE_G,'').replace(/[.,!?;:()"“”]/g,'').trim();if(!x||!/^[a-zçğıöşüâîû' ]+$/i.test(x))continue;if(x.split(' ').length>2||x.length<2||x.length>14)continue;const kk=tr(x);if(g.has(kk))continue;g.add(kk);out.push(x)}return out}
// ---- Kelime avı ----
function avYap(kel,d){const N={kolay:7,orta:9,ileri:11}[d]||9,yon=d==='kolay'?[[0,1]]:d==='orta'?[[0,1],[1,0]]:[[0,1],[1,0],[1,1]];const say={kolay:4,orta:6,ileri:8}[d]||6;
 const W=karis([...new Set(kel.map(w=>w.replace(/[ ']/g,'').toLocaleUpperCase('tr-TR')))].filter(w=>w.length>=3&&w.length<=N));const G=Array.from({length:N},()=>Array(N).fill('')),yer=[],ok=[];
 for(const w of W){if(ok.length>=say)break;let kondu=false;for(let t=0;t<120&&!kondu;t++){const [dr,dc]=yon[rnd(yon.length)],r=rnd(N-dr*(w.length-1)),c=rnd(N-dc*(w.length-1));let uy=true;for(let i=0;i<w.length;i++){const x=G[r+dr*i][c+dc*i];if(x&&x!==w[i]){uy=false;break}}
  if(uy){const hc=[];for(let i=0;i<w.length;i++){G[r+dr*i][c+dc*i]=w[i];hc.push((r+dr*i)*N+c+dc*i)}yer.push(...hc);ok.push(w);kondu=true}}}
 if(ok.length<3)return null;const H='ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!G[r][c])G[r][c]=H[rnd(H.length)];
 return {tur:'avi',yonerge:'Kelimeleri tabloda bul, üzerini boya. Bulduğun kelimeyi listede işaretle.',N,G,yer,kelimeler:ok}}
function avCiz(b,cevap){const t=h('table');b.G.forEach((sat,r)=>t.append(h('tr',{},sat.map((x,c)=>h('td',{class:cevap&&b.yer.includes(r*b.N+c)?'on':null,text:x})))));
 return h('div',{class:'ka'+(b.N>=11?' k11':'')},t,cevap?null:h('ul',{},b.kelimeler.map(w=>h('li',{},h('i'),w))))}
// Noktalı yazı ve kelime avı bölümlerini kâğıda ekler
function ekBolumler(k,turler,d){const kel=kelimeHavuzu(k);let not='';
 if(turler.includes('noktali')){const say={kolay:3,orta:4,ileri:5}[d]||4;const l=kel.filter(w=>w.length<=12).slice(0,say);if(l.length)k.bolumler.push({tur:'noktali',yonerge:'Noktaların üzerinden geç. Alttaki satıra kendin yaz.',kelimeler:l});else not='Bu konuda noktalı yazı için uygun kelime yok.'}
 if(turler.includes('avi')){const a=avYap(kel,d);if(a)k.bolumler.push(a);else not=(not?not+' ':'')+'Bu konuda kelime avı için yeterli kelime yok.'}
 return not}
// Sayfaya sığmayan bölümleri yeni sayfaya taşır (A4 = 794 x 1123 px)
function birlestir(kok){[...kok.querySelectorAll(':scope>.kg')].filter(p=>p.__devam).forEach(p=>{const o=p.previousElementSibling;if(!o){return}
 if(p.classList.contains('cvp')){const a=o.querySelector(':scope>.alt');[...p.children].filter(x=>x.tagName==='H2'||x.tagName==='OL'||x.classList.contains('ka')).forEach(x=>a.before(x));p.remove();return}
 const yer=()=>o.querySelector(':scope>.deg')||o.querySelector(':scope>.alt');
 [...p.querySelectorAll(':scope>.bol')].forEach(b=>{if(b.classList.contains('dv')){const hed=[...o.querySelectorAll(':scope>.bol')].pop();const k1=hed&&(hed.querySelector('.izgara')||hed);if(k1){(b.querySelector('.izgara')||b).querySelectorAll(':scope>.sor, :scope>.nyb').forEach(x=>k1.append(x));return}}yer().before(b)});
 const d=p.querySelector(':scope>.deg');if(d)o.querySelector(':scope>.alt').before(d);p.remove()})}
function sigdir(kok){kok.querySelectorAll(':scope>.kg').forEach(k=>k.style.zoom='');birlestir(kok);const H=1118,ana=[...kok.querySelectorAll(':scope>.kg:not(.cvp)')];const yeni=[];
 for(let x=0;x<ana.length;x++){let p=ana[x];p.style.zoom='';let g=0;
  while(p.offsetHeight>H&&g++<40){const bols=[...p.querySelectorAll(':scope>.bol')];if(!bols.length)break;
   let np=p.nextElementSibling;if(!np||!np.__devam){np=p.cloneNode(false);np.__devam=1;np.append(p.querySelector('.bant').cloneNode(true),p.querySelector('.kim').cloneNode(true),p.querySelector('.alt').cloneNode(true));p.after(np);ana.splice(x+1,0,np);const d=p.querySelector(':scope>.deg');if(d)np.querySelector('.alt').before(d)}
   const hedef=np.querySelector(':scope>.bol, :scope>.deg, :scope>.alt');
   if(bols.length>1){hedef.before(bols[bols.length-1]);continue}
   const b=bols[0],kap=b.querySelector('.izgara')||b,ogeler=[...kap.querySelectorAll(':scope>.sor, :scope>.nyb')];if(ogeler.length<2)break;
   let dv=np.querySelector(':scope>.bol.dv');if(!dv){dv=b.cloneNode(false);dv.classList.add('dv');dv.append(b.querySelector('h2').cloneNode(true));if(kap!==b)dv.append(kap.cloneNode(false));hedef.before(dv)}
   (dv.querySelector('.izgara')||dv).prepend(ogeler[ogeler.length-1])}}
 [...kok.querySelectorAll(':scope>.kg')].forEach(p=>{p.classList.remove('sik');if(p.offsetHeight>H)p.classList.add('sik')});
 // Boş kalan yerleri doldur: sonraki sayfanın bölümlerini (en fazla 3 etkinlik) yukarı çek
 const sh=()=>[...kok.querySelectorAll(':scope>.kg:not(.cvp)')];
 for(let tur=0;tur<3;tur++)sh().forEach(p=>{const q=p.nextElementSibling;if(!q||q.classList.contains('cvp')||!(q.__devam||q.__ayni))return;
  let g=0;while(g++<20){const ilk=q.querySelector(':scope>.bol');if(!ilk)break;const say=p.querySelectorAll(':scope>.bol:not(.dv)').length+(ilk.classList.contains('dv')?0:1);if(say>3)break;
   const yer=p.querySelector(':scope>.deg, :scope>.alt');
   const son=[...p.querySelectorAll(':scope>.bol')].pop();
   if(ilk.classList.contains('dv')&&son){const k1=son.querySelector('.izgara')||son,k2=ilk.querySelector('.izgara')||ilk,o=k2.querySelector(':scope>.sor, :scope>.nyb');if(!o)break;k1.append(o);if(p.offsetHeight>H){k2.prepend(o);break}if(!k2.querySelector('.sor, .nyb'))ilk.remove();continue}
   yer.before(ilk);if(p.offsetHeight>H){q.querySelector('.bant').after(q.querySelector('.kim'));q.querySelector('.kim').after(ilk);break}}
  if(!q.querySelector(':scope>.bol')){const d=q.querySelector(':scope>.deg');if(d){p.querySelector(':scope>.alt').before(d);if(p.offsetHeight>H){q.querySelector('.alt').before(d);return}}q.remove()}});
 [...kok.querySelectorAll(':scope>.kg.cvp')].forEach(p=>{let g=0;while(p.offsetHeight>H&&g++<20){const h2s=[...p.querySelectorAll(':scope>h2')];if(h2s.length<2)break;const son=h2s[h2s.length-1],sonra=son.nextElementSibling;
  let np=p.nextElementSibling;if(!np||!np.__devam){np=p.cloneNode(false);np.__devam=1;np.append(p.querySelector('.bant').cloneNode(true),p.querySelector('.alt').cloneNode(true));p.after(np)}
  const ilk=np.querySelector(':scope>h2')||np.querySelector('.alt');ilk.before(son);if(sonra&&!sonra.classList.contains('alt'))son.after(sonra)}});
 // Sayfa numaraları: aynı kâğıdın sayfaları ardışık
 let grup=[];const bitir=()=>{if(grup.length>1)grup.forEach((k,i)=>{const sm=k.querySelector('.bant small');sm.querySelector('.sy')?.remove();sm.append(h('span',{class:'sy',text:'Sayfa '+(i+1)+'/'+grup.length}))});grup=[]};
 [...kok.querySelectorAll(':scope>.kg:not(.cvp)')].forEach(k=>{if(grup.length&&!k.__devam&&!k.__ayni)bitir();grup.push(k)});bitir()}
function kagitCiz(k,o){
 const DZ={kolay:'Kolay',orta:'Orta',ileri:'İleri'};
 const enCok=Math.max(0,...k.bolumler.map(b=>(b.sorular||b.ciftler||[]).length)),SB=enCok>8?1:enCok>6?2:3;
 const gruplar=[];for(let i=0;i<k.bolumler.length;i+=SB)gruplar.push(i);const ksay=gruplar.length,kgl=[];let kg;
 gruplar.forEach((bas,si)=>{kg=h('div',{class:'kg'+(o.iri?' iri':'')});if(si)kg.__ayni=1;kgl.push(kg);
 kg.append(h('div',{class:'bant'},h('div',{class:'bl'},h('small',{text:'Öğrenme Pusulası · Çalışma kâğıdı'}),h('h1',{},k.baslik||o.konu,o.duzey?h('span',{class:'dz '+o.duzey,text:DZ[o.duzey]}):null),k.kazanim?h('p',{class:'kaz',text:'🎯 Hedef: '+k.kazanim}):null),h('div',{class:'br'},resimSec(k).map(e=>emResim(e)))));
 kg.append(h('div',{class:'kim'},h('span',{},h('b',{text:'Adım Soyadım:'})),h('span',{class:'k2'},h('b',{text:'Sınıfım:'})),h('span',{class:'k2'},h('b',{text:'Tarih:'}),' ___ / ___ / 20___')));
 k.bolumler.slice(bas,bas+SB).forEach((b,j)=>{const i=bas+j;const [rk,rt]=RENK[i%RENK.length];const bol=h('section',{class:'bol',style:`--c:${rk};--t:${rt}`},h('h2',{},h('span',{class:'no',text:i+1}),h('span',{class:'ik','aria-hidden':'true'},zengin(IKON[b.tur]||'')),(b.yonerge||BAS[b.tur])));
  if(b.tur==='isaretle'||b.tur==='yaz'){const dk=b.tur==='yaz'&&b.sorular.every(q=>q.dikey);bol.append(h('div',{class:'izgara'+(dk?' dikler':(b.sorular.length<2||b.sorular.some(q=>String(q.soru).length>48)?' tek':''))}))}
  const hedef=bol.querySelector('.izgara')||bol;
  if(b.tur==='isaretle')b.sorular.forEach(q=>hedef.append(h('div',{class:'sor'},soruMetni(q.soru),h('div',{class:'sec'},q.secenekler.map(s=>zSpan(s))))));
  else if(b.tur==='yaz')b.sorular.forEach(q=>{if(q.dikey){hedef.append(h('div',{class:'sor dik'},dikeyCiz(q.dikey,false)));return}const d=h('div',{class:'sor'},soruMetni(q.soru));if(!/_{2,}/.test(q.soru))d.append(h('div',{class:'izg'}));hedef.append(d)});
  else if(b.tur==='dy')b.sorular.forEach(q=>{const [e0,on0]=basResim(q.on);const p=h('p',{class:'q'});p.append(zengin(on0,1));const bb=h('b');bb.append(zengin(q.sec,1));p.append(bb);if(q.son)p.append(zengin(q.son,1));bol.append(h('div',{class:'sor dy'},e0?h('div',{class:'qr'},resimKart(e0),p):p,h('span',{class:'dyk'},h('span',{text:'D'}),h('span',{text:'Y'}))))});
  else if(b.tur==='noktali')b.kelimeler.forEach(w=>bol.append(h('div',{class:'nyb'},noktaliSatir(w),noktaliSatir('',true))));
  else if(b.tur==='avi')bol.append(avCiz(b,false));
  else if(b.tur==='okuma'){if(b.metin)bol.append(h('div',{class:'metin'},zengin(b.metin)));b.sorular.forEach((q,j)=>bol.append(h('div',{class:'sor'},soruMetni((j+1)+'. '+q.soru),/_{2,}/.test(q.soru)?null:h('div',{class:'izg'}))))}
  else if(b.tur==='eslestir'){const sag=karis(b.ciftler.map(c=>c.sag));
   if(o.kes){const g=h('div',{class:'kes'},b.ciftler.map(c=>h('div',{class:'s'},h('b',{},zengin(c.sol)),h('u'))));bol.append(g,h('div',{class:'parca'},h('small',{text:'✂ Kes ve doğru kutuya yapıştır.'}),h('div',{},sag.map(s=>zSpan(s)))))}
   else{const g=h('div',{class:'esl'});b.ciftler.forEach((c,j)=>g.append(h('div',{class:'s'},zSpan(c.sol),h('i')),h('div'),h('div',{class:'g'},zSpan(sag[j]),h('i'))));bol.append(g)}}
  kg.append(bol)});
 if(si<ksay-1)kg.append(altBilgi(o))});
 if(o.deg)kg.append(h('div',{class:'deg'},h('div',{},h('b',{text:'Öğretmen notu:'}),['Bağımsız','Sözel ipucu','Model olma','Fiziksel yardım'].map(x=>h('span',{class:'kt'},h('i'),x))),h('div',{},h('b',{text:'Ben nasıl yaptım?'}),['😊','😐','😟'].map(x=>h('span',{class:'yz'},zengin(x))))));
 kg.append(altBilgi(o));
 const sayfalar=[...kgl];
 {const c=h('div',{class:'kg cvp'},h('div',{class:'bant'},h('div',{class:'bl'},h('small',{text:'Öğretmen için'}),h('h1',{text:'Cevap anahtarı'}),h('p',{class:'kaz',text:k.baslik+(o.duzey?' · '+({kolay:'Kolay',orta:'Orta',ileri:'İleri'})[o.duzey]:'')})),h('div',{class:'br'},resimSec(k).map(e=>emResim(e)))));
  k.bolumler.forEach((b,i)=>{const ol=h('ol');
   if(b.tur==='noktali')return;if(b.tur==='avi'){c.append(h('h2',{text:(i+1)+'. '+(b.yonerge||BAS[b.tur])}),avCiz(b,true));return}
   if(b.tur==='isaretle')b.sorular.forEach(q=>ol.append(h('li',{},zengin(q.secenekler[q.dogru]))));
   else if(b.tur==='eslestir')b.ciftler.forEach(x=>{const li=h('li');li.append(zengin(x.sol),' → ',zengin(x.sag));ol.append(li)});
   else b.sorular.forEach(q=>ol.append(h('li',{},zengin(q.cevap||'—'))));
   c.append(h('h2',{text:(i+1)+'. '+(b.yonerge||BAS[b.tur])}),ol)});
  c.append(altBilgi(o));sayfalar.push(c)}
 return sayfalar}

// ---------- Öneri motoru ----------
const fold=x=>tr(String(x)).replace(/[çğıöşüâîû]/g,c=>({ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u',â:'a',î:'i',û:'u'})[c]).replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]}
const KAZ=new Map();
function kazanimi(t){if(!KAZ.has(t.ad)){let k='';try{const r=t.uret('kolay',3);k=r.kazanim||''}catch{}KAZ.set(t.ad,k)}return KAZ.get(t.ad)}
const SAYILI=new Set(['Toplama','Çıkarma','Sayma ve rakamlar','Büyük – küçük (karşılaştırma)','Önce – sonra (ardışık sayılar)','Ritmik sayma','Sayıların okunuşu','Onluk ve birlik','Bölme (paylaştırma)','Çarpma']);
const DRZ={'Matematik':'m','Türkçe':'t','Hayat Bilgisi':'h'};
let KELIMELER=null;
function kelimeler(t){KELIMELER=KELIMELER||new Map();if(!KELIMELER.has(t.ad))KELIMELER.set(t.ad,(fold(t.ad)+' '+(Array.isArray(t.k)?t.k.map(fold).join(' '):fold(String(t.k&&t.k.source||'').replace(/[|()^$\\?*+.[\]]/g,' ')))+' '+fold(t.ders||'')).split(' ').filter(w=>w.length>1));return KELIMELER.get(t.ad)}
function oneriler(q,max=7){const fq=fold(q);if(!fq)return [];const kel=fq.split(' ').filter(w=>w.length>=2&&!/^\d+$/.test(w)&&!['ve','ile','icin','calisma','kagidi','kagit','etkinlik','konusu','ogrenci','yapar','eder','bir','kadar','ogrenir','bilir','soyler','gosterir','ayirt','islem','islemi'].includes(w));const E=window.KA_KONULAR;const out=[];
 for(const t of tumKonular()){let p=0;const fa=fold(t.ad);
  if(fq.length>=2&&fa.startsWith(fq))p=120;else if(fq.length>=3&&fa.includes(fq))p=95;
  if(t.k instanceof RegExp){const m=tr(q).match(t.k);if(m)p=Math.max(p,45+m[0].length*2)}else if(E){const pp=E.puan(t,q);if(pp)p=Math.max(p,45+pp*2)}
  let w=0,hep=kel.length>0;for(const x of kel){let en=0;for(const y of kelimeler(t)){if(y.startsWith(x))en=Math.max(en,x.length>=3?30:12);else if(y.length>=3&&x.startsWith(y)&&x.length-y.length<=3)en=Math.max(en,18);else if(x.length>=5&&y.length>=4&&lev(x,y.slice(0,x.length))<=(x.length>=7?2:1))en=Math.max(en,22)}if(!en)hep=false;w+=en}
  if(hep&&kel.length>1)w+=15;p=Math.max(p,w);
  if(p>=12)out.push({t,p})}
 return out.sort((a,b)=>b.p-a.p||a.t.ad.localeCompare(b.t.ad,'tr')).slice(0,max)}
const DUR=new Set(['ve','ile','icin','calisma','kagidi','kagit','etkinlik','konusu','ogrenci','yapar','eder','bir','kadar','ogrenir','bilir','soyler','gosterir','ayirt','islem','islemi','sistemi']);
function enYakin(q,max=3){const fq=fold(q).split(' ').filter(w=>w.length>=4&&!DUR.has(w));if(!fq.length)return [];
 return tumKonular().map(t=>{let m=9;for(const x of fq){const izin=x.length>=7?2:1;for(const y of kelimeler(t)){const d=Math.min(lev(x,y.slice(0,x.length+1)),lev(x,y));if(d<=izin)m=Math.min(m,d)}}return {t,m}}).filter(x=>x.m<9).sort((a,b)=>a.m-b.m).slice(0,max)}
function deger(t,q){const n=(String(q).match(/\d+/)||[])[0];return n&&SAYILI.has(t.ad)&&+n>=3&&+n<=100?`${t.ad} – en fazla ${n}`:t.ad}
const AY_ONERI=m=>[11,0,1].includes(m)?['Mevsimler','Aylar ve mevsimler','Hava durumu ve giysiler','Giysilerimiz']:m<=4?['Bitkinin bölümleri','Millî bayramlarımız','Mevsimler','Trafik kuralları']:m<=7?['Sağlıklı beslenme','Meyveler ve sebzeler','Güvenli davranışlar','Atıklar ve geri dönüşüm']:['Okul ve sınıf kuralları','Okul eşyaları','Millî bayramlarımız','Deprem ve afetlerden korunma'];
const SIK=['Toplama','Heceler','Saat okuma','Hece birleştirme','Paralarımız','Duygular'];
const sonAl=()=>{try{return JSON.parse(localStorage.getItem('kaSon')||'[]').filter(x=>typeof x==='string').slice(0,5)}catch{return []}};
const sonEkle=q=>{try{const l=[q,...sonAl().filter(x=>fold(x)!==fold(q))].slice(0,6);localStorage.setItem('kaSon',JSON.stringify(l))}catch{}};
const bulAd=ad=>tumKonular().find(t=>t.ad===ad);
let hazirAI=false;
// Bir arama kutusuna öneri listesi bağlar. sec(değer) seçilince çağrılır.
let oneriNo=0;
function oneriBagla(input,sec){const id='kaOneri'+(++oneriNo);const kutu=h('span',{class:'ka-kutu'});input.before(kutu);kutu.append(input);
 const ls=h('div',{class:'ka-oneri',id,role:'listbox',hidden:true});kutu.append(ls);
 input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-expanded','false');input.setAttribute('aria-controls',id);
 let ops=[],akt=-1,zm=0;
 const kapat=()=>{ls.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');akt=-1};
 const vurgula=(ad,q)=>{const b=h('b');const kel=fold(q).split(' ').filter(w=>w.length>=2);if(!kel.length){b.textContent=ad;return b}
  const f=fold(ad).padEnd(ad.length);let im=new Array(ad.length).fill(false);for(const x of kel){let i=f.indexOf(x);while(i>=0){for(let j=i;j<i+x.length&&j<ad.length;j++)im[j]=true;i=f.indexOf(x,i+1)}}
  let i=0;while(i<ad.length){let j=i;while(j<ad.length&&im[j]===im[i])j++;const parca=ad.slice(i,j);b.append(im[i]?h('mark',{text:parca}):parca);i=j}return b};
 const satir=(rz,rzc,bas,alt,val)=>{const i=ops.length;const o=h('div',{class:'op',role:'option',id:id+'-'+i,'aria-selected':'false',onmousedown:e=>e.preventDefault(),onclick:()=>{kapat();sec(val)}},h('span',{class:'rz '+rzc,text:rz}),h('div',{},bas,alt?h('small',{text:alt}):null));ops.push({o,val});return o};
 const konuSatir=(t,q)=>satir(t.ders||'Konu',DRZ[t.ders]||'s',vurgula(deger(t,q),q),kazanimi(t),deger(t,q));
 function goster(){const q=input.value.trim();ops=[];akt=-1;ls.replaceChildren();
  if(!q){const son=sonAl();if(son.length){ls.append(h('div',{class:'bas',text:'Son aramalarınız'}));son.forEach(x=>ls.append(satir('Son','s',h('b',{text:x}),'',x)))}
   const ay=AY_ONERI(new Date().getMonth()).map(bulAd).filter(Boolean);ls.append(h('div',{class:'bas',text:'Bu dönem için öneriler'}));ay.forEach(t=>ls.append(konuSatir(t,'')));
   const sk=SIK.map(bulAd).filter(t=>t&&!ay.includes(t));ls.append(h('div',{class:'bas',text:'Sık kullanılanlar'}));sk.forEach(t=>ls.append(konuSatir(t,'')));
   ls.append(h('div',{class:'ipucu',text:'Konu, ders adı ya da BEP hedefi yazın. Örn: “20’ye kadar toplama”, “matematik”, “hece”.'}))}
  else{const l=oneriler(q);
   if(l.length){ls.append(h('div',{class:'bas',text:'Önerilen konular'}));l.forEach(({t})=>ls.append(konuSatir(t,q)))}
   else{const y=enYakin(q);if(y.length){ls.append(h('div',{class:'bas',text:'Bunu mu demek istediniz?'}));y.forEach(({t})=>ls.append(konuSatir(t,q)))}
    else if(!hazirAI)ls.append(h('div',{class:'yok',text:'Bu konu hazır konular arasında yok. Ders adıyla (matematik, Türkçe, hayat bilgisi) aramayı deneyin.'}))}
   if(hazirAI&&q.length>=3&&!(l[0]&&fold(l[0].t.ad)===fold(q)))ls.append(satir('Yeni','ai',h('b',{text:'“'+q+'” için yeni kâğıt üret'}),'Yapay zekâ bu konuya özel kâğıt hazırlar.',q))}
  ls.hidden=!ls.childElementCount;input.setAttribute('aria-expanded',String(!ls.hidden))}
 const isaretle=i=>{ops.forEach((x,j)=>{x.o.classList.toggle('akt',j===i);x.o.setAttribute('aria-selected',String(j===i))});akt=i;if(i>=0){input.setAttribute('aria-activedescendant',ops[i].o.id);ops[i].o.scrollIntoView({block:'nearest'})}};
 input.addEventListener('input',()=>{clearTimeout(zm);zm=setTimeout(goster,90)});
 input.addEventListener('focus',goster);
 input.addEventListener('blur',()=>setTimeout(kapat,120));
 input.addEventListener('keydown',e=>{if(ls.hidden&&e.key==='ArrowDown'){goster();return}if(ls.hidden)return;
  if(e.key==='ArrowDown'){e.preventDefault();isaretle(Math.min(ops.length-1,akt+1))}
  else if(e.key==='ArrowUp'){e.preventDefault();isaretle(Math.max(-1,akt-1))}
  else if(e.key==='Escape'){kapat()}
  else if(e.key==='Enter'&&akt>=0){e.preventDefault();const v=ops[akt].val;kapat();sec(v)}
  else if(e.key==='Enter')kapat()});
 return {kapat}}

// ---------- Ekran ----------
let son=null,anahtarYok=false;
const sayfaDiz=(pp,mod)=>{const s=pp.map(p=>kagitCiz(p.kagit,p.o));const ka=s.flatMap(x=>x.filter(y=>!y.classList.contains('cvp'))),ce=s.flatMap(x=>x.filter(y=>y.classList.contains('cvp')));mod=mod||(pp[0]&&pp[0].o.cevap?'hepsi':'kagit');return mod==='kagit'?ka:mod==='cevap'?ce:[...ka,...ce]};
function kur(){
 const main=$('main');if(!main)return;
 let sec=$('konu-ara');if(!sec){sec=h('section',{id:'konu-ara'});main.prepend(sec)}
 if(sec.dataset.kuruldu)return;sec.dataset.kuruldu=1;
 const konu=h('input',{type:'search',id:'kaKonu',placeholder:"Konu, ders ya da BEP hedefi yazın: 20'ye kadar toplama, hece, mevsimler…",autocomplete:'off','aria-label':'Çalışma kâğıdı konusu',maxlength:160});
 const duzey=h('select',{id:'kaDuzey'},h('option',{value:'kolay',text:'Kolay'}),h('option',{value:'orta',text:'Orta'}),h('option',{value:'ileri',text:'İleri'}));
 const sayi=h('select',{id:'kaSayi'},[3,4,5,6,8,10,12].map(n=>h('option',{value:n,text:n,selected:n===4})));
 const tur=(v,t,c)=>h('label',{},h('input',{type:'checkbox',name:'kaTur',value:v,checked:c}),t);
 const kes=h('input',{type:'checkbox',id:'kaKes'}),cvp=h('input',{type:'checkbox',id:'kaCvp',checked:true}),deg=h('input',{type:'checkbox',id:'kaDeg',checked:true}),iri=h('input',{type:'checkbox',id:'kaIri'}),uc=h('input',{type:'checkbox',id:'kaUc'});
 const durum=h('p',{class:'ka-durum',role:'status','aria-live':'polite'});
 const onizle=h('div',{class:'ka-onizle'}),benzer=h('div',{class:'ka-benzer'});
 const sonuc=h('div',{class:'ka-sonuc',hidden:true},h('div',{class:'ka-araclar'},
  h('button',{type:'button',class:'bas1',onclick:()=>yazdir('kagit'),text:'🖨 Çalışma kâğıdını yazdır'}),h('button',{type:'button',onclick:()=>yazdir('cevap'),text:'🖨 Cevap anahtarını yazdır'}),h('button',{type:'button',onclick:()=>yazdir('hepsi'),text:'🖨 İkisini birlikte yazdır / PDF'}),
  h('button',{type:'button',onclick:()=>uret(),text:'↻ Yeniden üret'})),benzer,onizle);
 const btn=h('button',{type:'submit',class:'cta',text:'Çalışma kâğıdı üret'});
 const liste=h('details',{class:'ka-liste'},h('summary',{text:'Hazır konular ('+tumKonular().length+')'}));
 for(const ders of ['Matematik','Türkçe','Hayat Bilgisi']){const ks=tumKonular().filter(t=>t.ders===ders).sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));if(!ks.length)continue;
  liste.append(h('div',{class:'ka-ders'},h('b',{text:ders+' ('+ks.length+')'}),h('div',{},ks.map(t=>h('button',{type:'button',title:kazanimi(t),onclick:()=>{konu.value=t.ad;uret()},text:t.ad})))))}
 const form=h('form',{class:'ka-form',onsubmit:e=>{e.preventDefault();uret()}},
  h('div',{class:'ka-ara'},konu,btn),
  h('div',{class:'ka-sec'},h('label',{},'Düzey ',duzey),h('label',{},'Her etkinlikte soru ',sayi),h('label',{},cvp,'Cevap anahtarı'),h('label',{},deg,'Değerlendirme kutusu (BEP)'),h('label',{},iri,'İri yazı'),h('label',{title:'Aynı konuda kolay, orta ve ileri düzey kâğıtları birlikte hazırlar'},uc,'3 düzey birlikte')),
  h('fieldset',{},h('legend',{text:'Etkinlik türleri'}),tur('isaretle','İşaretle / boya',true),tur('eslestir','Eşleştir',true),h('label',{},kes,'Eşleştirmeyi kes-yapıştır yap'),tur('yaz','Yaz / tamamla',true),tur('dy','Doğru / yanlış',false),tur('noktali','Noktalı yazı',true),tur('avi','Kelime avı (bulmaca)',false),tur('okuma','Okuma metni + sorular',false)),
  durum,liste);
 sec.append(h('div',{class:'card'},h('h2',{text:'Konu yaz, çalışma kâğıdın hazır'}),h('p',{text:'Konuyu, ders adını ya da BEP hedefini yazmaya başlayın; site size uygun konuları önersin. Seçtiğiniz konu için düzeye uygun, yazdırılabilir bir çalışma kâğıdı hazırlanır. Öğrenci adı veya kişisel bilgi yazmayın.'}),form,sonuc));
 oneriBagla(konu,v=>{konu.value=v;uret()});
 fetch('/api/uret').then(r=>r.json()).then(j=>{hazirAI=!!(j&&j.hazir)}).catch(()=>{});

 function benzerleri(k,kagit){const t=sablonBul(k);benzer.replaceChildren();const ders=t&&t.ders;let l=[];
  const kok=x=>new Set([...kelimeler(x)].filter(w=>w.length>=4&&!['matematik','turkce','hayat','bilgisi','bilir','eder','yapar','olarak','sekilde'].includes(w)).map(w=>w.slice(0,5)));
  if(t){const kel=kok(t);
   l=tumKonular().filter(x=>x!==t).map(x=>({x,p:[...kok(x)].filter(w=>kel.has(w)).length*3+(x.ders===ders?4:0)})).sort((a,b)=>b.p-a.p||Math.random()-.5).slice(0,5).map(o=>o.x)}
  else l=oneriler((kagit&&kagit.baslik)||k,5).map(o=>o.t);
  if(!l.length)return;benzer.append(h('b',{text:'Benzer konular:'}),...l.map(x=>h('button',{type:'button',title:kazanimi(x),onclick:()=>{konu.value=x.ad;uret()},text:x.ad})))}

 async function uret(){
  const k=konu.value.trim();if(k.length<2){durum.className='ka-durum hata';durum.textContent='Önce bir konu yazın.';konu.focus();return}
  const turler=[...form.querySelectorAll('input[name=kaTur]:checked')].map(x=>x.value);
  if(!turler.length){durum.className='ka-durum hata';durum.textContent='En az bir etkinlik türü seçin.';return}
  const o={konu:k,duzey:duzey.value,sayi:+sayi.value,turler,kes:kes.checked,cevap:cvp.checked,deg:deg.checked,iri:iri.checked,uc:uc.checked};
  btn.disabled=true;durum.className='ka-durum';durum.replaceChildren(h('span',{class:'ka-yukle'}),'Çalışma kâğıdı hazırlanıyor…');
  let kagit=null,kaynak='',not='';
  const s0=sablonBul(k);
  if(!anahtarYok&&!(s0&&fold(s0.ad)===fold(k.replace(/\s*–\s*en fazla\s*\d+\s*$/,''))))try{const apiTur=turler.filter(t=>!['dy','noktali','avi'].includes(t));const r=await fetch('/api/uret',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...o,turler:apiTur.length?apiTur:['isaretle']})});const j=await r.json().catch(()=>({}));
   if(j.error==='anahtar-yok')anahtarYok=true;if(r.ok&&j.kagit){kagit=dyEkle(j.kagit,turler);kaynak='ai'}else if(j.error&&!/anahtar-yok|uretim-hatasi/.test(j.error))not=j.error}catch{}
  if(!kagit){const s=s0;
   if(s){kagit=sablonKagit(s,o.duzey,o.sayi,turler,k);kaynak='sablon';if(turler.includes('okuma')&&!kagit.bolumler.some(b=>b.tur==='okuma'))not='Bu konu için okuma metni yok; okuma için "Okuma metni ve sorular" konusunu seçin.'}
   else{btn.disabled=false;durum.className='ka-durum hata';const y=[...oneriler(k,4).map(x=>x.t),...enYakin(k,3).map(x=>x.t)].filter((x,i,a)=>a.indexOf(x)===i).slice(0,4);
    durum.replaceChildren(not||'Bu konu hazır konular arasında yok.',y.length?' En yakın konular:':' Aşağıdaki “Hazır konular” listesinden seçebilirsiniz.',y.length?h('span',{class:'ka-yakin'},y.map(t=>h('button',{type:'button',onclick:()=>{konu.value=t.ad;uret()},text:t.ad}))):'');if(!y.length)liste.open=true;return}}
  const parcalar=[];
  if(o.uc&&kaynak==='sablon')for(const d of ['kolay','orta','ileri']){const kg=d===o.duzey?kagit:sablonKagit(s0,d,o.sayi,turler,k);const n2=ekBolumler(kg,turler,d);if(n2&&!not)not=n2;parcalar.push({kagit:kg,o:{...o,duzey:d,kaynak}})}
  else{const n2=ekBolumler(kagit,turler,o.duzey);if(n2&&!not)not=n2;parcalar.push({kagit,o:{...o,kaynak}})}
  if(o.uc&&kaynak!=='sablon'&&!not)not='3 düzey seçeneği hazır konularda çalışır; bu kâğıt tek düzey hazırlandı.';
  son={parcalar,baslik:kagit.baslik||k};onizle.replaceChildren(...sayfaDiz(parcalar));onizle.querySelectorAll('.kg').forEach(k=>{k.style.width='794px';k.style.maxWidth='none';k.style.zoom=''});sonuc.hidden=false;try{sigdir(onizle)}catch(e){}olcekle();const ss=son;Promise.race([Promise.all([document.fonts?document.fonts.ready:0,...[...onizle.querySelectorAll('img')].map(im=>im.complete?0:new Promise(r=>{im.addEventListener('load',r);im.addEventListener('error',r)}))]),new Promise(r=>setTimeout(r,5000))]).then(()=>{if(son!==ss)return;try{sigdir(onizle)}catch(e){}olcekle()});benzerleri(k,kagit);btn.disabled=false;sonEkle(k);
  durum.className='ka-durum';durum.textContent='Hazır: '+(kagit.baslik||k)+(parcalar.length>1?' (3 düzey)':'')+(not?' · '+not:'');
  try{window.pusulaTakip?.('uret',{konu:k.slice(0,60),kaynak})}catch{}
  sonuc.scrollIntoView({behavior:'smooth',block:'start'})}
 function olcekle(){const w=onizle.clientWidth-28;onizle.querySelectorAll('.kg').forEach(k=>{k.style.width='794px';k.style.maxWidth='none';k.style.zoom=w>0&&w<794?(w/794).toFixed(3):''})}
 addEventListener('resize',()=>{clearTimeout(olcekle.z);olcekle.z=setTimeout(olcekle,150)});
 sec.__uret=(q)=>{konu.value=q;uret()};
}
function yazdir(mod){
 if(!son)return;const f=h('iframe',{title:'Yazdırma',style:'position:fixed;right:0;bottom:0;width:0;height:0;border:0'});document.body.append(f);
 const d=f.contentDocument;d.open();d.write('<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>'+(son.baslik||'Çalışma kâğıdı').replace(/[<&]/g,'')+'</title></head><body style="margin:0"></body></html>');d.close();
 d.head.append(Object.assign(d.createElement('style'),{textContent:FONT+KCSS+DKCSS}));
 mod=mod||'hepsi';const on=document.querySelector('#konu-ara .ka-onizle');[...on.querySelectorAll(':scope>.kg')].filter(p=>mod==='hepsi'||(mod==='cevap')===p.classList.contains('cvp')).forEach(p=>{const c=d.importNode(p,true);c.style.zoom='';c.style.width='';c.style.maxWidth='';d.body.append(c)});
 const bas=()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)};
 Promise.race([Promise.all([d.fonts?Promise.all([d.fonts.load("16px Okul"),d.fonts.load("16px Andika","abcçğış")]).then(()=>d.fonts.ready):Promise.resolve(),...[...d.images].map(im=>im.complete?0:new Promise(r=>{im.addEventListener('load',r);im.addEventListener('error',r)}))]),new Promise(r=>setTimeout(r,6000))]).then(()=>setTimeout(bas,150),()=>setTimeout(bas,150))}
// Ana sayfaya hızlı arama (önerili)
function hizli(){const hero=document.querySelector('main .hero');if(!hero||hero.querySelector('.ka-hizli'))return;
 const i=h('input',{type:'search',placeholder:'Hangi konuda çalışma kâğıdı istiyorsunuz?','aria-label':'Çalışma kâğıdı konusu',maxlength:160,autocomplete:'off'});
 const git=q=>{q=String(q||'').trim();if(!q)return i.focus();location.hash='#konu-ara';setTimeout(()=>$('konu-ara')?.__uret?.(q),50)};
 const f=h('form',{class:'ka-hizli',onsubmit:e=>{e.preventDefault();git(i.value)}},i,h('button',{type:'submit',text:'Kâğıt üret'}));
 const p=hero.querySelector('h1');(p?.nextElementSibling||p)?.after(f);oneriBagla(i,v=>{i.value=v;git(v)})}
function basla(){kur();hizli()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',basla);else basla();
})();

