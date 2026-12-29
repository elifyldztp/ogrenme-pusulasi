// Konu ara: hazır konu kütüphanesi (anahtar gerektirmez, internetsiz çalışır).
// Her konu: ad, ders, k (arama kelimeleri), uret(düzey, adet) -> {baslik, kazanim, isaretle, yaz, eslestir, okuma?}
(()=>{'use strict';
const rnd=n=>Math.floor(Math.random()*n),karis=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const SECN={kolay:2,orta:3,ileri:4};
const sec=(dogru,yanlislar,d)=>{const y=karis([...new Set(yanlislar.map(String))].filter(x=>x!==String(dogru))).slice(0,SECN[d]-1);const s=karis([String(dogru),...y]);return {secenekler:s,dogru:s.indexOf(String(dogru))}};
const uniqBy=(a,f)=>{const s=new Set();return a.filter(x=>{const k=f(x);if(s.has(k))return false;s.add(k);return true})};
const doldur=(t,o)=>t.replace(/\{(\w)\}/g,(_,k)=>o[k]??'');

// Eşleme türü: öğeler [emoji, ipucu, cevap]
function esle(c){return {...c,uret(d,n){
 const hv=d==='ileri'&&c.ileri?[...(c.orta||[]),...c.ileri]:d==='orta'&&c.orta?[...c.items,...c.orta]:c.items;
 const l=karis(hv).slice(0,Math.max(n,3)),cevaplar=hv.map(x=>x[2]);
 return {baslik:c.baslik,kazanim:c.kazanim,
  isaretle:l.slice(0,n).map(([e,p,a])=>({soru:doldur(c.s,{e,p}),...sec(a,cevaplar,d)})),
  yaz:l.slice(0,n).map(([e,p,a])=>({soru:doldur(c.y,{e,p}),cevap:a})),
  eslestir:uniqBy(l,x=>x[2]).slice(0,5).map(([e,p,a])=>({sol:(e?e+' ':'')+p,sag:a}))}}}}
// Soru bankası türü: [soru, doğru, yanlış...], isteğe bağlı eşleştirme çiftleri
function banka(c){return {...c,uret(d,n){
 const l=karis(c.sorular).slice(0,n);
 return {baslik:c.baslik,kazanim:c.kazanim,
  isaretle:l.map(([s,a,...y])=>({soru:s,...sec(a,y,d)})),
  yaz:l.map(([s,a])=>({soru:s.includes('____')?s:s+' ____',cevap:a})),
  eslestir:c.esl?karis(c.esl).slice(0,5).map(([sol,sag])=>({sol,sag})):[]}}}}

const SAYI=['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz','on'];
const ONLAR=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan'];
const yazi=n=>n===100?'yüz':n<=10?SAYI[n]:(ONLAR[Math.floor(n/10)]+(n%10?' '+SAYI[n%10]:''));
const MEYVE=['🍎','🍐','🍊','🍋','🍌','🍓','🍇','🍒'];
const GUN=['pazartesi','salı','çarşamba','perşembe','cuma','cumartesi','pazar'];
const AY=['ocak','şubat','mart','nisan','mayıs','haziran','temmuz','ağustos','eylül','ekim','kasım','aralık'];
const ilkBuyuk=s=>s.charAt(0).toLocaleUpperCase('tr-TR')+s.slice(1);
// Türkçe ek uyumu: -den/-dan/-ten/-tan
const ayrilma=w=>{const v=[...w].reverse().find(ch=>'aeıioöuü'.includes(ch))||'a',sert='fstkçşhp'.includes(w.slice(-1));return (sert?'t':'d')+('eiöü'.includes(v)?'en':'an')};

const K=[
// ================= MATEMATİK =================
{ad:'Saat okuma',ders:'Matematik',k:['saat','akrep','yelkovan','buçuk','yarım saat','tam saat','zaman ölç'],
 uret(d,n){const l=karis([...Array(12).keys()]).slice(0,Math.max(n,4)).map((h,i)=>{const yarim=d==='kolay'?false:d==='orta'?i%2===1:i%2===0;const s=h===0?12:h;return {e:`[[saat:${s}:${yarim?30:0}]]`,t:yarim?`${s} buçuk`:`saat ${s}`}});
  const tum=[...Array(12).keys()].flatMap(h=>{const s=h===0?12:h;return d==='kolay'?[`saat ${s}`]:[`saat ${s}`,`${s} buçuk`]});
  return {baslik:d==='kolay'?'Tam saatleri okuyalım':'Saatleri okuyalım',kazanim:d==='kolay'?'Analog saatte tam saatleri okur.':'Analog saatte tam ve yarım saatleri okur.',
   isaretle:l.slice(0,n).map(x=>({soru:`Saat kaç? ${x.e}`,...sec(x.t,tum.filter(t=>t!==x.t).sort(()=>Math.random()-.5),d)})),
   yaz:l.slice(0,n).map(x=>({soru:`${x.e} Saat ____`,cevap:x.t.replace('saat ','')})),
   eslestir:l.slice(0,5).map(x=>({sol:x.e,sag:x.t}))}}},
{ad:'Paralarımız',ders:'Matematik',k:['para','lira','tl','kuruş','alışveriş','bozuk'],
 uret(d,n){const B=d==='kolay'?[1,5,10]:d==='orta'?[1,5,10,20]:[5,10,20,50,100];const is=[],yz=[],es=[];
  for(let i=0;i<n;i++){const a=B[rnd(B.length)],b=B[rnd(B.length)],t=a+b;
   is.push({soru:`${a} TL + ${b} TL = ? TL`,...sec(t,[t+1,t-1,t+5,t-5,t+10].filter(x=>x>0),d)});
   const c=1+rnd(d==='kolay'?5:9);yz.push({soru:`${'🪙'.repeat(c)}  Her biri 1 TL. Toplam ____ TL`,cevap:String(c)});
   es.push({sol:`${a} TL + ${b} TL`,sag:`${t} TL`})}
  return {baslik:'Paralarımızı tanıyalım',kazanim:'Paralarımızı tanır, basit para toplamları yapar.',isaretle:is,yaz:yz,eslestir:uniqBy(es,x=>x.sag)}}},
{ad:'Ritmik sayma',ders:'Matematik',k:['ritmik','ikişer','beşer','onar','üçer','dörder','atlayarak say'],
 uret(d,n){const A=d==='kolay'?[2,10]:d==='orta'?[2,5,10]:[2,3,4,5,10];const ad={2:'ikişer',3:'üçer',4:'dörder',5:'beşer',10:'onar'};const is=[],yz=[],es=[];
  for(let i=0;i<n;i++){const s=A[rnd(A.length)],b=s*rnd(d==='ileri'?8:5),dizi=[0,1,2,3].map(j=>b+s*j);
   is.push({soru:`${ad[s]} say: ${dizi.slice(0,3).join(', ')}, ?`,...sec(dizi[3],[dizi[3]+1,dizi[3]-1,dizi[3]+s,dizi[2]+1],d)});
   yz.push({soru:`${ad[s]} say: ${dizi[0]}, ${dizi[1]}, ____, ${dizi[3]}`,cevap:String(dizi[2])});
   es.push({sol:`${dizi[0]}, ${dizi[1]}, ${dizi[2]}, ?`,sag:String(dizi[3])})}
  return {baslik:'Ritmik sayalım',kazanim:'İleriye doğru ritmik sayar.',isaretle:is,yaz:yz,eslestir:uniqBy(es,x=>x.sag)}}},
{ad:'Onluk ve birlik',ders:'Matematik',k:['onluk','birlik','basamak','deste'],
 uret(d,n){const m=d==='kolay'?20:d==='orta'?50:99;const is=[],yz=[],es=[];
  for(let i=0;i<n;i++){const x=10+rnd(m-9),o=Math.floor(x/10),b=x%10;
   is.push({soru:`${o} onluk ${b} birlik kaç eder?`,...sec(x,[b*10+o,x+10,x-10,x+1].filter(v=>v>0&&v!==x),d)});
   yz.push({soru:`${x} sayısında ____ onluk ____ birlik vardır.`,cevap:`${o} onluk ${b} birlik`});
   es.push({sol:`${o} onluk ${b} birlik`,sag:String(x)})}
  return {baslik:'Onluk ve birlikler',kazanim:'İki basamaklı sayıları onluk ve birliklerine ayırır.',isaretle:is,yaz:yz,eslestir:uniqBy(es,x=>x.sag)}}},
{ad:'Örüntüler',ders:'Matematik',k:['örüntü','desen','tekrar eden','sıradaki şekil'],
 uret(d,n){const K2=[['🔴','🔵'],['⭐','🌙'],['🍎','🍌'],['🟦','🟨'],['🐱','🐶']];const is=[],yz=[],es=[];
  for(let i=0;i<n;i++){const [a,b]=K2[rnd(K2.length)],c=['🟩','🌸','⚽'][rnd(3)];const kal=d==='kolay'?[a,b]:d==='orta'?[a,a,b]:[a,b,c];const dz=[...kal,...kal,...kal].slice(0,kal.length*2+1);const cev=kal[dz.length%kal.length];
   is.push({soru:`${dz.join(' ')} ?`,...sec(cev,[a,b,c],d)});yz.push({soru:`${dz.join(' ')} ____  (Sıradakini çiz.)`,cevap:cev});es.push({sol:dz.join(''),sag:cev})}
  return {baslik:'Örüntüyü tamamlayalım',kazanim:'Tekrarlayan örüntüde sıradaki öğeyi bulur.',isaretle:is,yaz:yz,eslestir:[]}}},
{ad:'Çarpma',ders:'Matematik',k:['çarp','çarpım tablosu','kere'],
 uret(d,n){const T=d==='kolay'?[1,2,5,10]:d==='orta'?[2,3,4,5]:[3,4,6,7,8,9];const is=[],yz=[],es=[];
  for(let i=0;i<n;i++){const a=T[rnd(T.length)],b=1+rnd(d==='kolay'?5:9),c=a*b;
   is.push({soru:d==='kolay'?`${(MEYVE[rnd(4)].repeat(a)+'  ').repeat(b).trim()}  ${b} kere ${a} = ?`:`${a} × ${b} = ?`,...sec(c,[c+a,c-a,c+1,c-1,a+b].filter(x=>x>0),d)});
   yz.push({soru:`${a} × ${b} = ____`,cevap:String(c)});es.push({sol:`${a} × ${b}`,sag:String(c)})}
  return {baslik:'Çarpma yapalım',kazanim:'Çarpma işleminin tekrarlı toplama olduğunu fark eder ve işlem yapar.',isaretle:is,yaz:yz,eslestir:uniqBy(es,x=>x.sag)}}},
{ad:'Tek ve çift sayılar',ders:'Matematik',k:['tek sayı','çift sayı','tek ve çift','tek çift'],
 uret(d,n){const m=d==='kolay'?10:d==='orta'?20:100;const l=karis([...Array(m).keys()].map(x=>x+1)).slice(0,n);
  return {baslik:'Tek mi, çift mi?',kazanim:'Sayıların tek ya da çift olduğunu belirler.',
   isaretle:l.map(x=>({soru:`${x} sayısı tek mi, çift mi?`,secenekler:['tek','çift'],dogru:x%2?0:1})),
   yaz:l.map(x=>({soru:`${x} bir ____ sayıdır.`,cevap:x%2?'tek':'çift'})),eslestir:[]}}},
{ad:'Sayıların okunuşu',ders:'Matematik',k:['okunuş','yazıyla','sayıları yaz','sayı adları'],
 uret(d,n){const m=d==='kolay'?10:d==='orta'?20:100;const l=karis([...Array(m).keys()].map(x=>x+1)).slice(0,Math.max(n,5));
  return {baslik:'Sayıları okuyalım, yazalım',kazanim:'Sayıları okur ve yazıyla yazar.',
   isaretle:l.slice(0,n).map(x=>({soru:`${x} sayısı nasıl okunur?`,...sec(yazi(x),[yazi(Math.max(1,x-1)),yazi(Math.min(m,x+1)),yazi(Math.min(100,x+10))],d)})),
   yaz:l.slice(0,n).map(x=>({soru:`${x}  → ____`,cevap:yazi(x)})),
   eslestir:l.slice(0,5).map(x=>({sol:String(x),sag:yazi(x)}))}}},
{ad:'Problem çözme',ders:'Matematik',k:['problem','sözel','hikayeli','işlem problemi'],
 uret(d,n){const m=d==='kolay'?5:d==='orta'?10:20;const AD=["Ali'nin","Elif'in","Can'ın","Ece'nin","Ada'nın","Efe'nin"],NS=[['🍎','elma','elması'],['🎈','balon','balonu'],['✏️','kalem','kalemi'],['📚','kitap','kitabı'],['🍪','kurabiye','kurabiyesi']];const is=[],yz=[];
  for(let i=0;i<n;i++){const k=AD[rnd(6)],[e,ns,ip]=NS[rnd(5)],a=2+rnd(m-1),b=1+rnd(Math.max(1,a-1)),top=i%2===0;const c=top?a+b:a-b;
   const s=top?`${k} ${a} ${ip} vardı. ${b} ${ns} daha aldı. Şimdi kaç ${ip} var? ${e}`:`${k} ${a} ${ip} vardı. ${b} tanesini arkadaşına verdi. Kaç ${ip} kaldı? ${e}`;
   is.push({soru:s,...sec(c,[c+1,c-1,a,b].filter(x=>x>=0&&x!==c),d)});yz.push({soru:s.replace(/ (\S+)$/,' ____ $1'),cevap:String(c)})}
  return {baslik:'Problem çözelim',kazanim:'Toplama ve çıkarma gerektiren basit problemleri çözer.',isaretle:is,yaz:yz,eslestir:[]}}},
banka({ad:'Uzun-kısa, ağır-hafif',ders:'Matematik',k:['uzun','kısa','ağır','hafif','kalın','ince','ölçme','yüksek','alçak'],baslik:'Karşılaştıralım',kazanim:'Nesneleri uzunluk, ağırlık ve kalınlık yönünden karşılaştırır.',
 sorular:[['Hangisi daha ağır? 🐘 fil mi, 🐭 fare mi?','🐘 fil','🐭 fare'],['Hangisi daha hafif? 🪶 tüy mü, 🧱 tuğla mı?','🪶 tüy','🧱 tuğla'],['Hangisi daha uzun? 🦒 zürafa mı, 🐇 tavşan mı?','🦒 zürafa','🐇 tavşan'],['Hangisi daha kısa? ✏️ kalem mi, 🚪 kapı mı?','✏️ kalem','🚪 kapı'],['Hangisi daha yüksek? 🏢 bina mı, 🏠 ev mi?','🏢 bina','🏠 ev'],['Hangisi daha ağır? 🚗 araba mı, 🚲 bisiklet mi?','🚗 araba','🚲 bisiklet'],['Hangisi daha hafif? 🎈 balon mu, 🎳 bowling topu mu?','🎈 balon','🎳 bowling topu'],['Hangisi daha uzun? 🚂 tren mi, 🚗 araba mı?','🚂 tren','🚗 araba'],['Hangisi daha kalın? 🌳 ağaç gövdesi mi, 🌿 dal mı?','🌳 ağaç gövdesi','🌿 dal']],
 esl:[['🐘 fil','ağır'],['🪶 tüy','hafif'],['🦒 zürafa','uzun'],['🐜 karınca','küçük'],['🏢 bina','yüksek']]}),
// ================= TÜRKÇE =================
esle({ad:'Resim-kelime eşleme',ders:'Türkçe',k:['resim kelime','nesne adı','kelime eşle','resmin adı','kelime oku'],baslik:'Resmin adını bulalım',kazanim:'Nesne resimleriyle kelimeleri eşleştirir.',s:'{e} Bu nedir?',y:'{e}  ____',
 items:[['🍎','','elma'],['🐱','','kedi'],['🚗','','araba'],['⚽','','top'],['🌸','','çiçek'],['📚','','kitap'],['✏️','','kalem'],['🐟','','balık'],['🎈','','balon'],['🏠','','ev'],['☀️','','güneş'],['🌙','','ay'],['🍌','','muz'],['🐶','','köpek'],['🦆','','ördek'],['🥛','','süt']]}),
{ad:'Hece birleştirme',ders:'Türkçe',k:['hece birleştir','heceleri birleştir','heceden kelime','hece oku'],
 uret(d,n){const W=d==='kolay'?[['🍎','el','ma'],['🐱','ke','di'],['🎈','ba','lon'],['🐟','ba','lık'],['✏️','ka','lem'],['📚','ki','tap'],['🌸','çi','çek'],['🍇','ü','züm']]:d==='orta'?[['🚗','a','ra','ba'],['🍊','por','ta','kal'],['🦋','ke','le','bek'],['🐞','u','ğur','bö','ce'],['🧸','o','yun','cak'],['🍓','çi','lek'],['🏠','e','vi','miz'],['🌈','gök','ku','şa','ğı']]:[['🐢','kap','lum','ba','ğa'],['🌈','gök','ku','şa','ğı'],['🦋','ke','le','bek'],['🧸','o','yun','cak'],['🍊','por','ta','kal'],['🚲','bi','sik','let'],['🎒','çan','ta'],['🍉','kar','puz']];
  const l=karis(W).slice(0,Math.max(n,4));const kel=x=>x.slice(1).join('');
  return {baslik:'Heceleri birleştirelim',kazanim:'Heceleri birleştirerek kelime okur.',
   isaretle:l.slice(0,n).map(x=>({soru:`${x[0]}  ${x.slice(1).join(' + ')} = ?`,...sec(kel(x),W.map(kel),d)})),
   yaz:l.slice(0,n).map(x=>({soru:`${x.slice(1).join(' + ')} = ____  ${x[0]}`,cevap:kel(x)})),
   eslestir:l.slice(0,5).map(x=>({sol:x.slice(1).join(' · '),sag:`${x[0]} ${kel(x)}`}))}}},
{ad:'Büyük harf – küçük harf',ders:'Türkçe',k:['büyük harf','küçük harf','harfler','alfabe','harf eşle'],
 uret(d,n){const H=[...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'];const lo=h=>h==='I'?'ı':h==='İ'?'i':h.toLocaleLowerCase('tr-TR');const l=karis(d==='kolay'?[...'ELAKİNOMUT']:H).slice(0,Math.max(n,5));
  return {baslik:'Büyük ve küçük harfler',kazanim:'Büyük ve küçük harfleri eşleştirir.',
   isaretle:l.slice(0,n).map(h=>({soru:`${h} harfinin küçüğü hangisi?`,...sec(lo(h),H.map(lo),d)})),
   yaz:l.slice(0,n).map(h=>({soru:`${h}  →  ____`,cevap:lo(h)})),
   eslestir:l.slice(0,5).map(h=>({sol:h,sag:lo(h)}))}}},
esle({ad:'Zıt anlamlı kelimeler',ders:'Türkçe',k:['zıt','karşıt','zıt anlam'],baslik:'Zıt anlamlıları bulalım',kazanim:'Kelimelerin zıt anlamlılarını bulur.',s:'{p} kelimesinin zıt anlamlısı hangisi?',y:'{p} ↔ ____',
 items:[['','büyük','küçük'],['','sıcak','soğuk'],['','uzun','kısa'],['','açık','kapalı'],['','dolu','boş'],['','gece','gündüz'],['','hızlı','yavaş'],['','ağır','hafif'],['','eski','yeni'],['','temiz','kirli'],['','yukarı','aşağı'],['','ıslak','kuru'],['','şişman','zayıf'],['','genç','yaşlı']]}),
esle({ad:'Eş anlamlı kelimeler',ders:'Türkçe',k:['eş anlam','anlamdaş','aynı anlam'],baslik:'Eş anlamlıları bulalım',kazanim:'Kelimelerin eş anlamlılarını bulur.',s:'{p} kelimesinin eş anlamlısı hangisi?',y:'{p} = ____',
 items:[['','okul','mektep'],['','öğrenci','talebe'],['','cevap','yanıt'],['','siyah','kara'],['','kırmızı','al'],['','beyaz','ak'],['','hediye','armağan'],['','doktor','hekim'],['','yıl','sene'],['','ad','isim'],['','soru','sual'],['','misafir','konuk']],
 orta:[['','yaşlı','ihtiyar'],['','güzel','hoş'],['','hızlı','çabuk'],['','zengin','varlıklı'],['','istek','dilek'],['','neden','sebep'],['','sınav','imtihan'],['','şehir','kent'],['','akıllı','zeki'],['','kalp','yürek'],['','anı','hatıra'],['','millet','ulus'],['','fakir','yoksul'],['','zaman','vakit']],
 ileri:[['','vatan','yurt'],['','özgürlük','hürriyet'],['','sözcük','kelime'],['','ilgi','alaka'],['','duygu','his'],['','düşünce','fikir'],['','örnek','misal'],['','olay','hadise'],['','neşe','sevinç'],['','kıymet','değer'],['','güç','kuvvet'],['','acele','telaş'],['','eser','yapıt'],['','barış','sulh'],['','cömert','eli açık'],['','tasa','kaygı']]}),
esle({ad:'Tekil ve çoğul',ders:'Türkçe',k:['çoğul','tekil','-ler','-lar','çokluk'],baslik:'Bir tane mi, çok mu?',kazanim:'Kelimelere -ler, -lar çoğul eklerini doğru getirir.',s:'{e} {p} → çoğulu hangisi?',y:'{e} {p} → ____',
 items:[['🍎','elma','elmalar'],['🐱','kedi','kediler'],['🚗','araba','arabalar'],['📚','kitap','kitaplar'],['🌸','çiçek','çiçekler'],['🎈','balon','balonlar'],['🐟','balık','balıklar'],['✏️','kalem','kalemler'],['🏠','ev','evler'],['⭐','yıldız','yıldızlar'],['🍓','çilek','çilekler'],['🦆','ördek','ördekler']]}),
banka({ad:'Cümle tamamlama',ders:'Türkçe',k:['cümle tamamla','cümleyi tamamla','boşluk doldur','cümle kur','eksik kelime'],baslik:'Cümleleri tamamlayalım',kazanim:'Cümledeki eksik kelimeyi anlamına uygun olarak tamamlar.',
 sorular:[['Ali okula ____ ile gitti. 🎒','çantası','balığı','yastığı'],['Kedi süt ____. 🐱🥛','içti','okudu','uçtu'],['Kuşlar gökyüzünde ____. 🐦','uçar','yüzer','koşar'],['Ece dişlerini ____ ile fırçaladı. 🪥','diş fırçası','tarak','kaşık'],['Yağmur yağınca ____ açtık. ☔','şemsiye','kitap','pencere'],['Balıklar suda ____. 🐟','yüzer','uçar','yürür'],['Kışın hava ____ olur. ❄️','soğuk','sıcak','tatlı'],['Annem fırında ____ pişirdi. 🍞','ekmek','top','ayakkabı'],['Can kitabını dikkatle ____. 📖','okudu','yedi','uyudu'],['Gece gökyüzünde ____ parlar. ⭐','yıldızlar','balıklar','çiçekler']]}),
{ad:'Okuma metni ve sorular',ders:'Türkçe',k:['okuma','metin','okuduğunu anlama','5n1k','hikaye','hikâye','paragraf','anlama'],
 uret(d,n){const M={kolay:[
  {m:'Ece bahçede top oynadı. Topu kırmızıydı. Ece çok mutluydu.',q:[['Ece nerede oynadı?','bahçede','sınıfta','evde'],['Top ne renkti?','kırmızı','mavi','sarı'],['Ece nasıl hissetti?','mutlu','üzgün','kızgın']]},
  {m:'Can bir kedi gördü. Kedi süt içti. Can kediyi sevdi.',q:[['Can ne gördü?','kedi','köpek','kuş'],['Kedi ne içti?','süt','su','çay'],['Kediyi kim sevdi?','Can','Ece','Ali']]},
  {m:'Ali parka gitti. Parkta salıncağa bindi. Akşam eve döndü.',q:[['Ali nereye gitti?','parka','okula','markete'],['Ali neye bindi?','salıncağa','bisiklete','otobüse'],['Ali ne zaman eve döndü?','akşam','sabah','öğle']]}],
 orta:[
  {m:'Elif sabah erkenden uyandı. Yüzünü yıkadı ve kahvaltısını yaptı. Kahvaltıda peynir, zeytin ve yumurta yedi. Sonra çantasını alıp okula gitti.',q:[['Elif ne zaman uyandı?','sabah erkenden','öğlen','gece'],['Kahvaltıda ne yedi?','peynir, zeytin ve yumurta','pasta ve şeker','çorba ve pilav'],['Elif kahvaltıdan sonra nereye gitti?','okula','parka','pazara'],['Elif uyanınca ilk ne yaptı?','yüzünü yıkadı','top oynadı','televizyon izledi']]},
  {m:'Can ile dedesi pazara gittiler. Pazardan elma, domates ve ekmek aldılar. Eve dönünce annesi çok sevindi. Akşam hep birlikte yemek yediler.',q:[['Can kiminle pazara gitti?','dedesi','öğretmeni','arkadaşı'],['Pazardan ne aldılar?','elma, domates ve ekmek','süt ve bal','kalem ve defter'],['Eve dönünce kim sevindi?','annesi','kardeşi','komşusu'],['Akşam ne yaptılar?','birlikte yemek yediler','sinemaya gittiler','uyudular']]},
  {m:'Sınıfımızda bir akvaryum var. Akvaryumda üç küçük balık yaşıyor. Balıklara her sabah öğretmenimiz yem veriyor. Biz de balıkları izlemeyi çok seviyoruz.',q:[['Akvaryum nerede?','sınıfımızda','bahçede','evde'],['Akvaryumda kaç balık var?','üç','beş','bir'],['Balıklara kim yem veriyor?','öğretmenimiz','müdürümüz','annemiz'],['Balıklara ne zaman yem veriliyor?','her sabah','her akşam','haftada bir']]}],
 ileri:[
  {m:'Cumartesi sabahı Ada ve ailesi pikniğe gitti. Ormanın yanındaki çimenlerin üzerine örtülerini serdiler. Babası mangalı yaktı, annesi salata hazırladı. Ada da küçük kardeşiyle top oynadı. Öğleden sonra hava bulutlandı ve yağmur başladı. Hepsi arabaya koşup evlerine döndüler.',q:[['Ada ve ailesi ne zaman pikniğe gitti?','cumartesi sabahı','pazar akşamı','cuma öğlen'],['Örtülerini nereye serdiler?','çimenlerin üzerine','kumların üzerine','masanın üzerine'],['Salatayı kim hazırladı?','annesi','babası','Ada'],['Neden eve döndüler?','yağmur başladığı için','acıktıkları için','hava karardığı için'],['Ada kiminle top oynadı?','küçük kardeşiyle','babasıyla','arkadaşıyla']]},
  {m:'Efe her gün okuldan sonra köpeği Pamuk ile yürüyüşe çıkar. Pamuk beyaz tüylü, küçük bir köpektir. Bir gün parkta Pamuk kayboldu. Efe çok üzüldü ve parkın bekçisinden yardım istedi. Biraz sonra Pamuk bir ağacın arkasından çıktı. Efe ona sıkıca sarıldı.',q:[['Efe köpeğiyle ne zaman yürüyüşe çıkar?','okuldan sonra','sabah erkenden','gece'],['Pamuk nasıl bir köpektir?','beyaz tüylü ve küçük','siyah ve büyük','kahverengi ve yaşlı'],['Pamuk nerede kayboldu?','parkta','okulda','pazarda'],['Efe kimden yardım istedi?','parkın bekçisinden','öğretmeninden','annesinden'],['Pamuk nereden çıktı?','bir ağacın arkasından','bir arabanın altından','evin içinden']]}]};
  const t=M[d][rnd(M[d].length)],q=t.q.slice(0,Math.max(3,Math.min(n,t.q.length)));
  return {baslik:'Okuyalım, anlayalım',kazanim:'Okuduğu metinle ilgili 5N1K sorularını cevaplar.',
   okuma:{metin:t.m,sorular:q.map(([s,a])=>({soru:s,cevap:a}))},
   isaretle:q.map(([s,a,...y])=>({soru:s,...sec(a,y,d)})),
   yaz:q.map(([s,a])=>({soru:s,cevap:a})),eslestir:[]}}},
// ================= HAYAT BİLGİSİ / GÜNLÜK YAŞAM =================
{ad:'Haftanın günleri',ders:'Hayat Bilgisi',k:[' gün ','günler','haftanın günleri','hafta'],
 uret(d,n){const is=[],yz=[];for(let i=0;i<n;i++){const g=rnd(7),son=GUN[(g+1)%7],once=GUN[(g+6)%7];
   if(i%2===0||d==='kolay'){is.push({soru:`${ilkBuyuk(GUN[g])} gününden sonra hangi gün gelir?`,...sec(son,GUN,d)})}else{is.push({soru:`${ilkBuyuk(GUN[g])} gününden önce hangi gün gelir?`,...sec(once,GUN,d)})}
   yz.push({soru:`${ilkBuyuk(once)}, ____, ${son}`,cevap:GUN[g]})}
  return {baslik:'Haftanın günleri',kazanim:'Haftanın günlerini sırasıyla söyler.',isaretle:is,yaz:yz,eslestir:[{sol:'Haftanın ilk günü',sag:'pazartesi'},{sol:'Haftanın son günü',sag:'pazar'},{sol:'Bir haftada kaç gün var?',sag:'7'},{sol:'Hafta sonu günleri',sag:'cumartesi, pazar'}]}}},
{ad:'Aylar ve mevsimler',ders:'Hayat Bilgisi',k:['aylar','ay adları','yılın ayları','hangi mevsim','ay ve mevsim'],
 uret(d,n){const MV=m=>[11,0,1].includes(m)?'kış':m<5?'ilkbahar':m<8?'yaz':'sonbahar';const l=karis([...Array(12).keys()]).slice(0,Math.max(n,4));
  return {baslik:'Aylar ve mevsimler',kazanim:'Ayları ve ayların hangi mevsimde olduğunu bilir.',
   isaretle:l.slice(0,n).map((m,i)=>i%2===0?{soru:`${ilkBuyuk(AY[m])} ayı hangi mevsimdedir?`,...sec(MV(m),['kış','ilkbahar','yaz','sonbahar'],d)}:{soru:`${ilkBuyuk(AY[m])} ayından sonra hangi ay gelir?`,...sec(AY[(m+1)%12],AY,d)}),
   yaz:l.slice(0,n).map(m=>({soru:`${ilkBuyuk(AY[(m+11)%12])}, ____, ${AY[(m+1)%12]}`,cevap:AY[m]})),
   eslestir:uniqBy(l.map(m=>({sol:ilkBuyuk(AY[m]),sag:MV(m)})),x=>x.sag)}}},
esle({ad:'Hayvanlar ve yavruları',ders:'Hayat Bilgisi',k:['yavru','hayvan yavru','anne hayvan'],baslik:'Hayvanlar ve yavruları',kazanim:'Hayvanları yavrularıyla eşleştirir.',s:'{e} {p} yavrusunun adı nedir?',y:'{e} {p} yavrusu: ____',
 items:[['🐄','inek','buzağı'],['🐎','at','tay'],['🐑','koyun','kuzu'],['🐐','keçi','oğlak'],['🐔','tavuk','civciv'],['🫏','eşek','sıpa'],['🐕','köpek','enik'],['🐸','kurbağa','iribaş']]}),
esle({ad:'Hayvanların yaşadığı yerler',ders:'Hayat Bilgisi',k:['nerede yaşar','yaşam alanı','barınak','hayvan evi','yuva'],baslik:'Hayvanlar nerede yaşar?',kazanim:'Hayvanları yaşadıkları yerlerle eşleştirir.',s:'{e} {p} nerede yaşar?',y:'{e} {p} ____ içinde yaşar.',
 items:[['🐟','balık','su'],['🐝','arı','kovan'],['🐔','tavuk','kümes'],['🐄','inek','ahır'],['🐦','kuş','yuva'],['🐕','köpek','kulübe'],['🐿️','sincap','ağaç kovuğu'],['🐻‍❄️','kutup ayısı','buzullar']]}),
esle({ad:'Hayvan sesleri',ders:'Hayat Bilgisi',k:['hayvan ses','ses çıkar','nasıl ses'],baslik:'Hayvanlar nasıl ses çıkarır?',kazanim:'Hayvanları çıkardıkları seslerle eşleştirir.',s:'{e} {p} nasıl ses çıkarır?',y:'{e} {p} ____.',
 items:[['🐕','köpek','havlar'],['🐱','kedi','miyavlar'],['🐑','koyun','meler'],['🐎','at','kişner'],['🐓','horoz','öter'],['🐝','arı','vızıldar'],['🫏','eşek','anırır'],['🦁','aslan','kükrer']]}),
esle({ad:'Evcil ve yabani hayvanlar',ders:'Hayat Bilgisi',k:['evcil','yabani','vahşi'],baslik:'Evcil mi, yabani mi?',kazanim:'Hayvanları evcil ve yabani olarak sınıflandırır.',s:'{e} {p} evcil mi, yabani mi?',y:'{e} {p} ____ bir hayvandır.',
 items:[['🐄','inek','evcil'],['🐱','kedi','evcil'],['🐑','koyun','evcil'],['🐔','tavuk','evcil'],['🦁','aslan','yabani'],['🐺','kurt','yabani'],['🐻','ayı','yabani'],['🦊','tilki','yabani'],['🐘','fil','yabani'],['🐎','at','evcil']]}),
esle({ad:'Meslekler',ders:'Hayat Bilgisi',k:['meslek','kim yapar','çalışan'],baslik:'Meslekleri tanıyalım',kazanim:'Meslekleri ve yaptıkları işleri eşleştirir.',s:'{e} {p} Bu işi kim yapar?',y:'{e} {p} Bu işi ____ yapar.',
 items:[['🩺','Hastaları muayene eder.','doktor'],['📚','Okulda ders anlatır.','öğretmen'],['🚒','Yangını söndürür.','itfaiyeci'],['🍞','Ekmek yapar.','fırıncı'],['✉️','Mektupları getirir.','postacı'],['🍳','Yemek pişirir.','aşçı'],['💇','Saç keser.','berber'],['🚜','Tarlayı eker.','çiftçi'],['✈️','Uçak kullanır.','pilot'],['👮','Trafiği düzenler, bizi korur.','polis']]}),
esle({ad:'Taşıtlar',ders:'Hayat Bilgisi',k:['taşıt','ulaşım','araç','kara deniz hava'],baslik:'Taşıtlar nerede gider?',kazanim:'Taşıtları kara, deniz ve hava taşıtları olarak sınıflandırır.',s:'{e} {p} nerede gider?',y:'{e} {p} bir ____ taşıtıdır.',
 items:[['🚗','araba','kara'],['🚌','otobüs','kara'],['🚂','tren','kara'],['🚲','bisiklet','kara'],['🚢','gemi','deniz'],['⛴️','vapur','deniz'],['🛶','kano','deniz'],['✈️','uçak','hava'],['🚁','helikopter','hava']]}),
banka({ad:'Trafik kuralları',ders:'Hayat Bilgisi',k:['trafik','ışık','yaya','karşıdan karşıya','emniyet kemeri','kaldırım'],baslik:'Trafikte güvenliğimiz',kazanim:'Temel trafik kurallarını bilir ve uygular.',
 sorular:[['🚦 Kırmızı ışık yanınca ne yaparız?','dururuz','geçeriz','koşarız'],['🚦 Yayalar için yeşil ışık yanınca ne yaparız?','dikkatle geçeriz','dururuz','oyun oynarız'],['Karşıdan karşıya nereden geçeriz?','yaya geçidinden','yolun ortasından','arabaların arasından'],['Arabada ne takarız?','emniyet kemeri','şapka','gözlük'],['Yolda nerede yürürüz?','kaldırımda','yolun ortasında','arabaların yanında'],['Karşıya geçmeden önce ne yaparız?','sağa ve sola bakarız','gözümüzü kapatırız','koşarız'],['Bisiklete binerken ne takarız?','kask','eldiven','atkı'],['🚦 Sarı ışık ne demektir?','hazırlan','geç','koş']],
 esl:[['🔴 kırmızı ışık','dur'],['🟡 sarı ışık','hazırlan'],['🟢 yeşil ışık','geç'],['🦓 yaya geçidi','karşıya geçilen yer'],['🚸 okul geçidi','dikkat, çocuklar']]}),
esle({ad:'Duyu organları',ders:'Hayat Bilgisi',k:['duyu','organ','vücudumuz','beş duyu','göz','kulak','burun'],baslik:'Duyu organlarımız',kazanim:'Duyu organlarını ve görevlerini eşleştirir.',s:'{e} {p} ile ne yaparız?',y:'{e} {p} ile ____.',
 items:[['👁️','göz','görürüz'],['👂','kulak','duyarız'],['👃','burun','koklarız'],['👅','dil','tadarız'],['✋','deri','dokunuruz']]}),
esle({ad:'Temizlik ve öz bakım',ders:'Hayat Bilgisi',k:['temizlik','öz bakım','hijyen','kişisel bakım','el yıka','diş fırçala'],baslik:'Temizlik malzemelerimiz',kazanim:'Kişisel temizlik malzemelerini ve kullanım amaçlarını bilir.',s:'{e} {p} ile ne yaparız?',y:'{e} {p} ile ____.',
 items:[['🪥','diş fırçası','dişlerimizi fırçalarız'],['🧼','sabun','ellerimizi yıkarız'],['🧴','şampuan','saçımızı yıkarız'],['🪮','tarak','saçımızı tararız'],['🧻','havlu','kurulanırız'],['✂️','tırnak makası','tırnaklarımızı keseriz']]}),
esle({ad:'Sağlıklı beslenme',ders:'Hayat Bilgisi',k:['beslenme','sağlıklı','sağlıksız','yiyecek','besin'],baslik:'Sağlıklı mı, değil mi?',kazanim:'Sağlıklı ve sağlıksız besinleri ayırt eder.',s:'{e} {p} sağlıklı bir besin mi?',y:'{e} {p} ____ bir besindir.',
 items:[['🍎','elma','sağlıklı'],['🥕','havuç','sağlıklı'],['🥛','süt','sağlıklı'],['🥚','yumurta','sağlıklı'],['🐟','balık','sağlıklı'],['🍟','cips','sağlıksız'],['🍬','şeker','sağlıksız'],['🥤','gazlı içecek','sağlıksız'],['🍭','lolipop','sağlıksız']]}),
esle({ad:'Meyveler ve sebzeler',ders:'Hayat Bilgisi',k:['meyve','sebze'],baslik:'Meyve mi, sebze mi?',kazanim:'Meyve ve sebzeleri ayırt eder.',s:'{e} {p} meyve mi, sebze mi?',y:'{e} {p} bir ____.',
 items:[['🍎','elma','meyve'],['🍌','muz','meyve'],['🍓','çilek','meyve'],['🍇','üzüm','meyve'],['🍐','armut','meyve'],['🥕','havuç','sebze'],['🥒','salatalık','sebze'],['🍆','patlıcan','sebze'],['🥦','brokoli','sebze'],['🫑','biber','sebze']]}),
esle({ad:'Hava durumu ve giysiler',ders:'Hayat Bilgisi',k:['hava durumu','giysi','kıyafet','ne giyelim','giyecek'],baslik:'Havaya uygun giyinelim',kazanim:'Hava durumuna uygun giysi seçer.',s:'{e} {p} hava. Ne kullanırız?',y:'{e} {p} havada ____ kullanırız.',
 items:[['☀️','Güneşli ve sıcak','şapka'],['🌧️','Yağmurlu','şemsiye'],['❄️','Karlı ve soğuk','mont ve eldiven'],['🌬️','Rüzgârlı','rüzgârlık'],['🏖️','Denizde sıcak','mayo']]}),
banka({ad:'Okul ve sınıf kuralları',ders:'Hayat Bilgisi',k:['sınıf kural','okul kural','kurallar','sınıf düzeni'],baslik:'Sınıf kurallarımız',kazanim:'Okul ve sınıf kurallarına uyar.',
 sorular:[['Konuşmak istediğimizde ne yaparız?','parmak kaldırırız','bağırırız','sırayı iteriz'],['Sırada beklerken ne yaparız?','sıramızı bekleriz','öne geçeriz','arkadaşımızı iteriz'],['Çöplerimizi nereye atarız?','çöp kutusuna','yere','sıranın içine'],['Arkadaşımızın kalemini almak istersek ne deriz?','izin isteriz','sessizce alırız','saklarız'],['Ders bitince eşyalarımızı ne yaparız?','toplarız','yere atarız','unuturuz'],['Öğretmenimiz konuşurken ne yaparız?','dinleriz','konuşuruz','şarkı söyleriz'],['Koridorda nasıl yürürüz?','sakin yürürüz','koşarız','itişiriz']]}),
banka({ad:'Güvenli davranışlar',ders:'Hayat Bilgisi',k:['güvenlik','tehlike','ev kazası','güvenli','kaza','yabancı'],baslik:'Güvenliğimiz için',kazanim:'Evde ve dışarıda güvenli davranışlar sergiler.',
 sorular:[['🔌 Prizlere ne yapmamalıyız?','dokunmamalıyız','parmak sokmalıyız','oyuncak sokmalıyız'],['💊 İlaçları kim verir?','büyüklerimiz','arkadaşlarımız','kendimiz alırız'],['🔥 Ocak yanarken ne yaparız?','uzak dururuz','dokunuruz','oyun oynarız'],['Tanımadığımız biri bizi çağırırsa ne yaparız?','gitmeyiz, büyüklerimize söyleriz','peşinden gideriz','hediyesini alırız'],['✂️ Makası nasıl taşırız?','ucu aşağıda, yavaşça','koşarak','havaya atarak'],['Acil durumda hangi numarayı ararız?','112','100','123'],['Pencere açıkken ne yapmamalıyız?','sarkmamalıyız','kapatmalıyız','bakmalıyız']]}),
esle({ad:'Akrabalarımız',ders:'Hayat Bilgisi',k:['akraba','aile','aile bireyleri','dayı','amca','teyze','hala'],baslik:'Akrabalarımızı tanıyalım',kazanim:'Akrabalık ilişkilerini doğru adlandırır.',s:'{p} kimdir?',y:'{p}: ____',
 items:[['','Annemin annesi','anneanne'],['','Babamın annesi','babaanne'],['','Annemin erkek kardeşi','dayı'],['','Babamın erkek kardeşi','amca'],['','Annemin kız kardeşi','teyze'],['','Babamın kız kardeşi','hala'],['','Annemin ya da babamın babası','dede']]}),
esle({ad:'Günün bölümleri',ders:'Hayat Bilgisi',k:['günün bölüm','sabah','akşam','öğle','gece','zaman kavram','günlük rutin'],baslik:'Günün bölümleri',kazanim:'Günlük etkinlikleri günün bölümleriyle eşleştirir.',s:'{e} {p} Bu ne zaman olur?',y:'{e} {p} Bu ____ olur.',
 items:[['🌅','Güneş doğar, kahvaltı yaparız.','sabah'],['🍽️','Öğle yemeği yeriz.','öğle'],['🌇','Güneş batar, eve döneriz.','akşam'],['🌙','Ay ve yıldızlar çıkar, uyuruz.','gece'],['🏫','Okula gideriz.','sabah'],['🛏️','Pijamamızı giyer, yatarız.','gece']]}),
esle({ad:'Bitkinin bölümleri',ders:'Hayat Bilgisi',k:['bitki','kök','gövde','yaprak','bitkinin bölüm'],baslik:'Bitkinin bölümleri',kazanim:'Bitkinin bölümlerini ve görevlerini bilir.',s:'{e} {p} Bu bölüm hangisi?',y:'{e} {p} Bu bölüm ____.',
 items:[['🌱','Topraktan su ve besin alır.','kök'],['🪵','Bitkiyi dik tutar.','gövde'],['🍃','Güneş ışığıyla besin üretir.','yaprak'],['🌸','Tohum ve meyveyi oluşturur.','çiçek'],['🍎','İçinde tohum taşır.','meyve']]}),
esle({ad:'Millî bayramlarımız',ders:'Hayat Bilgisi',k:['bayram','millî','milli','23 nisan','29 ekim','19 mayıs','30 ağustos','belirli gün'],baslik:'Millî bayramlarımız',kazanim:'Millî bayramları ve kutlandıkları tarihleri bilir.',s:'{p} hangi bayramdır?',y:'{p}: ____',
 items:[['🇹🇷','23 Nisan','Ulusal Egemenlik ve Çocuk Bayramı'],['🇹🇷','29 Ekim','Cumhuriyet Bayramı'],['🇹🇷','19 Mayıs','Atatürk\'ü Anma, Gençlik ve Spor Bayramı'],['🇹🇷','30 Ağustos','Zafer Bayramı']]}),
banka({ad:'Yön ve konum',ders:'Hayat Bilgisi',k:['yön ','konum',' sağ ',' sol ',' üst ',' alt ','önünde','arkasında','içinde','dışında','sağ sol','alt üst'],baslik:'Nerede?',kazanim:'Nesnelerin konumunu belirten kavramları kullanır.',
 sorular:[['Kuş ağacın ____ uçuyor. 🐦🌳','üstünde','altında','içinde'],['Kedi masanın ____ uyuyor. 🐱','altında','üstünde','arkasında'],['Balık akvaryumun ____ yüzüyor. 🐟','içinde','dışında','üstünde'],['Kitap çantanın ____ duruyor. 🎒📕','içinde','üstünde','altında'],['Sırada öğretmenin ____ duruyoruz.','arkasında','üstünde','içinde'],['Top kutunun ____ duruyor. 📦⚽','yanında','içinde','altında']]}),
{ad:'Kesirler (bütün, yarım, çeyrek)',ders:'Matematik',k:['kesir','yarım','çeyrek','bütün','eş parça'],
 uret(d,n){const Q=[['Bir elmayı iki eş parçaya böldük. Her parça ____ elmadır. 🍎','yarım','çeyrek','bütün'],['Bir pastayı dört eş parçaya böldük. Her parça ____ pastadır. 🎂','çeyrek','yarım','bütün'],['İki yarım ekmek bir araya gelince ____ ekmek olur. 🍞','bütün','çeyrek','yarım'],['Dört çeyrek bir araya gelince ____ olur.','bütün','yarım','çeyrek'],['Bir portakalı hiç bölmezsek ____ portakaldır. 🍊','bütün','yarım','çeyrek'],['Bir pizzayı dört eş parçaya böldük. Her parça ____ pizzadır. 🍕','çeyrek','yarım','bütün']];
  const l=karis(Q).slice(0,n);return {baslik:'Bütün, yarım ve çeyrek',kazanim:'Bütün, yarım ve çeyrek kavramlarını kullanır.',
   isaretle:l.map(([s,a,...y])=>({soru:s,...sec(a,y,d)})),yaz:l.map(([s,a])=>({soru:s,cevap:a})),eslestir:[{sol:'iki eş parçadan biri',sag:'yarım'},{sol:'dört eş parçadan biri',sag:'çeyrek'},{sol:'hiç bölünmemiş',sag:'bütün'}]}}}
];
const tr=s=>String(s).toLocaleLowerCase('tr-TR');
window.KA_KONULAR={liste:K,puan(t,konu){const q=' '+tr(konu).replace(/[^\p{L}\p{N}\s-]/gu,' ').replace(/\s+/g,' ')+' ';let p=0;for(const k of t.k)if(q.includes(tr(k)))p=Math.max(p,k.length+5);if(q.includes(tr(t.ad)))p=Math.max(p,t.ad.length+10);return p}};
})();

