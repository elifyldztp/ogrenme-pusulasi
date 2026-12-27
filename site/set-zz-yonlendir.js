// Akıllı arama: ziyaretçi ihtiyacını yazar ("okuma yazma", "ödev", "karne"…), site ilgili bölüm,
// etkinlik ya da paylaşıma yönlendirir. Bulamazsa o konuda çalışma kâğıdı hazırlamayı önerir.
// Her şey tarayıcıda çalışır; yazılan arama hiçbir yere gönderilmez.
(()=>{'use strict';
if(window.__yonlendir)return;window.__yonlendir=1;
const ANA=location.pathname==='/'||location.pathname==='/index.html';
const sade=s=>String(s||'').toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g,c=>({'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u','â':'a','î':'i','û':'u'})[c]).replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);

// [başlık, açıklama, hedef, tür, anahtar kelimeler]
const BOLUM=[
['Konuya göre çalışma kâğıdı hazırla','Konuyu yazın, kâğıt hazır: yazdırın, PDF kaydedin ya da QR ödev yapın.','#konu-ara','Çalışma kâğıdı','calisma kagidi kagit foy yaprak test worksheet hazirla uret olustur bep hedefi konu'],
['BaSaRa hece çalışma kâğıtları','Ses ve hece temelli okuma yazma kâğıtları.','#basara','Çalışma kâğıdı','basara hece okuma yazma harf ses ilk okuma sesli harf'],
['Matematik setleri','Sayma, toplama, çıkarma ve işlem kâğıtları.','#matematik','Çalışma kâğıdı','matematik toplama cikarma carpma bolme sayi rakam islem sayma'],
['Hazır materyaller','Yazdırmaya hazır çalışma kâğıtları ve materyaller.','#hazir-materyaller','Materyal','hazir materyal pdf indir yazdir dokuman'],
['Kendin oluştur','Kendi çalışma kâğıdınızı adım adım oluşturun.','#calisma-kagitlari','Çalışma kâğıdı','kendin olustur tasarla duzenle kagit'],
['QR kodlu ödev','Çalışma kâğıdını QR kodla öğrenciye ve veliye ödev olarak gönderin.','#odev','Ödev','odev ev odevi qr kod gonder veli paylas'],
['Resimli yapboz','Ekranda oynanan resimli yapbozlar.','#resimyapboz','Oyun','yapboz puzzle resim oyun parca'],
['İşlem yapbozu','Matematik işlemleriyle oynanan yapbozlar.','#yapboz','Oyun','yapboz islem matematik oyun puzzle'],
['Ders etkinlikleri','Sesli ve etkileşimli ders etkinlikleri.','#dersler','Etkinlik','ders etkinlik etkilesimli sesli akilli tahta'],
['Eğitim uygulamaları','Okuma yazma, matematik, duygu ve hareket uygulamaları (Harfiko, Matex, Kalp Pusulası, Hareketle Güçlen…).','#uygulamalar','Uygulama','uygulama app harfiko okuyorum matex ketam kalp pusulasi duygu hareketle guclen hareket bepai pekistir telefon tablet'],
['Öğretmen araçları','BEP hedefi, gözlem formu, günlük plan ve değerlendirme araçları.','#ogretmen-araclari','Öğretmen','bep bep hedefi bireysellestirilmis gozlem formu gunluk plan degerlendirme rapor ogretmen araci olcme performans kaba degerlendirme'],
['Öğretmen ve veli kaynakları','Aileler ve öğretmenler için kaynaklar.','#kaynaklar','Kaynak','kaynak veli aile rehber okuma onerisi'],
['Ekibimiz','Öğrenme Pusulası ekibi.','#hakkimda','Hakkımızda','hakkimizda ekip kim elif yildiztepe yusuf kaya ozlem pinar'],
['Projeler','Ekibin projeleri ve uygulamaları.','#projeler','Hakkımızda','proje projeler yarisma teknofest'],
['İletişim','Bize WhatsApp ya da e-postayla ulaşın.','#iletisim','İletişim','iletisim ulas whatsapp telefon e posta mail mesaj yaz'],
['Gizlilik ve analiz tercihleri','Kişisel veriler ve çerez tercihleri.','#gizlilik','Gizlilik','gizlilik kvkk cerez veri'],
['Karne Günü Başarı Belgesi','Sınıf listesini yapıştırın; her öğrenciye özel övgüyle belgeler hazırlansın.','/etkinlik/basari-belgesi/','Karne','basari belgesi sertifika belge karne odul takdir tesekkur ovgu'],
['Karne çantası isim etiketi','Adı yazın; sıcak hava balonlu ya da penguenli renkli isim etiketi hazırlansın, yazdırın ya da PNG indirin.','/etkinlik/karne-cantasi/','Karne','karne cantasi canta isim etiketi etiket isimlik ad yazma balon penguen kar kuresi dolap etiketi kapı isimligi sinif listesi'],
['Kısa Bir Mola karne panosu','A4\'e yazdırılıp birleştirilen dev pano ve akıllı tahta sürümü.','/etkinlik/karne-panosu/','Karne','karne panosu pano afis yariyil tatil kardan adam sinif susleme'],
['Tatil Treni karne panosu','Dev afiş, öğrenci fotoğraflı tatil biletleri ve akıllı tahta sürümü.','/etkinlik/tatil-treni/','Karne','karne panosu tatil treni bilet afis pano yariyil fotograf'],
['Akıllı tahtada pano (Kısa Bir Mola)','Çıktı almadan tam ekran karne panosu.','/etkinlik/karne-panosu/tahta.html','Akıllı tahta','akilli tahta pano tam ekran karne'],
['Akıllı tahtada pano (Tatil Treni)','Çıktı almadan tam ekran Tatil Treni panosu.','/etkinlik/tatil-treni/tahta.html','Akıllı tahta','akilli tahta pano tam ekran tren'],
['İyileştiren Hikayeler','Duyguları tanımaya yardım eden sesli, resimli hikâyeler.','https://iyilestiren-hikayeler.web.app','Hikâye','hikaye masal duygu korku ofke kaygi kiskanclik tirnak yeme empati sesli hikaye'],
];
// Etkinlik listesindeki her etkinlik için ek anahtar kelimeler
const EK={
'hayat-bilgisi-1':'hayat bilgisi 1 sinif birinci sinif ilkokul 138 etkinlik',
'ev-odevleri-hb1':'ev odevi odev hayat bilgisi 1 sinif aile evde',
'maarifin-kalbinde-oyun':'maarifin kalbinde oyun oyun 28 oyun beden egitimi hareket mangala',
'hareketini-yap':'hareket isim tanisma oyun maarifin kalbinde',
'okuma-kitapciklari':'okuma yazma hece kitapcik ilk okuma basara m sesi okuma kitabi',
'guzel-yazi':'guzel yazi yazma el yazisi okuma anlama metin',
'kis-rakamlari':'rakam sayi matematik yapboz kis',
'kis-masallari':'matematik yapboz masal kis islem',
'kis-okuma':'okuma ses hece kelime yapboz kis',
'dunyamiz':'dunya dunyamiz fen hayat bilgisi',
'gece-gunduz':'gece gunduz dunya donme fen',
'ara-tatil-okul-oncesi':'okul oncesi ara tatil anaokulu 4 6 yas tatil kitabi',
'ara-tatil-dijital-okul-oncesi':'okul oncesi ara tatil anaokulu kitapcik tatil',
'ara-tatil-dijital-ilkokul':'ilkokul ara tatil kitapcik tatil',
'ara-tatil-dijital-ortaokul':'ortaokul ara tatil kitapcik tatil',
'ara-tatil-dijital-lise':'lise ara tatil kitapcik tatil',
'yerli-yolculuk':'yerli yolculuk teknoloji turkiye sehir harita il kesfet',
'hafiza-ormani':'hafiza eslestirme dikkat kart oyun bellek otizm',
'eylem-kartlari':'eylem eylemler fiil kart kartlari ne yapiyor yemek icmek uyumak kosmak konusma dil gelisimi ifade edici dil alici dil soyle resmi bul esini bul otizm',
'saat-atolyesi':'saat zaman analog dijital romen rakam akrep yelkovan saat okuma saati ogren tam yarim ceyrek gecer kala matematik 3d',
'duygulari-eslestir':'duygu duygular eslestir yuz ifadesi mutlu uzgun kizgin korkmus sasirmis sakin sosyal duygusal otizm duygu tanima oyun',
'sakinlesme-kosesi':'sakinlesme sakin nefes nefes egzersizi rahatlama ofke kriz kaygi otizm duygu duzenleme baloncuk mola'
};
// Ziyaretçinin kendi kelimesi → sitedeki karşılığı
const ES={
odev:'odev ev odevi qr',ev:'ev odevi',okuma:'okuma hece harf basara kitapcik',yazma:'yazma guzel yazi harf hece',okumayazma:'okuma yazma hece',
harf:'harf hece basara',hece:'hece basara okuma',ses:'ses hece basara',matematik:'matematik sayi islem saat',sayi:'sayi rakam matematik',rakam:'rakam sayi',saat:'saat atolyesi zaman',zaman:'saat atolyesi',romen:'romen saat',akrep:'saat',yelkovan:'saat',
toplama:'toplama matematik islem',cikarma:'cikarma matematik islem',oyun:'oyun yapboz eslestirme',eglence:'oyun yapboz',puzzle:'yapboz',
karne:'karne pano belge canta etiket',tatil:'tatil ara tatil karne',yariyil:'karne tatil pano',pano:'pano karne',sertifika:'basari belgesi',belge:'basari belgesi',etiket:'isim etiketi karne cantasi',isim:'isim etiketi',canta:'karne cantasi',
duygu:'duygu duygulari eslestir yuz hikaye kalp pusulasi sakinlesme',davranis:'duygu hikaye sakinlesme',yuz:'duygulari eslestir yuz ifadesi',ifade:'duygulari eslestir yuz ifadesi',sosyal:'duygulari eslestir hayat bilgisi',ofke:'sakinlesme nefes',kriz:'sakinlesme nefes',sinir:'sakinlesme nefes',kaygi:'sakinlesme nefes hikaye',rahatlama:'sakinlesme nefes',nefes:'nefes sakinlesme',hikaye:'hikaye masal',eylem:'eylem kartlari',fiil:'eylem kartlari',konusma:'eylem kartlari soyle',dil:'eylem kartlari dil gelisimi',masal:'masal hikaye',otizm:'duygulari eslestir sakinlesme nefes dikkat eslestirme bep',
dikkat:'dikkat hafiza eslestirme',hafiza:'hafiza eslestirme',bep:'bep hedefi ogretmen araci',plan:'gunluk plan bep',rapor:'rapor degerlendirme',
form:'gozlem formu',akilli:'akilli tahta',tahta:'akilli tahta',etkilesimli:'etkilesimli etkinlik',
hareket:'hareket oyun hareketle guclen',spor:'hareket oyun',beden:'hareket oyun',fen:'dunya gece gunduz',
okuloncesi:'okul oncesi',anaokulu:'okul oncesi',kres:'okul oncesi',ilkokul:'ilkokul 1 sinif',ortaokul:'ortaokul',lise:'lise',
veli:'veli aile kaynak odev',aile:'aile veli kaynak',iletisim:'iletisim whatsapp',ulas:'iletisim',
kagit:'calisma kagidi',foy:'calisma kagidi',test:'calisma kagidi',yazdir:'calisma kagidi materyal pdf',pdf:'pdf materyal'
};
const kayit=[];
const ekle=(baslik,acik,hedef,tur,kel)=>kayit.push({baslik,acik,hedef,tur,b:sade(baslik),k:sade(kel+' '+tur),a:sade(acik)});
BOLUM.forEach(x=>ekle(...x));
function etkinlikleriEkle(){const E=window.ETKINLIKLER||{};for(const [kod,e] of Object.entries(E)){if(kayit.some(r=>r.kod===kod))continue;
 ekle(e.ad,'Hazırlayan: '+(e.hazirlayan||'')+' · Sitede açılır, sesli ve etkileşimli.','/etkinlik.html?e='+kod,'Etkinlik',(EK[kod]||'')+' '+kod.replace(/-/g,' '));kayit[kayit.length-1].kod=kod}}
etkinlikleriEkle();
let icerikYuklendi=false;
function icerikleriYukle(){if(icerikYuklendi)return;icerikYuklendi=true;
 fetch('/api/content').then(r=>r.ok?r.json():[]).then(L=>{(Array.isArray(L)?L:[]).forEach(c=>{const body=String(c.body||'');
  const site=(body.match(/https:\/\/ogrenmepusulasi\.com\/[^\s|]+/)||[])[0],dis=(body.match(/https?:\/\/[^\s|]+/)||[])[0];
  let hedef=site?site.replace('https://ogrenmepusulasi.com',''):(dis||'#ekipten');
  if(kayit.some(r=>r.hedef===hedef&&r.tur!=='Paylaşım'))return;
  const ozet=body.replace(/\[(yeni|dosya)\]/g,' ').replace(/https?:\/\/\S+/g,'').replace(/\s+/g,' ').trim().slice(0,110);
  ekle(String(c.title||''),ozet,hedef,'Paylaşım',String(c.category||'')+' '+body.slice(0,400))})}).catch(()=>{})}

function puanla(q){const t=sade(q).split(' ').filter(w=>w.length>1||/\d/.test(w));if(!t.length)return[];
 const bitisik=sade(q).replace(/ /g,'');const gen=[];t.forEach(w=>{if(ES[w])gen.push(...ES[w].split(' '))});if(ES[bitisik])gen.push(...ES[bitisik].split(' '));
 const bul=(m,w)=>m.includes(' '+w)||m.startsWith(w)?2:(w.length>3&&m.includes(w)?1:0);
 return kayit.map(r=>{let p=0,hepsi=true;
  for(const w of t){const s=bul(r.b,w)*4+bul(r.k,w)*2+bul(r.a,w);if(!s)hepsi=false;p+=s}
  for(const w of gen){p+=(bul(r.b,w)*2+bul(r.k,w))*.5}
  if(hepsi&&t.length>1)p*=1.5;if(r.b.startsWith(t[0]))p+=2;
  if(r.tur==='Paylaşım')p*=.8;return {r,p}}).filter(x=>x.p>=2).sort((a,b)=>b.p-a.p).map(x=>x.r).filter((r,i,L)=>!L.slice(0,i).some(o=>o.hedef===r.hedef||o.b.slice(0,22)===r.b.slice(0,22))).slice(0,7)}

function git(hedef,yeni){if(/^https?:/.test(hedef)){window.open(hedef,'_blank','noopener');return}
 if(hedef.startsWith('#')){if(ANA){if(location.hash===hedef)window.dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=hedef}else location.href='/'+hedef;return}
 location.href=hedef}
function kagitHazirla(q){if(ANA){location.hash='#konu-ara';kagitDoldur(q)}else location.href='/?konu='+encodeURIComponent(q)+'#konu-ara'}
function kagitDoldur(q,deneme=0){const i=document.getElementById('kaKonu');if(!i){if(deneme<40)setTimeout(()=>kagitDoldur(q,deneme+1),150);return}
 i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));setTimeout(()=>{try{i.form?.requestSubmit?i.form.requestSubmit():i.form?.submit()}catch(_){}},120);i.scrollIntoView({block:'center'})}

const CSS=`#yzAra{position:relative;flex:1 1 300px;max-width:520px;margin:0 12px;min-width:0}
#yzAra input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:11px 14px 11px 42px;border:2px solid #c9d6e6;border-radius:999px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2314275a' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-4-4'/%3E%3C/svg%3E") no-repeat 14px center/20px;color:#14275a}
#yzAra input:focus{outline:3px solid #f3b33d;border-color:#14275a}
#yzListe{position:absolute;left:0;right:0;min-width:min(480px,92vw);top:calc(100% + 6px);background:#fff;border-radius:16px;box-shadow:0 14px 40px #0f1f3a33;z-index:1000;overflow:hidden;max-height:70vh;overflow-y:auto;text-align:left}
#yzListe[hidden]{display:none}
#yzListe a{display:flex;gap:10px;align-items:flex-start;padding:10px 14px;color:#14275a;text-decoration:none;border-bottom:1px solid #eef2f7}
#yzListe a:last-child{border-bottom:0}
#yzListe a.sec,#yzListe a:hover{background:#fff6dc}
#yzListe .t{font-weight:700;display:block;line-height:1.25}
#yzListe .d{font-size:13px;color:#5a6b8c;display:block;line-height:1.3;margin-top:2px}
#yzListe .e{flex:none;font-size:11px;font-weight:700;background:#e8eef7;color:#33456e;border-radius:999px;padding:3px 8px;margin-top:2px;white-space:nowrap}
#yzListe a.kagit .e{background:#ffe08a;color:#5a4300}
#yzListe .bos{padding:12px 14px;color:#5a6b8c;font-size:14px}
@media(max-width:760px){#yzAra{order:5;flex:1 1 100%;max-width:none;margin:10px 0 2px}}`;

function kur(){const top=document.querySelector('header .top');if(!top||document.getElementById('yzAra'))return;
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
 const k=document.createElement('div');k.id='yzAra';k.setAttribute('role','search');
 k.innerHTML='<input type="search" id="yzGir" placeholder="Ne arıyorsunuz? Örn. okuma yazma, ev ödevi, karne…" autocomplete="off" aria-label="Sitede ara" aria-controls="yzListe" aria-expanded="false" maxlength="80"><div id="yzListe" role="listbox" hidden></div>';
 const brand=top.querySelector('.brand');brand?brand.after(k):top.prepend(k);
 const gir=k.querySelector('input'),liste=k.querySelector('#yzListe');let sonuc=[],sec=-1;
 const kapat=()=>{liste.hidden=true;gir.setAttribute('aria-expanded','false');sec=-1};
 function goster(){etkinlikleriEkle();const q=gir.value.trim();if(q.length<2){kapat();return}
  sonuc=puanla(q).map(r=>({t:r.baslik,d:r.acik,e:r.tur,h:r.hedef}));
  sonuc.push({t:'“'+q+'” konusunda çalışma kâğıdı hazırla',d:'Site bu konuda yazdırılabilir bir kâğıt hazırlar.',e:'Kâğıt üret',k:q});
  liste.innerHTML=(sonuc.length===1?'<div class="bos">Bu aramayla eşleşen bir bölüm bulamadım. Farklı bir kelime deneyin ya da kâğıt hazırlatın:</div>':'')+
   sonuc.map((s,i)=>'<a href="'+(s.k?'#konu-ara':esc(s.h))+'" role="option" data-i="'+i+'" class="'+(s.k?'kagit':'')+'"><span class="e">'+esc(s.e)+'</span><span><span class="t">'+esc(s.t)+'</span><span class="d">'+esc(s.d)+'</span></span></a>').join('');
  liste.hidden=false;gir.setAttribute('aria-expanded','true');sec=-1}
 function ac(i){const s=sonuc[i];if(!s)return;kapat();gir.blur();if(s.k)kagitHazirla(s.k);else git(s.h)}
 function isaretle(){liste.querySelectorAll('a').forEach((a,i)=>a.classList.toggle('sec',i===sec));liste.querySelectorAll('a')[sec]?.scrollIntoView({block:'nearest'})}
 gir.addEventListener('focus',icerikleriYukle,{once:true});
 gir.addEventListener('input',goster);gir.addEventListener('focus',()=>{if(gir.value.trim().length>1)goster()});
 gir.addEventListener('keydown',e=>{if(liste.hidden&&e.key!=='Enter')return;
  if(e.key==='ArrowDown'){e.preventDefault();sec=Math.min(sec+1,sonuc.length-1);isaretle()}
  else if(e.key==='ArrowUp'){e.preventDefault();sec=Math.max(sec-1,0);isaretle()}
  else if(e.key==='Enter'){e.preventDefault();if(liste.hidden)goster();ac(sec<0?0:sec)}
  else if(e.key==='Escape'){kapat()}});
 liste.addEventListener('mousedown',e=>e.preventDefault());
 liste.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();ac(+a.dataset.i)});
 document.addEventListener('click',e=>{if(!k.contains(e.target))kapat()});
 // Başka sayfadan "kâğıt hazırla" ile gelindiyse
 try{const p=new URLSearchParams(location.search).get('konu');if(p&&ANA){history.replaceState(null,'','/#konu-ara');kagitDoldur(p.slice(0,160))}}catch(_){}
}
// Paylaşımlardaki dış bağlantılar, yayımlandığı hâliyle (tam adres) görünür ve tıklanır olsun
const DEPO='/storage/v1/object/public/';
const LINKCSS='display:inline-block;margin:4px 0;padding:6px 2px;font-size:17px;font-weight:700;color:#0b57d0;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere;word-break:break-word;background:none;border:0;box-shadow:none';
function baglantiDuzelt(){
 document.querySelectorAll('#teamContent a.pd-link:not([data-yz])').forEach(a=>{a.dataset.yz='1';let u;try{u=new URL(a.href)}catch(_){return}
  if(u.hostname==='ogrenmepusulasi.com'||u.hostname===location.hostname){a.textContent='▶ Sitede aç';a.removeAttribute('target');a.href=u.pathname+u.search+u.hash;
   a.style.cssText+=';display:inline-flex;margin:4px 0;padding:10px 16px;font-size:16px;font-weight:700;border-radius:12px;background:#14275a;color:#fff;text-decoration:none'}
  else{a.className='yz-url';a.textContent=a.getAttribute('href');a.target='_blank';a.rel='noopener';a.style.cssText=LINKCSS}});
 // "Yeni eklenenler" şeridi ve yüzen paneldeki kartlar: dış bağlantının adresini de yaz
 document.querySelectorAll('.ys-k').forEach(k=>{if(k.dataset.yz)return;const l=k.querySelector('.ys-ac a[href]');if(!l)return;k.dataset.yz='1';let u;try{u=new URL(l.href)}catch(_){return}
  if(u.hostname==='ogrenmepusulasi.com'||u.hostname===location.hostname||u.pathname.includes(DEPO))return;
  const x=document.createElement('a');x.href=l.href;x.target='_blank';x.rel='noopener';x.className='yz-url';x.textContent=l.href.replace(/\/$/,'');x.style.cssText=LINKCSS+';font-size:14px;display:block;padding:2px 0;margin:2px 0 6px';
  const ac=k.querySelector('.ys-ac');ac?ac.before(x):k.append(x)})}
// Uygulama kartlarına bağlantı ekle (ör. İyileştiren Hikâyeler)
const KART_LINK=[[/İyileştiren Hik/i,'https://iyilestiren-hikayeler.web.app','📖 Uygulamayı aç']];
function kartLinkleri(){document.querySelectorAll('article.card h3').forEach(h=>{const a=h.closest('article');if(!a||a.closest('#teamContent')||a.querySelector('.yz-kartlink'))return;
 for(const [re,url,yazi] of KART_LINK){if(!re.test(h.textContent))continue;const l=document.createElement('a');l.className='yz-kartlink';l.href=url;l.target='_blank';l.rel='noopener';
  l.innerHTML=yazi+'<span style="display:block;font-weight:700;font-size:14px;text-decoration:underline;overflow-wrap:anywhere">'+url+'</span>';
  l.style.cssText='display:block;margin:10px 0 4px;padding:10px 14px;border-radius:12px;background:#14275a;color:#fff;text-decoration:none;font-weight:800;text-align:center';
  const p=a.querySelector('.pusula-actions');p?p.before(l):a.append(l)}})}
function baglantiIzle(){kartLinkleri();const b=document.getElementById('teamContent');if(!b)return;baglantiDuzelt();let bek=0;new MutationObserver(()=>{if(bek)return;bek=requestAnimationFrame(()=>{bek=0;baglantiDuzelt();kartLinkleri()})}).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{kur();baglantiIzle()});else{kur();baglantiIzle()}
})();
