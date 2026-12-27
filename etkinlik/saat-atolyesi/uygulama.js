/* Saat Atölyesi – uygulama ve oyunlar (3B görünümler: motor3d.js) */
if(!window.S3)document.querySelector('main').insertAdjacentHTML('afterbegin','<p class="no3d">Bu cihazda 3 boyutlu görüntü açılamadı. Chrome, Edge ya da Firefox tarayıcısının güncel sürümüyle yeniden dene.</p>');
else{
const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const RAIN=['#ff6b6b','#ff9f43','#ffd43b','#a9e34b','#51cf66','#38d9a9','#3bc9db','#4dabf7','#748ffc','#9775fa','#da77f2','#f783ac'];
const BOLD=['#ff7a2f','#00a9d6','#8257f5','#ff3d8b','#1fb86a','#f0b400','#e8452c','#2f6bff'];
const HW=['on iki','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz','on','on bir','on iki'];
const ACC={bir:'biri',iki:'ikiyi','üç':'üçü','dört':'dördü','beş':'beşi','altı':'altıyı',yedi:'yediyi',sekiz:'sekizi',dokuz:'dokuzu',on:'onu'};
const DAT={bir:'bire',iki:'ikiye','üç':'üçe','dört':'dörde','beş':'beşe','altı':'altıya',yedi:'yediye',sekiz:'sekize',dokuz:'dokuza',on:'ona'};
const ONES=['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'];
const inf=(w,t)=>{const p=w.split(' ');p[p.length-1]=t[p[p.length-1]];return p.join(' ')};
const numW=n=>n<10?ONES[n]:(['','on','yirmi','otuz','kırk','elli'][Math.floor(n/10)]+' '+ONES[n%10]).trim();
const h12=h=>{const x=h%12;return x===0?12:x};
function sayTime(h,m){
 const hw=HW[h12(h)];
 if(m===0)return `Saat ${hw}`;
 if(m===30)return `Saat ${hw} buçuk`;
 if(m<30)return `Saat ${inf(hw,ACC)} ${m===15?'çeyrek':numW(m)} geçiyor`;
 const r=60-m;return `Saat ${inf(HW[h12(h+1)],DAT)} ${r===15?'çeyrek':numW(r)} kala`;
}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function partOfDay(h){if(h>=5&&h<12)return 'sabah';if(h>=12&&h<14)return 'öğle';if(h>=14&&h<18)return 'öğleden sonra';if(h>=18&&h<22)return 'akşam';return 'gece'}
const ROM=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
function toRoman(n){let s='',parts=[];for(const[v,r]of ROM)while(n>=v){s+=r;parts.push([r,v]);n-=v}return{s,parts}}
function fromRoman(t){t=t.toUpperCase().trim();if(!/^[IVXLCDM]+$/.test(t))return null;const V={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};let n=0;for(let i=0;i<t.length;i++){const a=V[t[i]],b=V[t[i+1]]||0;n+=a<b?-a:a}return n>0&&n<4000&&toRoman(n).s===t?n:null}

/* ses, konuşma, kayıt */
let actx;
function tone(seq){if(AUD.muted)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();let t=actx.currentTime;for(const[f,d]of seq){const o=actx.createOscillator(),g=actx.createGain();o.type='triangle';o.frequency.value=f;o.connect(g);g.connect(actx.destination);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.start(t);o.stop(t+d);t+=d*.8}}catch(e){}}
const beep=ok=>tone(ok?[[660,.12],[880,.12],[1175,.2]]:[[300,.18],[220,.25]]);
const popSnd=()=>tone([[1200,.06],[500,.08]]);

const store={get(k,d){try{return JSON.parse(localStorage.getItem('saat-'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('saat-'+k,JSON.stringify(v))}catch(e){}}};
/* ---------- seslendirme ---------- */
const CLIPS={saat:'Saat',ceyrek:'çeyrek',bucuk:'buçuk',geciyor:'geçiyor',kala:'kala',
 pd_sabah:'Sabah',pd_ogle:'Öğle',pd_os:'Öğleden sonra',pd_aksam:'Akşam',pd_gece:'Gece',
 p_harika:'Harika!',p_super:'Süper!',p_aferin:'Aferin sana!',p_bravo:'Bravo!',p_muhtesem:'Muhteşem!',p_tiktak:'Tiktak çok mutlu!',
 f_olmadi:'Olmadı, ama sorun değil. Doğrusunu birlikte görelim.',f_tekrar:'Bu değil, bir daha dene!',
 e_3:'Mükemmel! Bir üst seviyeyi deneyebilirsin.',e_2:'Çok iyi gidiyorsun!',e_1:'Güzel! Biraz daha pratikle olacak.',e_0:'Hiç sorun değil, birlikte tekrar deneyelim.',
 q_3:'Şimşek gibisin!',q_2:'Çok hızlısın!',q_1:'Güzel deneme, bir daha!',q_seri:'Üst üste beş doğru, harikasın!',
 mem_3:'Süper hafıza!',mem_2:'Çok güzel eşleştirdin!',mem_1:'Hepsini buldun, aferin!',
 t_basla:'Hadi koş tavşancık! Ekrandaki dijital saate bak ve aynı saati gösteren kapıdan geç.',
 t_dogru:'Yaşasın, doğru kapı!',t_yanlis:'Ah, yanlış kapı! Dikkatli bak.',
 t_b3:'Şampiyon tavşancık! Muhteşem koştun!',t_b2:'Harika koştun!',t_b1:'Güzel koştun, hadi bir daha!',t_b0:'Tavşancık yoruldu. Hadi bir daha koşalım!',
 la1:'Merhaba! Ben Tiktak. Bugün birlikte analog saati öğreneceğiz. Saatin üzerinde birden on ikiye kadar sayılar var.',
 la2:'Saatin iki kolu var. Kısa ve kalın olana akrep diyoruz. Akrep bize saati gösterir.',
 la3:'Uzun ve ince olana yelkovan diyoruz. Yelkovan bize dakikayı gösterir. Bak, yelkovan bir tam tur atıyor.',
 la4:'Yelkovan on ikinin üstündeyse tam saattir. Akrep üçte, yelkovan on ikide. Saat üç.',
 la5:'Yelkovan altıya gelince saat buçuk olur. Akrep üç ile dördün arasında. Saat üç buçuk.',
 la6:'Yelkovan üçe gelirse çeyrek geçiyor deriz: saat üçü çeyrek geçiyor. Dokuza gelirse çeyrek kala deriz: saat dörde çeyrek kala.',
 la7:'Yelkovan her sayıya geldiğinde beş dakika ilerler. Beş, on, on beş, yirmi diye sayarak dakikayı buluruz. Hadi şimdi sen dene!',
 ld1:'Dijital saatte akrep ve yelkovan yoktur. Saat, sayılarla yazılır.',
 ld2:'İki noktanın solundaki sayı saati, sağındaki sayı dakikayı gösterir. Burada saat üç, dakika on beş.',
 ld3:'Bir günde yirmi dört saat vardır. Öğleden sonra saatlere on iki ekleriz. Öğleden sonra saat üç, on beş sıfır sıfır diye yazılır.',
 ld4:'Gece yarısı saat sıfır sıfır sıfır sıfır olur. Öğle vakti ise on iki sıfır sıfır olur. Şimdi sen de dijital saati ayarla!',
 lr1:'Romen rakamları çok eski zamanlardan kalma bir sayı yazma şeklidir. Sayılar harflerle yazılır. Yedi tane harf var.',
 lr2:'Dik bir çizgi bir demektir. Ve harfi beş, iks harfi on demektir.',
 lr3:'Le harfi elli, ce harfi yüz, de harfi beş yüz, me harfi bin demektir.',
 lr4:'Önce ve harfi, sonra bir çizgi. Büyük rakam solda olduğu için toplarız. Beş artı bir, altı eder.',
 lr5:'Önce bir çizgi, sonra ve harfi. Küçük rakam solda olduğu için çıkarırız. Beşten bir eksik, dört eder.',
 lr6:'Bazı saatlerde sayılar Romen rakamlarıyla yazılır. On iki, iks ve iki çizgiyle yazılır. On artı bir artı bir, on iki eder.'};
for(let i=1;i<=12;i++){CLIPS['h'+i]=HW[i];CLIPS['hi'+i]=inf(HW[i],ACC);CLIPS['he'+i]=inf(HW[i],DAT)}
for(let i=1;i<30;i++)CLIPS['m'+i]=numW(i);
const TXT={};for(const k in CLIPS)if(!TXT[CLIPS[k]])TXT[CLIPS[k]]=k;
function timeKeys(h,m){const hh=h12(h);if(m===0)return['saat','h'+hh];if(m===30)return['saat','h'+hh,'bucuk'];
 if(m<30)return['saat','hi'+hh,m===15?'ceyrek':'m'+m,'geciyor'];const r=60-m;return['saat','he'+h12(h+1),r===15?'ceyrek':'m'+r,'kala']}
const pdKey=h=>({sabah:'pd_sabah','öğle':'pd_ogle','öğleden sonra':'pd_os','akşam':'pd_aksam',gece:'pd_gece'})[partOfDay(h)];
const AUD={have:new Set(),b:{},srcs:[],tok:0,muted:store.get('mute',false)};
if(window.AUDIO_DATA)Object.keys(AUDIO_DATA).forEach(k=>AUD.have.add(k));
else fetch('audio/manifest.json?v=2').then(r=>r.ok?r.json():[]).then(a=>{if(Array.isArray(a))a.forEach(k=>AUD.have.add(String(k)))}).catch(()=>{});
const ctx=()=>{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();return actx};
async function buf(k){if(AUD.b[k])return AUD.b[k];if(window.AUDIO_DATA)return AUD.b[k]=await ctx().decodeAudioData(Uint8Array.from(atob(AUDIO_DATA[k]),c=>c.charCodeAt(0)).buffer);const r=await fetch('audio/'+encodeURIComponent(k)+'.mp3?v=2');if(!r.ok)throw 0;return AUD.b[k]=await ctx().decodeAudioData(await r.arrayBuffer())}
function stopVoice(){AUD.tok++;AUD.srcs.forEach(x=>{try{x.stop()}catch(e){}});AUD.srcs=[];try{speechSynthesis.cancel()}catch(e){}}
function tts(t,done){try{const u=new SpeechSynthesisUtterance(t);u.lang='tr-TR';u.rate=.88;u.pitch=1.1;const vs=speechSynthesis.getVoices().filter(v=>v.lang&&v.lang.toLowerCase().startsWith('tr'));const v=vs.find(v=>/female|kadın|yelda|emel|filiz|seda/i.test(v.name))||vs[0];if(v)u.voice=v;let fin=false;const f=()=>{if(!fin){fin=true;done()}};u.onend=f;u.onerror=f;setTimeout(f,Math.max(3000,t.length*110));speechSynthesis.speak(u)}catch(e){done()}}
function playSeq(keys,fb){stopVoice();const tok=AUD.tok;return new Promise(async res=>{if(AUD.muted)return res(false);
 if(keys.length&&keys.every(k=>AUD.have.has(k))){try{const bs=await Promise.all(keys.map(buf));if(tok!==AUD.tok)return res(false);const c=ctx();let t=c.currentTime+.05;
  for(const b of bs){const x=c.createBufferSource();x.buffer=b;x.connect(c.destination);x.start(t);AUD.srcs.push(x);t+=b.duration+.03}
  return setTimeout(()=>res(tok===AUD.tok),(t-c.currentTime)*1000)}catch(e){}}
 if(!fb)return res(false);tts(fb,()=>res(tok===AUD.tok))})}
const speak=t=>playSeq(TXT[t]?[TXT[t]]:[],t);
const voice=speak;
const speakTime=(h,m,fb)=>playSeq(timeKeys(h,m),fb||sayTime(h,m));
const PKEY={'Harika!':'p_harika','Süper!':'p_super','Aferin sana!':'p_aferin','Bravo!':'p_bravo','Muhteşem!':'p_muhtesem','Tiktak çok mutlu!':'p_tiktak'};
function voicePraise(ok,msg){if(!ok)return speak(CLIPS.f_olmadi);const p=Object.keys(PKEY).find(x=>msg.startsWith(x))||'Harika!';speak(p)}
function muteUI(){const b=$('#mute');b.setAttribute('aria-pressed',AUD.muted);b.innerHTML=`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/>${AUD.muted?'<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>':'<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'}</svg>${AUD.muted?'Ses kapalı':'Ses açık'}`}
muteUI();$('#mute').onclick=()=>{AUD.muted=!AUD.muted;store.set('mute',AUD.muted);if(AUD.muted)stopVoice();muteUI()};

/* konfeti */
const cv=$('#confetti'),cx=cv.getContext('2d');let parts=[],cRun=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function confetti(n=90){if(reduce)return;cv.width=innerWidth;cv.height=innerHeight;for(let i=0;i<n;i++)parts.push({x:innerWidth/2+(Math.random()-.5)*200,y:innerHeight*.45,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,r:Math.random()*6+4,c:pick(RAIN.concat(BOLD)),a:Math.random()*6,life:90+Math.random()*40});if(!cRun){cRun=true;requestAnimationFrame(cStep)}}
function cStep(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.life-->0);for(const p of parts){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.a+=.2;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);cx.restore()}if(parts.length)requestAnimationFrame(cStep);else{cRun=false;cx.clearRect(0,0,cv.width,cv.height)}}

/* yıldızlar */
let stars=+store.get('stars',0);$('#starN').textContent=stars;
function addStar(n=1){hatUnlock(stars,stars+n);stars+=n;store.set('stars',stars);$('#starN').textContent=stars;const s=$('#stars');s.classList.remove('bump');void s.offsetWidth;s.classList.add('bump')}

/* ---------- 3B yardımcılar ---------- */
const {mesh,ball,mat,cyl,cap:pill,rbox,grp,burst,ease,GOLD,VC}=S3;
const tickSnd=()=>tone([[1500,.02]]);
const BM={I:BOLD[0],V:BOLD[1],X:BOLD[2],L:BOLD[3],C:BOLD[4],D:BOLD[5],M:BOLD[6]};
const letterCols=s=>[...s].map(c=>BM[c]);
function setMood(host,mood){if(!host)return null;let k=host._tk;
 if(!k){const v=S3.view(host,{always:true,shadow:2});k=host._tk=S3.tiktak(v);k.v=v;v.add(k.g);v.layout=()=>v.fit(3.1,3.7,[0,.22,0])}
 k.set(mood);return k}

/* üst başlıktaki canlı sahne */
{const host=$('#hSc'),v=S3.view(host,{always:true,shadow:3});const k=S3.tiktak(v,{wave:true});v.add(k.g);
 const fl=[...'3','7','10','12','V','X','1','5'].map((s,i)=>{const m=mesh(S3.textGeo(s,s==='V'||s==='X'?{r:.13}:{r:.14}),mat(['#ffd43b','#ff6bb0','#7dffb2','#ff9f43','#c9a6ff','#6fe3ff','#ffd43b','#ff8a8a'][i],{roughness:.2}));v.add(m);return m});
 const st=[S3.star(.2),S3.star(.14),S3.star(.17)];v.add(...st);const cl=[S3.cloud(0,0,-3,.8),S3.cloud(0,0,-4,1),S3.cloud(0,0,-3,.6)];v.add(...cl);
 let P=[],W=8,H=3;
 v.layout=a=>{const px=host.clientHeight,nar=host.clientWidth<1000,u=nar?3.3/125:3.2/Math.min(px,215);H=px*u;W=H*a;v.fit(W,H,[0,0,0],[0,0,1]);
  const y=nar?-H/2+1.42:-H/2+1.5;const mid=!nar&&host.clientWidth<1300;let kx=-W*.005;if(mid){const a1=$('header h1').getBoundingClientRect().right,a2=$('#dolap').getBoundingClientRect().left;kx=((a1+a2)/2/host.clientWidth-.5)*W}k.g.position.set(nar?0:kx,y,0);fl[4].visible=fl[7].visible=st[1].visible=cl[0].visible=!mid;
  P=nar?[[-1.9,.3],[1.8,.5],[-3.2,-.4],[3.1,-.3],[-2.6,1],[2.6,1.1],[-1.4,1.3],[4.1,.6]]:[[2.1,-.55],[3.3,-.95],[4.6,-.5],[6,-.95],[-1.7,.5],[7.3,-.5],[8.5,-1],[-1.8,-.75]];P=P.map(p=>[p[0]+k.g.position.x,p[1]+(nar?y:0)]);
  st.forEach((s,i)=>s.position.set(k.g.position.x+[1.35,-1.2,5.35][i],(nar?y:0)+[-1.15,1.1,-.6][i],-.3));cl.forEach((c,i)=>c.position.set(W*[-.14,.26,.5][i],H*[.02,-.12,-.05][i],-3));};
 v.tick((d,t)=>{if(S3.reduce)t=0;fl.forEach((m,i)=>{if(!P[i])return;m.scale.setScalar(.62);m.position.set(P[i][0],P[i][1]+Math.sin(t*1.3+i*1.7)*.12,-.2);m.rotation.y=Math.sin(t*.9+i)*.5;m.rotation.z=Math.sin(t*.7+i*2)*.15});st.forEach((s,i)=>s.rotation.y=t*(1+i*.3));return false});
 host.addEventListener('click',()=>k.set('happy'))}

/* ---------- Tiktak'ın dolabı: yıldızlarla açılan şapkalar ---------- */
const HATL=[['','Şapkasız',0],['parti','Parti şapkası',5],['gozluk','Havalı gözlük',15],['tac','Altın taç',30],['sihir','Sihirbaz şapkası',50],['pervane','Pervaneli şapka',80],['uzay','Uzay kaskı',120]];
let hat=store.get('hat','');S3.setHat(HATL.some(h=>h[0]===hat&&h[2]<=stars)?hat:'');
function toast(t){const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),4200)}
function hatUnlock(a,b){const h=HATL.find(h=>h[2]>a&&h[2]<=b);if(h){toast(`Yeni ödül açıldı: ${h[1]}! Tiktak'ın dolabına bak.`);$('#dolap').classList.add('new')}}
function hatUI(){$('#hatL').innerHTML=HATL.map(([id,n,p])=>`<button class="hat" data-h="${id}" aria-pressed="${id===hat}" ${stars<p?'disabled':''}><b>${n}</b><span>${stars<p?`${p-stars} yıldız daha topla`:id===hat?'Tiktak bunu takıyor':'Dokun ve tak'}</span></button>`).join('')}
$('#dolap').onclick=()=>{$('#dolap').classList.remove('new');$('#hatM').hidden=false;hatUI();setMood($('#hatV'),'happy');$('#hatX').focus({preventScroll:true})};
$('#hatL').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;hat=b.dataset.h;store.set('hat',hat);S3.setHat(hat);hatUI();const k=setMood($('#hatV'),'happy');burst(k.v,0,.9,.5,20);beep(true)};
const closeHat=()=>$('#hatM').hidden=true;$('#hatX').onclick=closeHat;$('#hatM').addEventListener('click',e=>{if(e.target.id==='hatM')closeHat()});

function segGroup(el,val,cb){const set=v=>{el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==v))};el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;set(b.dataset.v);cb(b.dataset.v)});set(val)}

/* sekmeler */
const tabs=['analog','dijital','romen','oyun'];
function route(){const t=tabs.includes(location.hash.slice(1))?location.hash.slice(1):'analog';tabs.forEach(x=>{$('#s-'+x).hidden=x!==t});document.body.dataset.tab=t;document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));
 stopVoice();if(t==='oyun')start();else{stopAll();$('#stage').innerHTML='';G.R=null}}
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)location.hash=b.dataset.t});

/* Tiktak bu saatte ne yapıyor? */
const DAYS=['Mışıl mışıl uyuyor','Mışıl mışıl uyuyor','Rüyasında uzaya gidiyor','Mışıl mışıl uyuyor','Hâlâ uyuyor, şşşt','Güneş doğmak üzere','Uyanıyor ve yüzünü yıkıyor','Kahvaltı yapıyor','Okula gidiyor','Derste yeni şeyler öğreniyor','Teneffüste top oynuyor','Resim yapıyor','Öğle yemeği yiyor','Arkadaşlarıyla oynuyor','Kitap okuyor','Okuldan eve dönüyor','Meyve yiyor','Parkta kaydıraktan kayıyor','Ailesiyle akşam yemeği yiyor','Ödevini bitiriyor','Oyuncaklarını topluyor','Dişlerini fırçalıyor ve yatıyor','Uykuya daldı','Mışıl mışıl uyuyor'];

/* analog */
const Av=S3.view($('#aSc'),{shadow:2.6}),Am=S3.meadow(Av,{w:2.5,hour:15,arc:1.9,sunY:3.2}),A=S3.clock(Av,{color:'#ff7a2f',toy:true,min:true,step:5});
Av.add(A.g);Av.layout=()=>Av.fit(2.9,3.1,[0,.06,0]);A.draggable(tickSnd);A.sway(.3);
A.onchange=(h,m)=>{$('#aSay').textContent=sayTime(h,m);$('#aDig').innerHTML=`${h12(h)}:${pad(m)}<small>${pad(h)}:${pad(m)}</small>`;$('#aDo').textContent=DAYS[h];Am.hour(h+m/60)};
const aSet=(h,m,now)=>{A.set(h,m,now);A.onchange(h,m)};aSet(15,15,true);
segGroup($('#aStep'),'5',v=>A.step=+v);
$('#aMin').addEventListener('change',e=>A.min(e.target.checked));
$('#aRom').addEventListener('change',e=>A.roman(e.target.checked));
const rain=store.get('rain',true);$('#aRain').checked=rain;S3.setRainbow(rain);
$('#aRain').addEventListener('change',e=>{S3.setRainbow(e.target.checked);store.set('rain',e.target.checked)});
$('#aSpeak').addEventListener('click',()=>{A.ring();speakTime(A.h,A.m)});
$('#aNow').addEventListener('click',()=>{const d=new Date();aSet(d.getHours(),d.getMinutes())});
$('#aRnd').addEventListener('click',()=>{const st=A.step;A.spin();aSet(Math.floor(Math.random()*24),Math.floor(Math.random()*60/st)*st)});

/* dijital */
const D={h:15,m:0,mode:'24',step:5};
const Dv=S3.view($('#dSc'),{shadow:4,fov:19}),Dm=S3.meadow(Dv,{w:4,hour:15,arc:3.3,sunY:3.3}),DG=S3.digital(Dv,{color:'#00a9d6',scale:1.15}),DC=S3.clock(Dv,{color:'#ff3d8b',toy:true});
Dv.add(DG.g,DC.g);DC.sway(.15);
Dv.layout=a=>{if(a>1.25){DG.g.position.set(-1.55,-.35,0);DC.g.position.set(1.6,0,0);DC.g.scale.setScalar(1);Dv.fit(6.6,3.1,[0,.06,0])}else{DG.g.position.set(0,-.55,.3);DC.g.position.set(0,1.75,-.2);DC.g.scale.setScalar(.95);Dv.fit(3.4,4.7,[0,.85,0])}};
function dRender(now){const{h,m}=D;$('#dH').textContent=D.mode==='24'?pad(h):pad(h12(h));$('#dM').textContent=pad(m);const ap=D.mode==='12'?(h<12?'ÖÖ':'ÖS'):'';$('#dAP').textContent=ap;
 DG.set(D.mode==='24'?h:h12(h),m,'',ap);DC.set(h,m,now);Dm.hour(h+m/60,now);$('#dSay').textContent=cap(partOfDay(h))+': '+sayTime(h,m).toLowerCase();$('#dDo').textContent=DAYS[h]}
$('#dHu').onclick=()=>{D.h=(D.h+1)%24;dRender()};$('#dHd').onclick=()=>{D.h=(D.h+23)%24;dRender()};
$('#dMu').onclick=()=>{D.m+=D.step;if(D.m>=60){D.m-=60;D.h=(D.h+1)%24}dRender()};
$('#dMd').onclick=()=>{D.m-=D.step;if(D.m<0){D.m+=60;D.h=(D.h+23)%24}dRender()};
segGroup($('#dMode'),'24',v=>{D.mode=v;dRender()});
segGroup($('#dStep'),'5',v=>{D.step=+v;D.m=Math.round(D.m/D.step)*D.step%60;dRender()});
$('#dSpeak').onclick=()=>{DC.ring();playSeq([pdKey(D.h),...timeKeys(D.h,D.m)],$('#dSay').textContent)};
$('#dHours').innerHTML=Array.from({length:12},(_,i)=>{const n=i+1,am=n===12?0:n,pm=n===12?12:n+12;return `<div style="--hc:${RAIN[n%12]}"><b>${n}</b><button data-h="${am}">${pad(am)}:00 ${partOfDay(am)}</button><button data-h="${pm}">${pad(pm)}:00 ${partOfDay(pm)}</button></div>`}).join('');
$('#dHours').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;D.h=+b.dataset.h;D.m=0;dRender();$('#dSc').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})});
dRender(true);

/* romen: yedi 3B harf */
const SYM=[['I',1],['V',5],['X',10],['L',50],['C',100],['D',500],['M',1000]];
function romanRow(host,onpick){const v=S3.view(host,{shadow:5.5,fov:16});S3.sky(v,'#8a5cf6','#ffd9f0');const gnd=v.add(S3.hill(0,-7.6,-1,17,7,'#b78cff'),S3.hill(-9,-3.2,-10,9,4.5,'#9d6bf2'),S3.hill(9,-3.2,-11,9,5,'#8f5cea'));
 const cl=[S3.cloud(-5,3,-8,1),S3.cloud(4.5,3.4,-8,1.2)];v.add(...cl);
 const L=SYM.map(([r,n],i)=>{const g=new S3.T.Group(),m=mesh(S3.textGeo(r,{r:.14}),mat(BOLD[i],{roughness:.18}),0,.52,0,1.05),nm=mesh(S3.textGeo(n,{r:.13}),mat('#fff'),0,-.42,.47,n>99?.25:.3);
  g.add(mesh(rbox(1.2,.72,.86,.14),mat(BOLD[i],{roughness:.4}),0,-.42,0),m,nm);g.userData={id:i,m,on:true,b:0};v.add(g);return g});
 const cols=v.add(S3.column(-5.9,-1.1,-1.2,.95),S3.column(5.9,-1.1,-1.2,.95));
 v.layout=a=>{const w=a>1.7;gnd.position.y=w?-7.6:-9.1;L.forEach((g,i)=>{const row=w?0:i<4?0:1,n=w?7:row?3:4,j=w?i:row?i-4:i;g.position.set((j-(n-1)/2)*1.42,w?0:row?-1.05:1.15,w?0:row?.6:-.3)});v.fit(w?10.6:6,w?2.75:4.5,w?[0,.18,0]:[0,.1,0])};
 v.tick((d,t)=>{if(S3.reduce)return false;L.forEach((g,i)=>{const u=g.userData;u.b=Math.max(0,u.b-d);const k=u.on?1:.55;g.userData.m.position.y=.55+Math.sin(t*1.8+i*.8)*.04*k+Math.abs(Math.sin(u.b*7))*u.b*.9;u.m.rotation.y=u.b?u.b*7:Math.sin(t*1.2+i)*.22;const s=g.scale.x+(k-g.scale.x)*Math.min(1,d*8);g.scale.setScalar(s)});cl.forEach(c=>{c.position.x+=d*.15;if(c.position.x>9)c.position.x=-9});return true});
 const poke=i=>{L[i].userData.b=.9;tone([[330+i*70,.1],[500+i*90,.14]])};
 if(onpick)v.onpick(()=>L,i=>{poke(i);onpick(i)});
 return{v,poke,on:list=>L.forEach((g,i)=>{const was=g.userData.on;g.userData.on=list.includes(SYM[i][0]);if(S3.reduce)g.scale.setScalar(g.userData.on?1:.55);if(g.userData.on&&!was)g.userData.b=.9;v.dirty=true})}}
const RR=romanRow($('#rSc'),i=>{$('#rTell').innerHTML=`<b>${SYM[i][0]}</b> harfi <b>${SYM[i][1]}</b> demektir.`});
$('#rBtns').innerHTML=SYM.map(([r,n],i)=>`<button style="--hc:${BOLD[i]}" data-i="${i}"><b>${r}</b> ${n}</button>`).join('');
$('#rBtns').onclick=e=>{const b=e.target.closest('button');if(b){RR.poke(+b.dataset.i);$('#rTell').innerHTML=`<b>${SYM[b.dataset.i][0]}</b> harfi <b>${SYM[b.dataset.i][1]}</b> demektir.`}};
$('#r12').innerHTML=Array.from({length:12},(_,i)=>`<button data-n="${i+1}" style="--hc:${RAIN[(i+1)%12]}"><b>${toRoman(i+1).s}</b>${i+1}</button>`).join('');
$('#r12').onclick=e=>{const b=e.target.closest('button');if(b){RC.set(+b.dataset.n,0);playSeq(['h'+b.dataset.n],HW[b.dataset.n])}};
const Rv=S3.view($('#rClk'),{shadow:2}),RC=S3.clock(Rv,{color:'#8257f5',toy:true});Rv.add(RC.g);Rv.layout=()=>Rv.fit(2.9,3.1,[0,.06,0]);RC.sway(.3);RC.roman(true);RC.set(10,10,true);
/* çeviricinin 3B yazısı */
const Tv=S3.view($('#rBig'),{shadow:4,always:true});let Tm=null,Tw=4;Tv.layout=()=>Tv.fit(Math.max(4,Tw+.5),1.75,[0,.03,0],[0,.12,1]);
Tv.tick((d,t)=>{if(Tm&&!S3.reduce){Tm.rotation.y=Math.sin(t*1.1)*.16;Tm.position.y=Math.sin(t*1.7)*.05}return false});
function big(s){if(Tm){Tv.scene.remove(Tm);if(s.length>2||Tm.geometry.userData.big)Tm.geometry.dispose()}const g=S3.textGeo(s,{r:.14,gap:.34,cols:letterCols(s)});if(s.length>2)g.userData.big=true;Tw=g.userData.w;Tm=mesh(g,VC());Tv.add(Tm);Tv.need=true;Tv.tw(450,k=>Tm.scale.setScalar(.6+.4*k),null,ease.back)}
function rConv(){const n=+$('#rNum').value;if(!Number.isInteger(n)||n<1||n>3999){$('#rOut').textContent='1 ile 3999 arası bir sayı yaz';$('#rParts').innerHTML='';return}
 const r=toRoman(n);$('#rOut').textContent=`${n} = ${r.s}`;big(r.s);$('#rParts').innerHTML=r.parts.map(([s,v])=>`<span>${s} = ${v}</span>`).join('')}
function rConv2(){const v=$('#rRom').value;const n=fromRoman(v);$('#rOut2').textContent=v.trim()?(n?`= ${n}`:'Bu geçerli bir Romen rakamı değil'):'';if(n&&n<=12)RC.set(n,0)}
$('#rNum').addEventListener('input',rConv);$('#rRom').addEventListener('input',rConv2);rConv();rConv2();

/* ---------- oyunlar ---------- */
const GAMES=[
 {id:'balon',t:'Balon patlat',d:'Saate bak, aynı zamanı taşıyan balonu patlat!',c:'#ff3d8b'},
 {id:'tavsan',t:'Tavşancık koşu',d:'Doğru saatin kapısından geç, havuçları topla!',c:'#00a88f'},
 {id:'kur',t:'Roketi fırlat',d:'Saati doğru kur, roket uzaya uçsun.',c:'#ff7a2f'},
 {id:'bul',t:'Saat yarışması',d:'Kürsüdeki dört saatten doğrusunu seç.',c:'#00a9d6'},
 {id:'hafiza',t:'Hafıza kartları',d:'Kartları çevir, aynı saatleri eşleştir.',c:'#1fb86a'},
 {id:'hizli',t:'Balonla uzaya',d:'60 saniyede doğru bil, uzaya kadar yüksel!',c:'#e8452c'},
 {id:'yaz',t:'Robotun saati',d:'Analog saati oku, robotun ekranına yaz.',c:'#2f6bff'},
 {id:'rom',t:'Roma hazinesi',d:'Romen rakamını çöz, doğru sandığı aç.',c:'#8257f5'}];
const G={game:store.get('game','balon'),lvl:+store.get('lvl',1),q:0,res:[],answered:false,timer:0,to:0,sc:null,R:null};
if(!GAMES.some(g=>g.id===G.game))G.game='balon';
const ROUND=10,STEPS=[30,30,15,5,1],RLIM=[12,20,50,100,1000];
$('#gList').innerHTML=GAMES.map(g=>`<button class="gcard" data-g="${g.id}" style="--gc:${g.c}"><div class="th" aria-hidden="true"></div><h3>${g.t}</h3><p>${g.d}</p><small data-best="${g.id}"></small></button>`).join('');
/* oyun kartlarının 3B küçük resimleri */
const THUMB={
 balon:v=>{const g=grp(S3.balloon(v,'#ffd43b','3:15'));g.children[0].position.set(.25,.35,0);const b=S3.balloon(v,'#3bc9db','6:00');b.position.set(-.75,-.1,-.6);b.scale.setScalar(.8);g.add(b);return[g,2.7,2.7]},
 tavsan:v=>{const b=S3.bunny(v);b.run(0,0);b.g.rotation.y=Math.PI-.5;b.g.position.y=-1;return[grp(b.g),2,2.3]},
 kur:()=>{const r=S3.rocket();r.rotation.z=-.4;r.userData.flame.visible=true;return[grp(r),2.8,3]},
 bul:v=>{const c=S3.clock(v,{color:'#ffc531',toy:true});c.set(10,10,true);return[c.g,2.7,2.8]},
 hafiza:v=>{const c=(col,x,r)=>{const g=grp(mesh(rbox(1.1,1.4,.14,.16),mat(col)),mesh(S3.textGeo('?'),mat('#fff'),0,0,.1,.7));g.position.set(x,0,x*-.4);g.rotation.z=r;return g};return[grp(c('#ff3d8b',-.45,.18),c('#ffc531',.45,-.14)),2.5,2.1]},
 hizli:v=>{const c=S3.clock(v,{color:'#ff3d8b',scale:.62});c.set(3,0,true);c.g.position.set(0,-1.3,.5);const h=S3.hotAir();h.scale.setScalar(.85);h.position.y=.4;return[grp(h,c.g),3.2,3.9]},
 yaz:v=>{const r=S3.robot(v);r.set(3,15);r.g.position.y=.05;return[grp(r.g),2.9,3]},
 rom:v=>{const c=S3.chest(v,'#a5552a');c.lid.rotation.x=-1;c.coins.visible=true;c.write('XII');return[grp(c.g),2.3,2.2]}};
document.querySelectorAll('.gcard').forEach(b=>{const v=S3.view(b.querySelector('.th'),{shadow:2.4}),[g,w,h]=THUMB[b.dataset.g](v);v.ticks=b.dataset.g==='yaz'?[]:v.ticks;v.add(g);v.layout=()=>v.fit(w,h,[0,0,0],[0,.12,1]);
 const y=g.rotation.y=-.22;let busy=false;b.addEventListener('pointerenter',()=>{if(busy)return;busy=true;v.tw(900,k=>g.rotation.y=y+k*Math.PI*2,()=>busy=false)})});
function bestText(id){const b=store.get('best',{})[id+G.lvl];if(b==null)return '';return id==='tavsan'?`En iyi: ${b} kapı`:id==='hafiza'?`En iyi: ${b} hamle`:id==='hizli'?`En iyi: ${b} doğru`:`En iyi: ${b}/${ROUND}`}
function marks(){document.querySelectorAll('.gcard').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===G.game));document.querySelectorAll('[data-best]').forEach(p=>p.textContent=bestText(p.dataset.best))}
function saveBest(sc,lowerBetter){const best=store.get('best',{});const k=G.game+G.lvl;const old=best[k];const better=old==null||(lowerBetter?sc<old:sc>old);if(better){best[k]=sc;store.set('best',best)}marks();return better&&old!=null}
$('#gList').addEventListener('click',e=>{const b=e.target.closest('.gcard');if(!b)return;G.game=b.dataset.g;store.set('game',G.game);start();$('#stage').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})});
segGroup($('#gLvl'),String(G.lvl),v=>{G.lvl=+v;store.set('lvl',G.lvl);start()});
function rndTime(l){const h=1+Math.floor(Math.random()*12);const M=[[0],[0,30],[0,15,30,45]][l];const m=M?pick(M):l===3?5*Math.floor(Math.random()*12):Math.floor(Math.random()*60);return{h,m}}
const same=(a,b)=>a.h%12===b.h%12&&a.m===b.m;
const label=t=>`${t.h}:${pad(t.m)}`;
const targetText=t=>Math.random()<.5?label(t):sayTime(t.h,t.m);
/* yakın çeldiriciler; seviyede olmayan dakikalar sorulmaz */
function distractors(t,n){const out=[t];if(G.lvl>=2&&t.m%5===0){const sw={h:t.m/5||12,m:(t.h%12)*5};if(!out.some(o=>same(o,sw)))out.push(sw)}
 let g=0;while(out.length<n&&g++<300){const r=Math.random()<.5?{h:t.h,m:rndTime(Math.max(G.lvl,1)).m}:Math.random()<.5?{h:h12(t.h+pick([1,11])),m:t.m}:rndTime(G.lvl);if(!out.some(o=>same(o,r)))out.push(r)}
 return out}
const dotsHTML=()=>`<div class="dots">${Array.from({length:ROUND},(_,i)=>`<i class="${G.res[i]===true?'ok':G.res[i]===false?'no':''}"></i>`).join('')}</div>`;
const spk='<button class="btn" id="gSpk"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/></svg>Dinle</button>';
const fbBlock='<div class="fbrow"><div class="masc" id="gMas"></div><div><div class="fb" id="gFb" aria-live="polite"></div><div id="gNx"></div></div></div>';
const gName=()=>GAMES.find(g=>g.id===G.game).t;
const head=()=>`<div class="row sb"><b class="gt">${gName()} · Soru ${G.q+1} / ${ROUND}</b>${dotsHTML()}</div>`;
function stopAll(){clearInterval(G.timer);clearTimeout(G.to);G.timer=G.to=0}
const PRAISE=['Harika!','Süper!','Aferin sana!','Bravo!','Muhteşem!','Tiktak çok mutlu!'];
/* klavye ve ekran okuyucu için görünmez düğmeler */
const access=(names,fn)=>{const o=$('#gAcc');o.innerHTML=names.map((n,i)=>`<button data-i="${i}">${n}</button>`).join('');o.onclick=e=>{const b=e.target.closest('button');if(b)fn(+b.dataset.i)}};

/* ---------- oyun sahneleri ---------- */
const SC={
 kur(host){const v=S3.view(host,{shadow:4.2,map:2048,fov:19});S3.meadow(v,{w:3.7,hour:9,arc:3});const c=S3.clock(v,{color:'#ff7a2f',toy:true,min:G.lvl>=3,step:STEPS[G.lvl]}),r=S3.rocket(),pad_=mesh(cyl(.8,.95,.25),mat('#5a628f'));
  const sm=Array.from({length:9},(_,i)=>{const b=ball(mat('#fff',{roughness:1}),0,0,0,.01);b.castShadow=false;b.visible=false;v.add(b);return b});let base=[0,0,0],s=1;
  v.add(c.g,r,pad_);c.draggable(tickSnd);c.sway(.12);
  v.layout=a=>{const w=a>1.25;s=w?1:.72;base=w?[2,0,-.2]:[1.35,-.35,-.9];c.g.position.x=w?-1.35:-.5;r.position.set(...base);r.scale.setScalar(s);pad_.position.set(base[0],base[1]-1.17*s,base[2]);pad_.scale.setScalar(s);v.fit(w?6.4:3.5,3.2,[w?.2:.1,.08,0])};
  return{c,ask(){c.locked=false;c.set(12,0);r.userData.flame.visible=false;r.position.set(...base);v.tw(500,k=>r.scale.setScalar(s*Math.max(.01,k)),null,ease.back)},
   end(ok,t){c.locked=true;if(!ok){c.set(t.h,t.m);v.tw(700,(k,q)=>r.rotation.z=Math.sin(q*22)*.08*(1-q));return}
    c.ring();r.userData.flame.visible=true;tone([[90,.5],[140,.5],[220,.6]]);sm.forEach((b,i)=>{b.visible=true;const a=i*.7;v.tw(1300,k=>{b.position.set(base[0]+Math.cos(a)*k*1.2*s,base[1]-1.05*s+k*.12,base[2]+Math.sin(a)*k*.8);b.scale.setScalar((.05+.4*k)*(k>.75?(1-k)*4:1)*s+.001)},()=>b.visible=false,ease.out,i*50)});
    v.tw(1700,(k,q)=>{r.position.y=base[1]+k*8;r.position.x=base[0]+Math.sin(q*40)*.03*(1-q)},null,ease.in,250)}}},

 bul(host,on){const v=S3.view(host,{shadow:5.5,map:2048,fov:13});S3.sky(v,'#38b6ff','#e3f8ff');const gnd=v.add(S3.hill(0,-8.3,-2,18,7,'#5fcf6e'));const cl=[S3.cloud(-4,2.6,-7,1),S3.cloud(4,2.9,-7,1.2)];v.add(...cl);
  const cs=[0,1,2,3].map(i=>{const g=new S3.T.Group(),c=S3.clock(v,{color:BOLD[i],toy:true});g.add(c.g,mesh(cyl(1.05,1.15,.3),mat(BOLD[i]),0,-1.48,0),mesh(cyl(1.08,1.08,.08),GOLD(),0,-1.32,0));g.userData={id:i,c};v.add(g);return g});
  v.layout=a=>{const w=a>1.7;gnd.position.y=w?-8.3:-10.3;cs.forEach((g,i)=>{g.position.set(w?(i-1.5)*2.65:(i%2-.5)*2.6,w?0:i<2?1.6:-1.65,0)});v.fit(w?10.8:5.5,w?3.4:6.7,[0,w?-.1:-.1,0])};
  v.tick((d,t)=>{if(S3.reduce)return false;cs.forEach((g,i)=>g.userData.c.g.position.y=Math.sin(t*1.7+i*1.3)*.04);cl.forEach(c=>{c.position.x+=d*.2;if(c.position.x>9)c.position.x=-9});return true});
  v.onpick(()=>cs,on);
  return{ask(o){cs.forEach((g,i)=>{g.scale.setScalar(1);g.userData.c.set(o[i].h,o[i].m);v.tw(450,k=>g.scale.setScalar(Math.max(.01,k)),null,ease.back,i*90)})},
   end(k){cs.forEach((g,i)=>{if(i===k){g.userData.c.spin();g.userData.c.ring();burst(v,g.position.x,g.position.y+.4,1);v.tw(500,q=>g.scale.setScalar(1+.1*q))}else v.tw(400,q=>g.scale.setScalar(1-.35*q))})}}},

 balon(host,on){const v=S3.view(host,{shadow:5,map:2048,fov:19});S3.meadow(v,{w:5,y:-2.1,hour:10,arc:4.4,sunY:4.6});const c=S3.clock(v,{color:'#ff3d8b',toy:true,min:G.lvl>=3,scale:1.3});v.add(c.g);c.sway(.12);let bs=[],w=true;
  const slot=i=>w?[[-.55,.95],[1.05,-.55],[2.35,1.0],[3.75,-.5],[4.85,.95]][i]:[[-1.5,2.55],[0,2.9],[1.5,2.55],[-1.55,.75],[1.55,.75]][i];
  v.layout=a=>{w=a>1.2;c.g.position.set(w?-3.4:0,w?-.4:-.95,w?0:-.2);c.g.scale.setScalar(w?1.3:.92);v.fit(w?11.2:4.8,w?4.4:6.3,w?[.35,-.05,0]:[0,.75,0])};
  v.tick((d,t)=>{if(S3.reduce)t=0;bs.forEach((b,i)=>{const u=b.userData;if(u.pop)return;u.in=Math.min(1,u.in+d*.9);const s=slot(i),e=S3.reduce?1:ease.out(u.in);u.sh=Math.max(0,u.sh-d);b.position.set(s[0]+Math.sin(t*.8+i*2)*.14+Math.sin(u.sh*45)*.12*u.sh,s[1]-(1-e)*6+Math.sin(t*1.2+i*1.4)*.17,Math.sin(t*.6+i)*.12);b.rotation.z=Math.sin(t*.9+i)*.07});return !S3.reduce});
  v.onpick(()=>bs.filter(b=>!b.userData.pop),on);
  return{ask(o,t){bs.forEach(b=>v.scene.remove(b));c.set(t.h,t.m);bs=o.map((x,i)=>{const b=S3.balloon(v,BOLD[(i+G.q)%BOLD.length],label(x));b.userData={id:i,in:-i*.12,sh:0,pop:false};v.add(b);return b})},
   shake(i){bs[i].userData.sh=.7;v.dirty=true},pop(i){const b=bs[i];b.userData.pop=true;burst(v,b.position.x,b.position.y,.6,30);v.tw(160,k=>b.scale.setScalar(1+k*.5),()=>b.visible=false);c.ring()}}},

 yaz(host){const v=S3.view(host,{shadow:4.2,map:2048,fov:19});S3.meadow(v,{w:3.7,hour:16,arc:3});const c=S3.clock(v,{color:'#2f6bff',toy:true,min:G.lvl>=3}),r=S3.robot(v);v.add(c.g,r.g);c.sway(.12);
  v.layout=a=>{const w=a>1.25;c.g.position.x=w?-1.5:-1.12;r.g.position.set(w?1.6:1.2,-.08,0);r.g.scale.setScalar(w?1:.82);c.g.scale.setScalar(w?1:.88);v.fit(w?6:4.5,3.1,[0,.08,0])};
  return{ask(t){c.set(t.h,t.m)},show:(h,m)=>r.set(h,m),end(ok){r.react(ok);if(ok)burst(v,r.g.position.x,.8,1)}}},

 rom(host,on){const v=S3.view(host,{shadow:6,map:2048});S3.sky(v,'#ff9f5a','#ffe9c7');const gnd=v.add(S3.hill(0,-9.1,-1,18,7,'#f0c47a'),S3.hill(-8,-4,-11,9,5,'#e0a35c'),S3.hill(8,-4,-12,9,5.4,'#d9964e'));
  const co=[S3.column(-5.1,-2.3,-1,1.25),S3.column(5.1,-2.3,-1,1.25)];v.add(...co);const ch=['#c0392b','#1f7fc4','#2e9e5b','#7d4bd1'].map((c,i)=>{const k=S3.chest(v,c);k.g.userData.id=i;v.add(k.g);return k});let tx=null,w=true,tw=1,tasy=false;
  const fitT=()=>{if(tx){const s=Math.min(w?1.35:1.2,(w?7.6:3.9)/tw);tx.scale.setScalar(s);tx.userData.s=s;tx.position.set(0,w?1.35:2.55,0);v.dirty=true}};
  v.layout=a=>{w=a>1.5;gnd.position.y=w?-9.1:-9.95;co.forEach(c=>c.visible=w);ch.forEach((k,i)=>k.g.position.set(w?(i-1.5)*2.1:(i%2-.5)*2.15,w?-1.25:i<2?.25:-1.85,w?.3:i<2?-.3:.6));v.fit(w?10.8:4.7,w?4.7:6.1,[0,w?-.05:.35,0],[0,.12,1]);fitT()};
  v.tick((d,t)=>{if(S3.reduce||!tx)return false;tx.rotation.y=Math.sin(t*1.2)*.18;tx.position.y+=(((w?1.35:2.55)+Math.sin(t*1.8)*.06)-tx.position.y)*Math.min(1,d*6);return true});
  v.onpick(()=>ch.map(k=>k.g),on);
  return{ask(q,o){if(tx){v.scene.remove(tx);if(tx.userData.own)tx.geometry.dispose()}q=String(q);const g=S3.textGeo(q,{r:.14,gap:.34});tw=g.userData.w;tx=mesh(g,GOLD());tx.userData.own=q.length>2;v.add(tx);fitT();v.tw(500,k=>tx.scale.setScalar(tx.userData.s*Math.max(.01,k)),null,ease.back);
    ch.forEach((k,i)=>{k.write(o[i]);k.lid.rotation.x=0;k.coins.visible=false;k.g.scale.setScalar(1);v.tw(450,q=>k.g.scale.setScalar(Math.max(.01,q)),null,ease.back,i*80)})},
   end(k){ch.forEach((c,i)=>{if(i===k){c.coins.visible=true;v.tw(700,q=>c.lid.rotation.x=-1.25*q,null,ease.back);burst(v,c.g.position.x,c.g.position.y+.6,1,26)}else v.tw(400,q=>c.g.scale.setScalar(1-.25*q))})}}},

 hizli(host){const v=S3.view(host,{shadow:3.4,always:true});const sk=S3.sky(v,'#3aa5ff','#d4f1ff'),T=S3.T;const c=S3.clock(v,{color:'#e8452c',min:G.lvl>=3,scale:1.05}),h=S3.hotAir(),g=grp(h,c.g);h.scale.setScalar(1.25);h.position.set(0,3.15,-.7);v.add(g);
  for(const s of[-1,1]){const r=mesh(cyl(.02,.02,1.3,8),mat('#7a4a22'),s*.92,1.0,-.35);r.rotation.z=s*-.12;g.add(r)}
  const cl=Array.from({length:7},(_,i)=>{const k=S3.cloud((i%2?1:-1)*(2+i*.35),-3+i*1.3,-3-i%3,.7+i%3*.2);v.add(k);return k});const st=Array.from({length:14},(_,i)=>{const k=S3.star(.08+i%3*.05,(i%2?1:-1)*(1.7+(i*37%30)/9),-3+i*.5,-2);k.castShadow=false;v.add(k);return k});
  const gr=S3.hill(0,-8.2,-1,14,6.5,'#5fcf6e');v.add(gr);let alt=0,tg=0,sp=0;const a0=new T.Color('#3aa5ff'),a1=new T.Color('#0a0f38'),b0=new T.Color('#d4f1ff'),b1=new T.Color('#5a3fb0');
  v.layout=()=>v.fit(4.4,3.5,[0,.45,0]);
  v.tick((d,t)=>{alt+=(tg-alt)*Math.min(1,d*2);sp+=((tg-alt)*3+.35-sp)*Math.min(1,d*4);const k=Math.min(1,alt/16);sk.uniforms.a.value.lerpColors(a0,a1,k);sk.uniforms.b.value.lerpColors(b0,b1,k);gr.position.y=-8.2-alt*1.1;if(S3.reduce)return false;
   cl.forEach(q=>{q.position.y-=d*sp;if(q.position.y<-4)q.position.y+=9;q.scale.setScalar(Math.max(.01,.85*(1-k*1.1)))});st.forEach((q,i)=>{q.visible=k>.35;q.rotation.y=t+i;q.position.y-=d*sp*.6;if(q.position.y<-3.4)q.position.y+=7.4});g.position.x=Math.sin(t*.7)*.14;g.rotation.z=Math.sin(t*.9)*.035;return true});
  return{ask(t){c.set(t.h,t.m)},hit(ok,score){tg=score;if(ok)burst(v,0,.2,1,12,.8);else c.ring()}}},

 hafiza(host,cards,on){const v=S3.view(host,{shadow:4.6,map:2048,fov:16});S3.sky(v,'#16a06a','#c8ffd9');const cl=[S3.cloud(-4,2.6,-7,1.1),S3.cloud(3.6,-2.2,-7,1.3)];v.add(...cl);
  const K=cards.map((c,i)=>{const g=new S3.T.Group(),col=BOLD[i%BOLD.length];g.add(mesh(rbox(1,1,.12,.16),mat('#fffdf5'),0,0,-.02),mesh(rbox(1,1,.1,.16),mat(col,{roughness:.25}),0,0,.05),mesh(S3.textGeo('?'),mat('#fff'),0,0,.12,.5));
   if(c.a){const k=S3.clock(v,{color:col,scale:.4});k.set(c.t.h,c.t.m,true);k.g.position.z=-.12;k.g.rotation.y=Math.PI;g.add(k.g)}else{const k=S3.digital(v,{color:col,scale:.345});k.set(c.t.h,c.t.m);k.g.position.z=-.14;k.g.rotation.y=Math.PI;g.add(k.g)}
   g.userData={id:i};v.add(g);return g});
  v.layout=a=>{const n=a>1.9?6:a>1?4:3,r=12/n;K.forEach((g,i)=>g.position.set((i%n-(n-1)/2)*1.16,((r-1)/2-Math.floor(i/n))*1.16,0));v.fit(n*1.16+.25,r*1.16+.25,[0,0,0],[0,.02,1])};
  v.onpick(()=>K,on);K.forEach((g,i)=>v.tw(450,k=>g.scale.setScalar(Math.max(.01,k)),null,ease.back,i*50));
  const flip=(i,a,b)=>v.tw(420,(k,q)=>{K[i].rotation.y=a+(b-a)*k;K[i].position.z=Math.sin(q*Math.PI)*.7});
  return{open:i=>flip(i,0,Math.PI),close:i=>flip(i,Math.PI,0),match(a,b){[a,b].forEach(i=>{burst(v,K[i].position.x,K[i].position.y,.6,12,.7);v.tw(700,(k,q)=>{K[i].rotation.z=k*Math.PI*2;K[i].scale.setScalar(1+Math.sin(q*Math.PI)*.18-.08*k)},null,ease.out,380)})}}}
};
function start(){stopAll();G.q=0;G.res=[];G.R=null;G.sc=null;marks();
 if(G.game==='hafiza')return memory();if(G.game==='tavsan')return rabbitIntro();if(G.game==='hizli')return quickIntro();
 $('#stage').innerHTML=`<div id="gHead"></div><div class="scene s-${G.game}" id="gSc"></div><div class="acc" id="gAcc"></div><div id="gP"></div>${fbBlock}`;
 G.pick=()=>{};G.sc=SC[G.game]($('#gSc'),i=>G.pick(i));next()}
function next(){stopAll();if(G.q>=ROUND)return finish();G.answered=false;const P=$('#gP'),S=G.sc;$('#gHead').innerHTML=head();$('#gFb').textContent='';$('#gNx').innerHTML='';
 if(G.game==='kur'){const t=rndTime(G.lvl);const tx=targetText(t);S.ask();
  P.innerHTML=`<div class="ask"><div><p class="muted">Roketin kalkış saati:</p><div class="target">${tx}</div></div><div class="row">${spk}<button class="btn main go" id="gChk">Fırlat!</button></div></div>`;
  $('#gSpk').onclick=()=>speakTime(t.h,t.m);
  $('#gChk').onclick=()=>{if(G.answered)return;const ok=same({h:S.c.h,m:S.c.m},t);S.end(ok,t);answer(ok,ok?pick(PRAISE)+' Roket uzaya uçtu.':`Neredeyse! Doğrusu: ${label(t)}`)}}
 else if(G.game==='bul'){const t=rndTime(G.lvl);const opts=shuffle(distractors(t,4));const tx=targetText(t);S.ask(opts);
  P.innerHTML=`<div class="ask"><div><p class="muted">Hangi saat bunu gösteriyor? Ona dokun!</p><div class="target">${tx}</div></div><div class="row">${spk}</div></div>`;
  $('#gSpk').onclick=()=>speakTime(t.h,t.m);
  G.pick=i=>{if(G.answered)return;const ok=same(opts[i],t);S.end(opts.findIndex(o=>same(o,t)));answer(ok,ok?pick(PRAISE):'Büyüyen saat doğru olandı.')};access(opts.map((_,i)=>`${i+1}. saati seç`),G.pick)}
 else if(G.game==='yaz'){const t=rndTime(G.lvl);const v={h:12,m:0};const s5=G.lvl===4?1:G.lvl===3?5:15;S.ask(t);
  P.innerHTML=`<div class="ask"><div><p class="muted">Saat kaçı gösteriyor? Robotun ekranına yaz.</p><div class="dset"><div class="spin h"><button id="yHd" aria-label="Saati azalt">−</button><span class="digi" id="yH">12</span><button id="yHu" aria-label="Saati artır">+</button></div><span class="colon">:</span><div class="spin h"><button id="yMd" aria-label="Dakikayı azalt">−</button><span class="digi" id="yM">00</span><button id="yMu" aria-label="Dakikayı artır">+</button></div></div></div><button class="btn main go" id="gChk">Kontrol et</button></div>`;
  const r=()=>{if(G.answered)return;$('#yH').textContent=v.h;$('#yM').textContent=pad(v.m);S.show(v.h,v.m);tickSnd()};r();
  $('#yHu').onclick=()=>{v.h=v.h%12+1;r()};$('#yHd').onclick=()=>{v.h=(v.h+10)%12+1;r()};
  $('#yMu').onclick=()=>{v.m=(v.m+s5)%60;r()};$('#yMd').onclick=()=>{v.m=(v.m-s5+60)%60;r()};
  $('#gChk').onclick=()=>{if(G.answered)return;const ok=same(v,t);S.end(ok);S.show(t.h,t.m);answer(ok,ok?`${pick(PRAISE)} ${sayTime(t.h,t.m)}.`:`Doğrusu ${label(t)}: ${sayTime(t.h,t.m).toLowerCase()}.`)}}
 else if(G.game==='rom'){const lim=RLIM[G.lvl];const n=1+Math.floor(Math.random()*lim);const toR=Math.random()<.5;const set=new Set([n]);let g=0;
  while(set.size<4&&g++<300){const x=Math.random()<.3?1+Math.floor(Math.random()*lim):n+Math.floor(Math.random()*11)-5;if(x>=1&&x<=Math.max(lim,8))set.add(x)}
  const opts=shuffle([...set]),names=opts.map(o=>toR?toRoman(o).s:String(o)),q=toR?n:toRoman(n).s;S.ask(q,names);
  P.innerHTML=`<div class="ask"><div><p class="muted">${toR?'Bu sayının Romen rakamı hangi sandıkta?':'Bu Romen rakamı hangi sayı? Sandığını aç!'}</p>${toR?'':`<div class="target rom">${q}</div>`}</div></div>`;
  G.pick=i=>{if(G.answered)return;const ok=opts[i]===n;S.end(opts.indexOf(n));answer(ok,`${ok?pick(PRAISE)+' ':''}${n} = ${toRoman(n).s}`)};access(names,G.pick)}
 else{const t=rndTime(G.lvl);const opts=shuffle(distractors(t,5));S.ask(opts,t);
  P.innerHTML=`<div class="ask"><p class="muted" style="font-size:19px">Büyük saat kaçı gösteriyor? O saati taşıyan balona dokun!</p><div class="row">${spk}</div></div>`;
  $('#gSpk').onclick=()=>speakTime(t.h,t.m);
  G.pick=i=>{if(G.answered)return;if(same(opts[i],t)){popSnd();S.pop(i);const first=G.res[G.q]!==false;answer(first,first?pick(PRAISE)+` Saat ${label(t)}.`:`Buldun! Saat ${label(t)}.`,true)}
   else{S.shake(i);tone([[260,.15]]);G.res[G.q]=false;$('#stage .dots').outerHTML=dotsHTML();const f=$('#gFb');f.textContent='Bu değil, bir daha dene!';speak(CLIPS.f_tekrar);f.className='fb no';setMood($('#gMas'),'sad')}};access(opts.map(label),G.pick)}
 setMood($('#gMas'),'idle')}
/* found: ilk denemede olmasa da doğru bulundu (yıldız yok ama kutlama var) */
function answer(ok,msg,found){G.answered=true;G.res[G.q]=ok;const good=ok||found;beep(good);voicePraise(good,msg);if(ok){confetti(50);addStar()}
 const f=$('#gFb');f.textContent=msg;f.className='fb '+(good?'ok':'no');setMood($('#gMas'),good?'happy':'sad');
 $('#stage .dots').outerHTML=dotsHTML();
 $('#gNx').innerHTML=`<button class="btn sun go" id="gNext">${G.q+1>=ROUND?'Sonucu gör':'Sonraki soru'}</button>`;$('#gNext').onclick=()=>{G.q++;next()};$('#gNext').focus({preventScroll:true})}
function endScreen(big_,sub,n,newBest){stopAll();G.R=null;G.sc=null;$('#stage').innerHTML=`<div class="end"><div class="endsc" id="eSc"></div><div class="score">${big_}</div><p class="say">${sub}</p>${newBest?'<p class="rec">Yeni rekor!</p>':''}<div class="row mid"><button class="btn main go" id="gAgain">Tekrar oyna</button></div></div>`;
 const v=S3.view($('#eSc'),{always:true,shadow:3});const k=S3.tiktak(v);v.add(k.g);k.set(n>=2?'happy':'idle');v.layout=()=>v.fit(4.6,4.7,[0,.75,0]);
 [0,1,2].forEach(i=>{const s=S3.star(.5,(i-1)*1.35,i===1?2.45:2.1,0,i<n?undefined:'#c3c9e6');s.scale.setScalar(.01);v.add(s);v.tw(500,q=>{s.scale.setScalar(Math.max(.01,.5*q));s.rotation.y=(1-q)*4},()=>{if(i<n){tone([[700+i*200,.12]]);burst(v,s.position.x,s.position.y,.4,10,.7)}},ease.back,300+i*350)});
 if(n>=2)confetti(140);speak(sub);$('#gAgain').onclick=start}
function finish(){const sc=G.res.filter(Boolean).length;const nb=saveBest(sc);const n=sc===ROUND?3:sc>=7?2:sc>=4?1:0;
 endScreen(`${sc} / ${ROUND}`,sc===ROUND?'Mükemmel! Bir üst seviyeyi deneyebilirsin.':sc>=7?'Çok iyi gidiyorsun!':sc>=4?'Güzel! Biraz daha pratikle olacak.':'Hiç sorun değil, birlikte tekrar deneyelim.',n,nb)}

/* hafıza kartları */
function memory(){const st=$('#stage');const pairs=[];let g=0;while(pairs.length<6&&g++<500){const t=rndTime(G.lvl);if(!pairs.some(p=>same(p,t)))pairs.push(t)}
 const cards=shuffle(pairs.flatMap((t,k)=>[{k,a:true,t},{k,a:false,t}]));let open=[],moves=0,done=0,lock=false;const won=new Set();
 st.innerHTML=`<div class="row sb"><b class="gt">Hafıza kartları</b><b class="gt" id="mv">Hamle: 0</b></div><p class="muted" style="margin:0 0 10px">Kartlara dokun ve çevir. Aynı saati gösteren iki kartı bul.</p><div class="scene s-hafiza" id="gSc"></div><div class="acc" id="gAcc"></div>${fbBlock}`;
 setMood($('#gMas'),'idle');
 const go=i=>{if(lock||open.includes(i)||won.has(i))return;S.open(i);tone([[700,.05]]);$('#gAcc').children[i].textContent=`Kart ${i+1}: ${label(cards[i].t)}`;open.push(i);if(open.length<2)return;moves++;$('#mv').textContent='Hamle: '+moves;const[a,c]=open;
  if(cards[a].k===cards[c].k){won.add(a);won.add(c);S.match(a,c);open=[];done++;beep(true);addStar();setMood($('#gMas'),'happy');const pr=pick(PRAISE);speak(pr);const f=$('#gFb');f.textContent=pr+' '+sayTime(cards[a].t.h,cards[a].t.m)+'.';f.className='fb ok';
   if(done===6)G.to=setTimeout(()=>{const nb=saveBest(moves,true);endScreen(`${moves} hamle`,moves<=9?'Süper hafıza!':moves<=13?'Çok güzel eşleştirdin!':'Hepsini buldun, aferin!',moves<=9?3:moves<=13?2:1,nb)},1900)}
  else{lock=true;setMood($('#gMas'),'sad');G.to=setTimeout(()=>{S.close(a);S.close(c);[a,c].forEach(j=>$('#gAcc').children[j].textContent=`Kart ${j+1}`);open=[];lock=false;setMood($('#gMas'),'idle')},1500)}};
 const S=G.sc=SC.hafiza($('#gSc'),cards,go);access(cards.map((_,i)=>`Kart ${i+1}`),go)}

/* balonla uzaya: 60 saniyelik hızlı tur */
function quickIntro(){$('#stage').innerHTML=`<div class="end"><div class="endsc" id="eMas"></div><h3 class="big">60 saniyede uzaya çıkabilir misin?</h3><p class="exp">Saate ve yazıya bak. Aynıysa <b style="color:var(--okt)">Doğru</b>, farklıysa <b style="color:var(--redt)">Yanlış</b> de. Her doğru cevapta balon yükselir!</p><button class="btn main go" id="qGo">Başla!</button></div>`;
 const v=S3.view($('#eMas'),{always:true,shadow:3});const h=S3.hotAir(),k=S3.tiktak(v,{scale:.62,wave:true}),g=grp(h,k.g);h.position.y=1.2;k.g.position.y=-1.35;v.add(g);v.layout=()=>v.fit(3.6,5.4,[0,.35,0]);v.tick((d,t)=>{if(!S3.reduce){g.position.y=Math.sin(t*1.3)*.12;h.rotation.y=t*.4}return false});$('#qGo').onclick=quick}
function quick(){const st=$('#stage');let left=60,score=0,streak=0,cur;
 st.innerHTML=`<div class="row sb"><b class="gt">Doğru: <span id="qS">0</span></b><b class="gt">Seri: <span id="qK">0</span></b><b class="gt"><span id="qT">60</span> sn</b></div><div class="bar"><i id="qB"></i></div>
 <div class="scene s-hizli" id="gSc"></div><div class="ask mid" id="qBox"><div><p class="muted">Bu saat şunu mu gösteriyor?</p><div class="target" id="qTx"></div></div></div>
 <div class="tf"><button class="y" data-a="1">Doğru</button><button class="n" data-a="0">Yanlış</button></div>${fbBlock}`;
 const S=G.sc=SC.hizli($('#gSc'));setMood($('#gMas'),'idle');
 const nextQ=()=>{const t=rndTime(G.lvl);const truth=Math.random()<.5;const shown=truth?t:distractors(t,2)[1];cur={truth};S.ask(t);$('#qTx').textContent=Math.random()<.5?label(shown):sayTime(shown.h,shown.m)};
 nextQ();
 G.timer=setInterval(()=>{if(document.hidden)return;left--;$('#qT').textContent=left;$('#qB').style.width=(left/60*100)+'%';if(left<=0){const nb=saveBest(score);if(score>2)addStar(Math.floor(score/3));endScreen(`${score} doğru`,score>=15?'Şimşek gibisin!':score>=8?'Çok hızlısın!':'Güzel deneme, bir daha!',score>=15?3:score>=8?2:score>=3?1:0,nb)}},1000);
 st.querySelector('.tf').onclick=e=>{const b=e.target.closest('button');if(!b||left<=0)return;const ok=(b.dataset.a==='1')===cur.truth;const box=$('#qBox');box.classList.remove('flash-ok','flash-no');void box.offsetWidth;box.classList.add(ok?'flash-ok':'flash-no');
  if(ok){score++;streak++;tone([[880,.08]]);if(streak%5===0){confetti(60);setMood($('#gMas'),'happy');$('#gFb').textContent=`${streak} doğru üst üste!`;if(streak===5)speak(CLIPS.q_seri);$('#gFb').className='fb ok'}}else{streak=0;tone([[240,.12]]);setMood($('#gMas'),'sad');$('#gFb').textContent=''}
  S.hit(ok,score);$('#qS').textContent=score;$('#qK').textContent=streak;nextQ()}}

/* ---------- Tiktak anlatıyor ---------- */
const LESSONS={
 analog:{title:'Tiktak analog saati anlatıyor',c:'var(--c1)',steps:[
  {k:'la1',a:v=>{v.mins(false);v.set(12,0);v.hl('hl-n')}},
  {k:'la2',a:v=>{v.set(3,0);v.hl('hl-h')}},
  {k:'la3',a:v=>{v.set(3,0);v.hl('hl-m');let m=0;every(()=>{m++;if(m>=60){m=0;clearT()}v.set(3,m)},70)}},
  {k:'la4',a:v=>{v.hl('');v.set(3,0)}},
  {k:'la5',a:v=>{v.hl('');v.set(3,30)}},
  {k:'la6',a:v=>{v.hl('');v.set(3,15);later(()=>v.set(3,45),5200)}},
  {k:'la7',a:v=>{v.mins(true);v.hl('hl-m');v.set(3,0);let m=0;every(()=>{m=(m+5)%60;v.set(3,m)},950)}}]},
 dijital:{title:'Tiktak dijital saati anlatıyor',c:'var(--c2)',steps:[
  {k:'ld1',a:v=>{v.dhl('');v.set(3,15)}},
  {k:'ld2',a:v=>{v.set(3,15);v.dhl('h');later(()=>v.dhl('m'),3800)}},
  {k:'ld3',a:v=>{v.dhl('');v.set(3,0);later(()=>v.set(15,0,true),4200)}},
  {k:'ld4',a:v=>{v.dhl('');v.set(0,0,true);later(()=>v.set(12,0,true),3800)}}]},
 romen:{title:'Tiktak Romen rakamlarını anlatıyor',c:'var(--c3)',steps:[
  {k:'lr1',a:v=>{v.clock(false);v.form('');v.tiles(['I','V','X','L','C','D','M'])}},
  {k:'lr2',t:'I bir demektir. V beş, X on demektir.',a:v=>{v.clock(false);v.form('');v.tiles(['I']);later(()=>v.tiles(['I','V']),1800);later(()=>v.tiles(['I','V','X']),3000)}},
  {k:'lr3',t:'L elli, C yüz, D beş yüz, M bin demektir.',a:v=>{v.clock(false);v.form('');v.tiles(['L']);later(()=>v.tiles(['L','C']),1300);later(()=>v.tiles(['L','C','D']),2400);later(()=>v.tiles(['L','C','D','M']),3600)}},
  {k:'lr4',t:'VI: büyük rakam solda olduğu için toplarız. Beş artı bir, altı eder.',a:v=>{v.clock(false);v.tiles(['V','I']);v.form('<b>VI</b> = 5 + 1 = 6')}},
  {k:'lr5',t:'IV: küçük rakam solda olduğu için çıkarırız. Beşten bir eksik, dört eder.',a:v=>{v.clock(false);v.tiles(['I','V']);v.form('<b>IV</b> = 5 − 1 = 4')}},
  {k:'lr6',t:'Bazı saatlerde sayılar Romen rakamlarıyla yazılır. XII, on artı bir artı bir, on iki eder.',a:v=>{v.tiles(['X','I']);v.form('<b>XII</b> = 10 + 1 + 1 = 12');v.clock(true)}}]}};
const L={timers:[],run:0,i:0,cur:null,vis:null};
function clearT(){L.timers.forEach(t=>{clearTimeout(t);clearInterval(t)});L.timers=[]}
const later=(f,ms)=>L.timers.push(setTimeout(f,ms)),every=(f,ms)=>L.timers.push(setInterval(f,ms));
function lessonVis(id){const box=$('#lVis');
 if(id==='romen'){box.innerHTML='<div class="scene lrow" id="lC"></div><div class="lside"><div class="lform" id="lF"></div><div class="lclk" id="lCk" hidden></div></div>';
  const r=romanRow($('#lC'));let c=null;
  return{tiles:l=>r.on(l),form:h=>$('#lF').innerHTML=h,clock:b=>{const k=$('#lCk');k.hidden=!b;if(b&&!c){const v=S3.view(k,{shadow:2});c=S3.clock(v,{color:'#8257f5',toy:true});v.add(c.g);v.layout=()=>v.fit(2.9,3.1,[0,.06,0]);c.roman(true);c.set(12,0,true)}}}}
 box.innerHTML='<div class="scene lbig" id="lC"></div>';
 const v=S3.view($('#lC'),{shadow:4,fov:19}),md=S3.meadow(v,{w:3.6,hour:10,arc:3}),c=S3.clock(v,{color:id==='analog'?'#ff7a2f':'#ff3d8b',toy:true}),d=S3.digital(v,{color:'#00a9d6'});v.add(c.g,d.g);
 v.layout=a=>{if(a>1.25){c.g.position.set(-1.45,0,0);c.g.scale.setScalar(1);d.g.position.set(1.5,-.45,0);d.g.scale.setScalar(1);v.fit(6,3.1,[0,.06,0])}else{c.g.position.set(0,.55,0);d.g.position.set(0,-1.0,.7);d.g.scale.setScalar(.62);c.g.scale.setScalar(.95);v.fit(2.9,3.7,[0,.3,0])}};
 let T0=[12,0],hl='';const sh=()=>d.set(T0[0],T0[1],hl);
 return{set:(h,m,d24)=>{c.set(h,m);T0=[d24?h:h12(h),m];sh();md.hour(d24?h+m/60:h<12?h+m/60:10)},hl:w=>c.hl(w.slice(3)),dhl:w=>{hl=w;sh()},mins:b=>c.min(b)}}
function openLesson(id){stopVoice();const Ls=LESSONS[id];L.cur=Ls;$('#lesson').style.setProperty('--tab',Ls.c);$('#lT').textContent=Ls.title;$('#lesson').hidden=false;L.vis=lessonVis(id);lstep(0);$('#lNext').focus({preventScroll:true})}
function lstep(i){clearT();L.i=i;const st=L.cur.steps,s=st[i],last=st.length-1;$('#lTx').textContent=s.t||CLIPS[s.k];
 $('#lDots').innerHTML=st.map((_,j)=>`<i class="${j<i?'ok':''}" style="${j===i?'background:var(--tab)':''}"></i>`).join('');
 s.a(L.vis);$('#lNext').textContent=i===last?'Bitir':'İleri';$('#lPrev').disabled=i===0;
 const me=++L.run;const k=setMood($('#lMas'),'idle');k.talk=!AUD.muted;
 playSeq([s.k],CLIPS[s.k]).then(done=>{if(me!==L.run)return;k.talk=false;k.set('happy');if(done&&$('#lAuto').checked&&L.i<last)later(()=>{if(me===L.run)lstep(L.i+1)},1300)})}
function closeLesson(){clearT();L.run++;stopVoice();$('#lesson').hidden=true;$('#lVis').innerHTML=''}
document.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>openLesson(b.dataset.lesson));
$('#lX').onclick=closeLesson;$('#lPrev').onclick=()=>{if(L.i>0)lstep(L.i-1)};$('#lPlay').onclick=()=>lstep(L.i);
$('#lNext').onclick=()=>{if(L.i<L.cur.steps.length-1)lstep(L.i+1);else closeLesson()};
$('#lesson').addEventListener('click',e=>{if(e.target.id==='lesson')closeLesson()});

/* ---------- tavşancık koşu ---------- */
const CARROT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21c2-6 6-11 10-13l2.5 2.5C14.5 14.5 9.5 18.5 4 21z" fill="#ff7a2f" stroke="#c4561b" stroke-width="1"/><path d="M15 8c-.5-2.5.5-4.5 2.5-5.5M16.5 9.5c2.5.3 4.5-.7 5.5-2.7M16 8.5l3.5-3" stroke="#1fb86a" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
const GATE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V11a8 8 0 0 1 16 0v10h-4V11a4 4 0 0 0-8 0v10z" fill="#1fb86a"/></svg>';
const heart=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="${on?'#f0412e':'var(--line)'}"/></svg>`;
function rabbitIntro(){stopAll();$('#stage').innerHTML=`<div class="end"><div class="endsc" id="eMas"></div><h3 class="big">Tavşancık koşu</h3><p class="exp">Ekrandaki <b>dijital saate</b> bak. Aynı saati gösteren <b>kapının</b> şeridine geç ve havuçları topla. Şeride dokun, parmağını kaydır ya da ok tuşlarını kullan. Üç canın var!</p><button class="btn main go" id="rGo">Koşmaya başla!</button></div>`;
 const v=S3.view($('#eMas'),{always:true,shadow:3}),b=S3.bunny(v);b.g.rotation.y=Math.PI-.45;v.add(b.g);const cs=[-1.5,1.5].map((x,i)=>{const c=S3.carrot();c.scale.setScalar(1.3);c.position.set(x,.9,0);v.add(c);return c});v.layout=()=>v.fit(4,2.9,[0,1.1,0],[0,.15,1]);v.tick((d,t)=>{if(S3.reduce){b.run(0,0);return false}b.run(d,3);cs.forEach((c,i)=>{c.rotation.y=t*2;c.position.y=.9+Math.sin(t*2+i*2)*.15});return false});
 speak(CLIPS.t_basla);$('#rGo').onclick=rabbit}
const LW=2.9,LCOL=['#ff3d8b','#2f6bff','#ff7a2f'];
function runScene(host){const T=S3.T,v=S3.view(host,{always:true,shadow:9,map:2048,fov:50});S3.sky(v,'#2f9bff','#d3f3ff');v.scene.fog=new T.Fog('#cdeeff',34,82);
 const plain=mesh(new T.PlaneGeometry(160,130),mat('#62cf72',{roughness:1}),0,-.02,-45);plain.rotation.x=-Math.PI/2;plain.castShadow=false;
 const tx=S3.canvasTex(512,512,(x,W,H)=>{x.fillStyle='#dba765';x.fillRect(0,0,W,H);for(let i=0;i<150;i++){x.fillStyle=i%2?'rgba(205,140,75,.25)':'rgba(255,240,210,.4)';x.beginPath();x.ellipse(Math.random()*W,20+Math.random()*(H-40),4+Math.random()*9,3+Math.random()*5,0,0,7);x.fill()}x.fillStyle='#fff';for(const k of[1/3,2/3])for(const y of[.08,.58]){x.beginPath();x.roundRect(W*k-7,H*y,14,H*.3,7);x.fill()}x.fillStyle='#fff7e6';x.fillRect(0,0,14,H);x.fillRect(W-14,0,14,H)});
 tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(1,16);const RL=112,rm=new T.MeshStandardMaterial({map:tx,roughness:.9});v.own.push(tx,rm);const road=mesh(new T.PlaneGeometry(LW*3,RL),rm,0,0,-RL/2+18);road.rotation.x=-Math.PI/2;road.castShadow=false;
 v.add(plain,road,S3.hill(-26,-3,-72,24,13,'#4dbf68'),S3.hill(24,-3,-76,26,16,'#43b062'),S3.hill(0,-4,-84,30,11,'#58c874'));
 const deco=[];for(let i=0;i<26;i++){const s=i%2?1:-1,z=-i*3.1+8,x=s*(6.2+(i*17%23)/5);const d=i%5===4?S3.flower(x*.82,0,z,RAIN[i%12],2.4):i%3?S3.tree(x,0,z,1.5+i%4*.2,['#3fbf5f','#5fd06a','#ff9fc0'][i%3===1?0:i%4===2?2:1]):S3.pine(x,0,z,1.8);d.children.forEach(m=>m.receiveShadow=false);v.add(d);deco.push(d)}
 for(const[x,y,z,s]of[[-14,13,-60,4],[13,16,-66,5],[2,20,-70,4]])v.add(S3.cloud(x,y,z,s));
 const b=S3.bunny(v);v.add(b.g);v.key.target.position.set(0,0,-3);v.key.position.set(-7,15,8);v.key.shadow.camera.far=45;
 v.layout=a=>{const t=Math.tan(25*Math.PI/180),z=Math.max(7,4.5/(t*a));v.cam.position.set(0,3.6+z*.14,z);v.cam.lookAt(0,1.75,-8);v.camZ=z};
 return{v,b,scroll(ds){tx.offset.y+=ds/(RL/16);for(const d of deco){d.position.z+=ds;if(d.position.z>12)d.position.z-=26*3.1}}}}
function makeGates(v){const g=new S3.T.Group();const L_=LCOL.map((c,i)=>{const q=new S3.T.Group();q.position.x=(i-1)*LW;const m=mat(c,{roughness:.3});for(const s of[-1,1])q.add(mesh(cyl(.17,.2,2.3),m,s*1.12,1.15,0),ball(GOLD(),s*1.12,.08,0,[.32,.16,.32]));const bar=mesh(pill(.17,2.2),m,0,2.3,0);bar.rotation.z=Math.PI/2;const k=S3.clock(v,{color:c,scale:1.18});k.g.position.set(0,3.35,.1);q.add(bar,k.g);g.add(q);return{q,k}});g.visible=false;v.add(g);return{g,L:L_}}
function rabbit(){stopAll();stopVoice();const st=$('#stage');const R={lane:1,hearts:3,score:0,car:0,dur:[9,8.5,8,8,8][G.lvl],phase:'wait',paused:false,sp:9,x:0,boost:false};G.R=R;
 st.innerHTML=`<div class="hud"><div class="hearts" id="rH"></div><div class="tgt"><span>Bu saati bul:</span><span class="digi" id="rT">--:--</span><button class="btn" id="rSpk" aria-label="Saati dinle"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/></svg></button></div><div class="carrots" aria-label="Geçilen kapı">${GATE}<span id="rS">0</span></div><div class="carrots" aria-label="Havuç">${CARROT}<span id="rC">0</span></div><button class="btn" id="rP">Mola</button></div>
 <div class="scene run" id="run" aria-label="Üç şeritli yol. Şeride dokunarak tavşanı taşı."><div class="pz" id="pz" hidden>Mola</div></div>
 <div class="lanebtns"><button class="btn main" id="rL">◀ Sola</button><button class="btn sun" id="rF">Hızlan</button><button class="btn main" id="rR">Sağa ▶</button></div>${fbBlock}`;
 setMood($('#gMas'),'idle');const run=$('#run'),S=runScene(run),v=S.v,gt=makeGates(v),bn=S.b;R.v=v;
 const hearts=()=>$('#rH').innerHTML=[0,1,2].map(i=>heart(i<R.hearts)).join('');hearts();
 const move=l=>{R.lane=Math.max(0,Math.min(2,l))};R.move=move;
 const fbk=(t,c,mood)=>{const f=$('#gFb');f.textContent=t;f.className='fb '+c;setMood($('#gMas'),mood)};
 const cars=Array.from({length:7},()=>{const c=S3.carrot();c.scale.setScalar(1.25);c.visible=false;v.add(c);return c});
 const SLOW=-19;
 const spawn=()=>{const t=rndTime(G.lvl),times=shuffle(distractors(t,3));Object.assign(R,{t,times,phase:'run',boost:false});gt.g.visible=true;gt.g.position.z=-66;gt.L.forEach(({q,k},i)=>{k.set(times[i].h,times[i].m,true);q.visible=true;q.position.y=0;q.rotation.set(0,0,0);k.g.scale.setScalar(1.18)});
  let ln=Math.floor(Math.random()*3);cars.forEach((c,i)=>{if(i===4)ln=(ln+1+Math.floor(Math.random()*2))%3;c.position.set((ln-1)*LW,.9,-16-i*3.4);c.userData.l=ln;c.visible=true});
  $('#rT').textContent=label(t);speakTime(t.h,t.m)};R.spawn=spawn;
 const check=()=>{R.phase='out';const ok=same(R.times[R.lane],R.t);
  if(ok){R.score++;$('#rS').textContent=R.score;bn.jump=.8;beep(true);addStar();burst(v,(R.lane-1)*LW,2.4,.5,30,1.3);R.dur=Math.max(4.5,R.dur*.96);fbk(CLIPS.t_dogru,'ok','happy');speak(CLIPS.t_dogru)}
  else{R.hearts--;hearts();bn.hit=.8;beep(false);fbk(`Ah, yanlış kapı! Doğrusu ${label(R.t)}.`,'no','sad');speak(CLIPS.t_yanlis);const w=gt.L[R.lane].q;v.tw(600,k=>{w.rotation.x=-k*1.2;w.position.y=-k*.4});R.hold=1.6;R.phase='show';gt.L.forEach(({k},i)=>{if(same(R.times[i],R.t)){k.spin();v.tw(500,q=>k.g.scale.setScalar(1.18+.22*q),null,ease.back)}});
   if(R.hearts<=0){R.phase='over';G.to=setTimeout(()=>{const nb=saveBest(R.score);const n=R.score>=12?3:R.score>=6?2:R.score>=2?1:0;endScreen(`${R.score} kapı, ${R.car} havuç`,CLIPS['t_b'+n],n,nb)},2300)}}};
 let sp=9;
 v.tick(dt=>{if(R.paused)return false;const z=gt.g.position.z;let tg=20;
  if(R.phase==='run')tg=z<SLOW?24:R.boost?24:Math.abs(SLOW)/R.dur;else if(R.phase==='show'){tg=0;R.hold-=dt;if(R.hold<=0)R.phase='out'}else if(R.phase==='over')tg=0;else if(R.phase==='wait')tg=9;
  sp+=(tg-sp)*Math.min(1,dt*(tg<sp?7:4));const ds=sp*dt;S.scroll(ds);if(gt.g.visible)gt.g.position.z+=ds;
  R.x+=((R.lane-1)*LW-R.x)*Math.min(1,dt*10);bn.g.position.x=R.x;bn.g.rotation.y=((R.lane-1)*LW-R.x)*-.18;bn.run(R.phase==='show'||R.phase==='over'?dt*.3:dt,sp);
  for(const c of cars){if(!c.visible)continue;c.position.z+=ds;c.rotation.y+=dt*4;if(Math.abs(c.position.z)<.7&&Math.abs(c.position.x-R.x)<1){c.visible=false;R.car++;$('#rC').textContent=R.car;tone([[1000,.05],[1400,.07]]);if(R.car%10===0)addStar();burst(v,c.position.x,1,0,6,.6)}else if(c.position.z>8)c.visible=false}
  if(R.phase==='run'&&gt.g.position.z>=-.6)check();
  if(R.phase==='out'&&gt.g.position.z>v.camZ+2)spawn();
  return true});
 run.addEventListener('pointerdown',e=>{R.px=e.clientX});
 run.addEventListener('pointerup',e=>{if(R.paused)return;const dx=e.clientX-(R.px??e.clientX);if(Math.abs(dx)>30)move(R.lane+(dx>0?1:-1));else{const r=run.getBoundingClientRect();move(Math.floor((e.clientX-r.left)/r.width*3))}});
 $('#rL').onclick=()=>move(R.lane-1);$('#rR').onclick=()=>move(R.lane+1);R.fast=()=>{if(R.phase==='run')R.boost=true};$('#rF').onclick=R.fast;
 $('#rSpk').onclick=()=>R.t&&speakTime(R.t.h,R.t.m);
 const pause=()=>{R.paused=!R.paused;$('#pz').hidden=!R.paused;$('#rP').textContent=R.paused?'Devam':'Mola'};R.pause=pause;$('#rP').onclick=pause;
 spawn();$('.hud').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}
document.addEventListener('keydown',e=>{
 if(!$('#hatM').hidden){if(e.key==='Escape')closeHat();return}
 if(!$('#lesson').hidden){if(e.key==='Escape')closeLesson();return}
 if(G.R&&$('#run')){const k={ArrowLeft:()=>G.R.move(G.R.lane-1),ArrowRight:()=>G.R.move(G.R.lane+1),ArrowUp:()=>G.R.fast()}[e.key];if(k){k();e.preventDefault()}else if(e.key===' '&&e.target.tagName!=='BUTTON'){G.R.pause();e.preventDefault()}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.R&&!G.R.paused&&$('#run'))G.R.pause()});
addEventListener('hashchange',route);route();
window.SAAT={G,SC};
}
