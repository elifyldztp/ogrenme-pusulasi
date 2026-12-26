
const $=s=>document.getElementById(s),P=BOOK.pages,KEY='ara-tatil-'+BOOK.id,NS='http://www.w3.org/2000/svg';
let S={cur:0,p:{}};try{S=JSON.parse(localStorage.getItem(KEY))||S}catch(e){}
S.mute=false;/* ses her açılışta açık */
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const st=n=>S.p[n]||(S.p[n]={v:{},ink:[],star:0});
const norm=t=>t.toLocaleLowerCase('tr').replace(/[.,!?'’"]/g,'').replace(/[\s\-–]+/g,'-').replace(/^-|-$/g,'');
const right=(it,v)=>it.a.split('|').some(a=>norm(a)===norm(v||''));
const SH={daire:'<circle cx="25" cy="25" r="20" fill="#ef6358"/>',kare:'<rect x="6" y="6" width="38" height="38" fill="#b49ae8"/>','üçgen':'<path d="M25 5 46 44H4Z" fill="#62c6a0"/>'};
const face=o=>SH[o]?`<svg viewBox="0 0 50 50" stroke="#193751" stroke-width="2" aria-label="${o}">${SH[o]}</svg>`:o;
let pen=false,col='#1746a2',host=null,tt;
function toast(t,ms=1700){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),ms)}
/* bir sayfada puanlanan işler: [toplam, biten] */
function score(n){const v=st(n).v,g={};let all=0,ok=0;
 P[n].items.forEach((it,k)=>{
  if(it.k==='c'){g[it.g]=g[it.g]||0;if(it.ok&&v[k])g[it.g]=1}
  else if(it.k==='n'){const q='n'+it.g;g[q]=g[q]||{need:it.need,c:0};if(v[k])g[q].c++}
  else if(it.k==='m'){all+=it.a.length;ok+=Object.keys(v[k]||{}).length}
  else if((it.k==='i'||it.k==='p')&&it.a){all++;if(right(it,v[k]))ok++}});
 for(const q in g){all++;if(typeof g[q]==='object'?g[q].c===g[q].need:g[q])ok++}
 return[all,ok]}
function check(n,h,e,L){const[a,o]=score(n),s=st(n);if(a){const was=s.star;s.star=a===o?1:0;if(s.star&&!was){pirilti(e);party(L)}else if(o>(h._ok||0))good(e,L);h._ok=o;if(was!==s.star)star(n,h)}save();count()}
function star(n,h){const p=h.querySelector('.star path');if(p)p.setAttribute('fill',st(n).star?'#ffc42e':'#fff')}
function count(){const t=P.filter(p=>p.act).length,d=P.filter((p,n)=>p.act&&S.p[n]&&S.p[n].star).length;$('stars').textContent=`★ ${d} / ${t}`}
/* ---- sesler: dosya gerekmez, tarayıcı üretir ---- */
let AC=null;
function ac(){if(S.mute)return null;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function tone(f,at,d,type='triangle',vol=.16,to){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t0=a.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t0);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+d);
 g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.015);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g).connect(a.destination);o.start(t0);o.stop(t0+d+.02)}
function noise(d,type,f0,f1,vol){const a=ac();if(!a)return;const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;
 const s=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain(),t0=a.currentTime;s.buffer=b;q.type=type;q.frequency.setValueAtTime(f0,t0);q.frequency.exponentialRampToValueAtTime(f1,t0+d);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+d);s.connect(q).connect(g).connect(a.destination);s.start()}
const can=(f,at,d,v=.13)=>{tone(f,at,d,'sine',v);tone(f*2,at,d*.55,'sine',v*.22);tone(f*4,at,d*.2,'sine',v*.07)};
const SES={dogru(){can(784,0,.5);can(1175,.11,.8)},yanlis(){can(392,0,.45,.1);can(330,.2,.6,.09)},
 tebrik(){[523,659,784,1047].forEach((f,i)=>can(f,i*.14,.9,.1))},
 roket(){noise(1.1,'bandpass',260,1500,.07)},patla(){noise(.8,'lowpass',900,80,.16);[1568,2093,2637].forEach((f,i)=>can(f,.05+i*.07,.5,.025))},konfeti(){[1047,1319,1568,2093].forEach((f,i)=>can(f,i*.05,.4,.04))}};
/* ---- kadın sesi kayıtları (kitabın içinde) ---- */
const KONUS=new Audio();let konusT=0,bekle=-1,gecT=0;
const konusuyor=()=>!KONUS.paused&&!KONUS.ended,dinleYaz=()=>{$('say').textContent=konusuyor()&&KONUS.sayfa?'Durdur':'Dinle'};
let sonra=0;KONUS.addEventListener('ended',()=>{const f=sonra;sonra=0;if(f)f()});
function sus(){document.querySelectorAll('.hop.cal').forEach(b=>b.classList.remove('cal'));sonra=0;isik(0);clearTimeout(konusT);KONUS.pause();dinleYaz()}
function soyle(m,ms=0,sayfa=0){sus();const i=BOOK.key[m];if(i===undefined||(S.mute&&!sayfa))return;konusT=setTimeout(()=>{KONUS.src=BOOK.ses[i];KONUS.sayfa=sayfa;KONUS.play().catch(e=>{if(sayfa&&e.name==='NotAllowedError')bekle=S.cur})},ms)}
['play','pause','ended'].forEach(e=>KONUS.addEventListener(e,dinleYaz));
/* oku([[metin,yer]...]): kayıtları sırayla çalar; bitince f. Dokunarak istenen okuma "Ses kapalı" iken de çalışır, cevap adları çalışmaz */
let isikE=null;
function isik(r){if(isikE){isikE.remove();isikE=null}if(!r||!host)return;isikE=document.createElement('div');isikE.className='isik';isikE.style.cssText=`left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`;host.append(isikE)}
function oku(q,f,ist){sus();q=q.filter(x=>BOOK.key[x[0]]!==undefined);let i=0;const ileri=()=>{if(i>=q.length||(S.mute&&!ist)){sonra=0;isik(0);if(f)f();return}const[m,r]=q[i++];KONUS.src=BOOK.ses[BOOK.key[m]];KONUS.sayfa=0;isik(r);sonra=()=>{sonra=ileri;konusT=setTimeout(ileri,i<q.length?170:0)};
  KONUS.play().catch(e=>{if(e.name!=='AbortError'){sonra=0;isik(0)}})};ileri()}
const adlar=(L,f)=>S.mute?f&&f():oku((L||[]).map(m=>[m,0]),f);
/* ---- kutlama tuvali: konfeti, roket, havai fişek ---- */
const RENK=['#e5383b','#ffc42e','#2a9d3a','#0077d9','#d6278c','#7b2cbf','#ff7b00'],az=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let Q=[],raf=0,son=0;
function fx(...o){if(az())return;Q.push(...o);if(!raf){son=performance.now();raf=requestAnimationFrame(tick)}}
function tick(now){const c=$('fx'),w=innerWidth,h=innerHeight;if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;const g=c.getContext('2d'),dt=Math.min(.05,(now-son)/1000);son=now;g.clearRect(0,0,w,h);
 const P2=Q;Q=[];for(const p of P2){p.t+=dt;if(p.t<0){Q.push(p);continue}if(p.r==='roket'){const k=Math.min(1,p.t/p.s);if(!p.on){p.on=1;SES.roket()}const e=1-(1-k)*(1-k),y=h+60+(p.y-h-60)*e,x=p.x+Math.sin(k*3)*14;
    if(k>=1){SES.patla();patla(p.x+Math.sin(3)*14,p.y,p.n);continue}
    for(let i=0;i<2;i++)Q.push({r:'nokta',t:0,s:.5,x:x+(Math.random()-.5)*10,y:y+44,vx:(Math.random()-.5)*50,vy:90+Math.random()*60,c:i?'#ffb703':'#ff7b00',b:4,ag:0});roket(g,x,y,now);Q.push(p);continue}
  if(p.t>=p.s)continue;p.vx*=1-p.d*dt||1;p.vy=(p.vy*(1-p.d*dt)||p.vy)+p.ag*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>h+30)continue;
  g.globalAlpha=Math.min(1,(p.s-p.t)/p.s*2);g.fillStyle=p.c;if(p.r==='kagit'){g.save();g.translate(p.x,p.y);g.rotate(p.a+p.t*p.w);g.scale(1,Math.cos(p.t*p.w*1.3));g.fillRect(-6,-9,12,18);g.restore()}
  else if(p.r==='altin'){g.save();g.translate(p.x,p.y);g.rotate(p.a+p.t*p.w);const z=p.b*Math.min(1,p.t*9);g.drawImage(ALTIN,-z,-z,z*2,z*2);g.restore()}
  else if(p.r==='iz'){const m=.075;g.lineCap='round';g.strokeStyle=p.c;g.lineWidth=p.b;g.beginPath();g.moveTo(p.x-p.vx*m,p.y-p.vy*m);g.lineTo(p.x,p.y);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(p.x,p.y,p.b*.55,0,7);g.fill()}
  else if(p.r==='yildiz')yildiz(g,p.x,p.y,p.b);else{g.beginPath();g.arc(p.x,p.y,p.b,0,7);g.fill()}g.globalAlpha=1;Q.push(p)}
 raf=Q.length?requestAnimationFrame(tick):0;if(!raf)g.clearRect(0,0,w,h)}
function yildiz(g,x,y,b){g.beginPath();for(let i=0;i<10;i++){const r=i%2?b*.45:b,a=i*Math.PI/5-Math.PI/2;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill()}
function roket(g,x,y,now){g.save();g.translate(x,y);const f=26+Math.sin(now/40)*7;const yol=(c,...a)=>{g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=4)g.quadraticCurveTo(a[i],a[i+1],a[i+2],a[i+3]);g.closePath();g.fill()};
 yol('#ff7b00',-10,36,-14,46,0,40+f,14,46,10,36);yol('#ffd23f',-6,36,-7,44,0,34+f*.7,7,44,6,36);yol('#d62839',-14,10,-34,24,-28,42,-18,34,-12,34);yol('#d62839',14,10,34,24,28,42,18,34,12,34);
 yol('#f4f7fa',0,-44,24,-18,14,38,0,40,-14,38,-24,-18,0,-44);yol('#e5383b',0,-44,12,-32,15,-16,0,-12,-15,-16,-12,-32,0,-44);g.fillStyle='#193751';g.beginPath();g.arc(0,2,8.5,0,7);g.fill();g.fillStyle='#8fd3ff';g.beginPath();g.arc(0,2,6,0,7);g.fill();g.restore()}
function patla(x,y,n=70){const a=RENK[Math.random()*7|0],b=RENK[Math.random()*7|0],o=[];for(let i=0;i<n;i++){const q=i/n*Math.PI*2,v=(i%3?300:170)*(.85+Math.random()*.3);o.push(i%6?{r:'iz',t:0,s:1.3+Math.random()*.7,x,y,vx:Math.cos(q)*v*1.15,vy:Math.sin(q)*v*1.15,c:i%2?a:b,b:4.5,d:1.5,ag:120}:{r:'altin',a:q,w:4,t:0,s:1.5+Math.random()*.6,x,y,vx:Math.cos(q)*v,vy:Math.sin(q)*v,c:i%2?a:b,b:15,d:1.5,ag:110})}fx(...o)}
function konfeti(){SES.konfeti();const w=innerWidth,h=innerHeight,o=[];for(let i=0;i<120;i++){const s=i%2;o.push({r:'kagit',t:-Math.random()*.25,s:3.4,x:s?w+5:-5,y:h*.75,vx:(s?-1:1)*(120+Math.random()*w*.75),vy:-(380+Math.random()*h*.75),c:RENK[i%7],a:Math.random()*6,w:3+Math.random()*5,d:.7,ag:620})}fx(...o)}
function roketler(k){const w=innerWidth,h=innerHeight;for(let i=0;i<k;i++)fx({r:'roket',t:-i*.75,s:1.15,x:w*(k===1?.5:.18+.64*((i*.618+.2)%1)),y:h*(.24+.16*((i*.37)%1)),n:k===1?110:70})}
const YOL='M50 5c3 0 5 2 6.500 5l10 20.500 22.500 3.300c6.500 1 9 8 4.300 12.500L77 62l3.900 22.300c1 6.500-5.500 11-11.200 8L50 81.800 30.300 92.300c-5.700 3-12.200-1.500-11.200-8L23 62 6.700 46.300C2 41.800 4.500 34.800 11 33.800l22.500-3.300L43.500 10C45 7 47 5 50 5z';
const YSVG=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200"><defs><linearGradient id="g" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff3a3"/><stop offset=".45" stop-color="#ffc928"/><stop offset="1" stop-color="#f28a00"/></linearGradient></defs><path d="${YOL}" fill="url(#g)" stroke="#d97700" stroke-width="3"/><path d="M47 14c-6 11-9 19-13 21-6 3-13 2-20 5" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/></svg>`;
const ALTIN=new Image();ALTIN.src='data:image/svg+xml,'+encodeURIComponent(YSVG);
const orta=e=>{const c=e.getBoundingClientRect();return[c.left+c.width/2,c.top+c.height/2,Math.max(c.width,c.height)]};
/* doğru cevap: cevap zıplar, ışık halkası, altın yıldızlar ve ışık izleri */
const pirilti=e=>{if(!e||az())return;const[x,y,b]=orta(e),o=[];
 e.classList.remove('sev');void e.offsetWidth;e.classList.add('sev');setTimeout(()=>e.classList.remove('sev'),700);
 for(let i=0;i<2;i++){const h=document.createElement('div');h.className='halka';h.style.cssText=`left:${x}px;top:${y}px;width:${b}px;height:${b}px;animation-delay:${i*.13}s`;document.body.append(h);setTimeout(()=>h.remove(),1000)}
 for(let i=0;i<11;i++){const q=-Math.PI*(.08+.84*i/10),v=300+Math.random()*190;o.push({r:'altin',t:-Math.random()*.08,s:1.25+Math.random()*.4,x,y,vx:Math.cos(q)*v,vy:Math.sin(q)*v-90,b:11+Math.random()*13,a:Math.random()*6,w:(Math.random()-.5)*9,d:.9,ag:900})}
 for(let i=0;i<18;i++){const q=i/18*Math.PI*2,v=330+Math.random()*160;o.push({r:'iz',t:0,s:.55+Math.random()*.2,x,y,vx:Math.cos(q)*v,vy:Math.sin(q)*v,c:RENK[i%7],b:4,d:3.2,ag:0})}fx(...o)};
const KAR=['tilki','penguen','kedi','kardanadam'];let kn=Math.random()*4|0,masT=0,sahT=0;
/* karakter köşeden çıkar, konuşma balonuyla över */
function maskot(m,e){const k=$('mas'),sag=e?orta(e)[0]<innerWidth/2:kn%2;clearTimeout(masT);k.className='';void k.offsetWidth;k.querySelector('img').src=BOOK.kar[KAR[kn++%4]];k.querySelector('b').textContent=m;k.style.bottom=innerHeight-$('scroll').getBoundingClientRect().bottom+'px';k.className='on '+(sag?'sag':'sol');masT=setTimeout(()=>k.className='',2100)}
/* sayfa bitti: gece sahnesi, üç altın yıldız, dans eden karakter, balonlar */
function sahne(m,ms){const s=$('sah'),r=$('scroll').getBoundingClientRect();clearTimeout(sahT);$('mas').className='';$('toast').classList.remove('on');s.style.top=r.top+'px';s.style.height=r.height+'px';
 s.innerHTML='<i class="isin"></i>'+(az()?'':[8,20,33,67,80,92].map((x,i)=>`<img class="bal" src="${BOOK.kar.balon}" alt="" style="left:${x}%;filter:hue-rotate(${i*61}deg);animation-delay:${(i*.37)%1.3}s;width:${46+i%3*14}px">`).join(''))+`<div class="ort"><div class="uc">${YSVG.repeat(3)}</div><img class="dans" src="${BOOK.kar[KAR[kn++%4]]}" alt=""><b></b></div>`;
 s.querySelector('b').textContent=m;s.className='on';sahT=setTimeout(sahneKapa,ms)}
function sahneKapa(){clearTimeout(sahT);$('sah').className='';$('mas').className=''}
document.addEventListener('pointerdown',e=>{const n=bekle;bekle=-1;if(n===S.cur&&n>=0&&!S.mute&&e.target.closest('#scroll'))soyle(P[n].say,0,1)},true);
/* sayfa bitince: kutlama ve ses tamamlanınca sonraki sayfa */
function gecDur(){clearTimeout(gecT);gecT=0;$('next').classList.remove('gec')}
function gec(){gecDur();const n=S.cur;if(!P[n+1]||P[n+1].gate)return;$('next').classList.add('gec');
 const bak=()=>{if(S.cur!==n||!st(n).star||$('dr').open||$('dm').open){gecDur();return}if(konusuyor()||sonra){gecT=setTimeout(bak,300);return}go(n+1)};gecT=setTimeout(bak,az()?3000:5000)}
let sira=0;
function party(L){const hepsi=P.every((p,n)=>!p.act||(S.p[n]&&S.p[n].star)),m=hepsi?'Tebrikler! Bütün kitabı bitirdin!':['Harika! Sayfayı bitirdin!','Aferin sana!','Tebrikler, çok güzel!','Süpersin!'][Math.random()*4|0];sahne(m,hepsi?9000:4700);SES.tebrik();adlar(L,()=>soyle(m,L&&L.length?250:750));if(!hepsi)gec();
 if(az())return;if(hepsi){konfeti();roketler(7)}else[()=>{roketler(2);setTimeout(konfeti,1500)},()=>{konfeti();roketler(2)},()=>roketler(4)][sira++%3]()}
function good(e,L){const m=['Doğru!','Aferin!','Çok iyi!','Harika!'][Math.random()*4|0];SES.dogru();pirilti(e);maskot(m,e);adlar(L,()=>soyle(m,L&&L.length?200:350))}
let yan=0;function bad(e,L){$('mas').className='';SES.yanlis();e.classList.remove('no');void e.offsetWidth;e.classList.add('no');const m=yan++%2?'Bir daha deneyelim.':'Tekrar dene, yapabilirsin.';toast(m,2000);adlar(L,()=>soyle(m,L&&L.length?200:450));setTimeout(()=>{if(e.tagName==='BUTTON')e.classList.remove('no')},900)}
function place(e,r){e.classList.add('it');e.style.cssText+=`;left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`;return e}
const HOP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.200v5.600h3.800L12 19.300V4.700L6.800 9.200Z" fill="#fff"/><path d="M15 8.800a4.500 4.500 0 0 1 0 6.400M17.600 6.200a8.200 8.200 0 0 1 0 11.600" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
const SAY=['bir','iki','üç','dört','beş'],ISIM={'+':'artı','−':'eksi'};
function draw(n,h){
 const pg=P[n],s=st(n),v=s.v;h.innerHTML='';h.className='pg';h._ok=score(n)[1];
 const im=new Image;im.src=pg.img;im.alt=n&&pg.say||(n?'Sayfa '+n:'Kapak');h.append(im);
 const cv=document.createElement('canvas');h.append(cv);ink(n,cv);
 const btn=(r,c,l)=>{const b=document.createElement('button');b.className=c;b.setAttribute('aria-label',l);h.append(place(b,r));return b};
 const inputs=[];
 (pg.sp||[]).forEach(x=>{const b=btn(x.r,'sp','Dinle: '+x.q.join(' '));b.onclick=()=>oku(x.q.map(m=>[m,x.r]),0,1)});
 pg.items.forEach((it,k)=>{
  if(it.k==='c'){const b=btn(it.r,'c',it.l||'seçenek');if(it.ok&&v[k])b.classList.add('ok');const L=it.l?[it.l]:[];
   b.onclick=()=>{if(it.ok){if(v[k]){adlar(L);return}v[k]=1;b.classList.add('ok');check(n,h,b,L)}else if(!pg.items.some((x,j)=>x.k==='c'&&x.g===it.g&&x.ok&&v[j]))bad(b,L);else adlar(L)}}
  if(it.k==='n'){const b=btn(it.r,'n '+it.s,'boya');b.classList.toggle('on',!!v[k]);b.setAttribute('aria-pressed',!!v[k]);
   b.onclick=()=>{v[k]=v[k]?0:1;if(v[k]&&pg.items.filter((x,j)=>x.k==='n'&&x.g===it.g&&v[j]).length>it.need){v[k]=0;bad(b);return}b.classList.toggle('on',!!v[k]);b.setAttribute('aria-pressed',!!v[k]);if(v[k])tone(700,0,.08,'sine',.12,900);const c=pg.items.filter((x,j)=>x.k==='n'&&x.g===it.g&&v[j]).length,L=c&&v[k]?[SAY[c-1]]:[];if(L.length&&c<it.need)adlar(L);check(n,h,b,L)}}
  if(it.k==='p'){const b=btn(it.r,'p','seç');const show=()=>{b.innerHTML=v[k]?face(v[k]):'';b.classList.toggle('ok',right(it,v[k]))};show();
   b.onclick=()=>{$('opts').innerHTML='';it.o.forEach(o=>{const x=document.createElement('button');x.innerHTML=face(o);x.setAttribute('aria-label',o);
     x.onclick=()=>{$('dp').close();v[k]=o;show();const L=[ISIM[o]||o];if(!right(it,o)){bad(b,L);setTimeout(()=>{if(v[k]===o){delete v[k];show();save()}},1000)}check(n,h,b,L)};$('opts').append(x)});$('dp').showModal()}}
  if(it.k==='i'||it.k==='t'){const e=document.createElement(it.k==='t'?'textarea':'input');e.className='i'+(it.r[2]>.2?' w':'');e.value=v[k]||'';e.autocomplete='off';e.spellcheck=false;
   e.setAttribute('aria-label',it.l||'cevabını yaz');if(it.num)e.inputMode='numeric';if(it.m)e.maxLength=it.m;
   const H=it.r[3]*141.43;e.style.fontSize=(it.k==='t'?2.9:Math.min(H*.68,it.r[2]>.2?3.3:it.r[2]*100*.5,6.4))+'cqw';if(it.k==='t')e.style.lineHeight=H/it.lines+'cqw';
   h.append(place(e,it.r));if(it.k==='i')inputs.push(e);
   const mark=()=>{e.classList.toggle('ok',!!it.a&&right(it,e.value));if(e.classList.contains('ok'))e.classList.remove('no')};mark();
   e.oninput=()=>{v[k]=e.value;e.classList.remove('no');mark();if(it.a){
      if(e.classList.contains('ok')){const q=inputs[inputs.indexOf(e)+1];if(q&&it.r[2]<=.2&&!q.value)q.focus({preventScroll:false})}
      else if(it.r[2]<=.2&&e.value.trim().length>=it.a.split('|')[0].length){bad(e);const old=e.value;setTimeout(()=>{if(e.value===old){e.value='';delete v[k];e.classList.remove('no');save()}},1000)}check(n,h,e,it.y)}else save()};
   e.onchange=()=>{if(it.a&&e.value.trim()&&!e.classList.contains('ok')&&!e.classList.contains('no'))bad(e)};
   e.onkeydown=q=>{if(q.key==='Enter'&&it.k==='i'){q.preventDefault();const x=inputs[inputs.indexOf(e)+1];x?x.focus():e.blur()}}}
  if(it.k==='m')match(n,h,it,k,btn)});
 (pg.rw||[]).forEach(x=>{const b=document.createElement('button');b.className='hop';b.setAttribute('aria-label','Soruyu dinle');b.style.left=x.c[0]*100+'%';b.style.top=x.c[1]*100+'%';b.innerHTML=HOP;h.append(b);
  b.onclick=()=>{if(b.classList.contains('cal')){sus();return}oku(x.q,()=>b.classList.remove('cal'),1);b.classList.add('cal')}});
 if(pg.act){const b=btn(BOOK.star,'star','Bitirdim yıldızı');b.innerHTML='<svg viewBox="-12 -12 24 24"><path d="M0-10.5 3-3.6 10.2-3.2 4.7 1.6 6.4 8.8 0 5-6.4 8.8-4.7 1.6-10.2-3.2-3-3.6Z" stroke="#193751" stroke-width=".7" stroke-linejoin="round"/></svg>';star(n,h);
  b.onclick=()=>{const[a,o]=score(n);if(a){if(a>o)toast(`${a-o} soru daha var`);return}s.star=s.star?0:1;if(s.star)party();star(n,h);save();count()}}
 if(pg.gate){const g=document.createElement('div');g.className='gate';g.innerHTML='<h2>Tebrikler, kitabın sonuna geldin!</h2><p>Bu sayfa öğretmenler ve aileler içindir. Cevap anahtarını gösterir.</p><button class="b go">Cevap anahtarını aç</button>';g.querySelector('button').onclick=()=>g.remove();h.append(g)}
}
function match(n,h,it,k,btn){
 const s=st(n),d=s.v[k]=s.v[k]||{},svg=document.createElementNS(NS,'svg');svg.setAttribute('class','ln');svg.setAttribute('viewBox','0 0 1000 1414');h.append(svg);
 const X=q=>q[0]*1000,Y=q=>q[1]*1414.3,L=[],R=[];let sel=null,live=null,moved=false;
 const line=(a,b,c)=>{const l=document.createElementNS(NS,'line');l.setAttribute('x1',a[0]);l.setAttribute('y1',a[1]);l.setAttribute('x2',b[0]);l.setAttribute('y2',b[1]);l.setAttribute('stroke',c);l.setAttribute('stroke-width',7);l.setAttribute('stroke-linecap','round');svg.append(l);return l};
 const fin=i=>{line([X(it.ld[i]),Y(it.ld[i])],[X(it.rd[it.a[i]]),Y(it.rd[it.a[i]])],'#1f8f4e');L[i].classList.add('ok');R[it.a[i]].classList.add('ok')};
 const pick=x=>{if(sel)sel.b.classList.remove('sel');sel=x;if(x)x.b.classList.add('sel')};
 const join=(a,b)=>{const l=a.side?b:a,r=a.side?a:b;pick(null);if(it.a[l.i]===r.i){d[l.i]=1;fin(l.i);check(n,h,b.b,cift(l.i,r.i))}else bad(b.b,(it.t||[[],[]])[b.side][b.i])};
 const cift=(i,j)=>{const a=it.t?it.t[0][i]:[],b=it.t?it.t[1][j]:[];return a.join()===b.join()?a:[...a,...b]};
 const free=o=>!o.b.classList.contains('ok');
 [[it.l,L,0],[it.r,R,1]].forEach(([rs,A,side])=>rs.forEach((r,i)=>{const b=btn(r,'m',(side?'sağ ':'sol ')+(i+1)),o={b,i,side};A.push(b);b._o=o;b.style.touchAction='none';
  const T=it.t?it.t[side][i]:[];if(T.length)b.setAttribute('aria-label',T.join(' '));
  b.onclick=()=>{if(moved){moved=false;return}if(!free(o)){adlar(T);return}if(sel&&sel.side!==side)join(sel,o);else{pick(sel&&sel.b===b?null:o);adlar(T)}};
  b.onpointerdown=e=>{if(!free(o))return;moved=false;const c=h.getBoundingClientRect(),p=side?it.rd[i]:it.ld[i],x0=e.clientX,y0=e.clientY;
   const mv=q=>{if(!moved&&Math.hypot(q.clientX-x0,q.clientY-y0)<12)return;moved=true;if(live)live.remove();live=line([X(p),Y(p)],[(q.clientX-c.left)/c.width*1000,(q.clientY-c.top)/c.height*1414.3],'#ffb703')};
   const up=q=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(live){live.remove();live=null}
    if(moved&&q.type==='pointerup'){const t=document.elementFromPoint(q.clientX,q.clientY),z=t&&t.closest&&t.closest('.m');if(z&&z._o&&z._o.side!==side&&free(z._o))join(o,z._o);setTimeout(()=>moved=false,0)}};
   addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}}));
 Object.keys(d).forEach(i=>fin(+i))}
function ink(n,cv){const s=st(n),paint=()=>{const w=cv.clientWidth,q=Math.min(2,devicePixelRatio||1);if(!w)return;cv.width=w*q;cv.height=cv.clientHeight*q;const g=cv.getContext('2d');g.lineCap=g.lineJoin='round';
  s.ink.forEach(k=>{g.strokeStyle=k.c;g.lineWidth=cv.width*.0085;g.beginPath();for(let i=0;i<k.p.length;i+=2){const x=k.p[i]*cv.width/1000,y=k.p[i+1]*cv.width/1000;i?g.lineTo(x,y):g.moveTo(x,y)}if(k.p.length===2)g.lineTo(k.p[0]*cv.width/1000+.1,k.p[1]*cv.width/1000);g.stroke()})};
 cv.paint=paint;new ResizeObserver(paint).observe(cv);let k=null;
 const at=e=>{const c=cv.getBoundingClientRect();return[Math.round((e.clientX-c.left)/c.width*1000),Math.round((e.clientY-c.top)/c.width*1000)]};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);k={c:col,p:at(e)};s.ink.push(k);paint()};
 cv.onpointermove=e=>{if(!k)return;const p=at(e),l=k.p.length;if(Math.hypot(p[0]-k.p[l-2],p[1]-k.p[l-1])>2){k.p.push(...p);paint()}};
 cv.onpointerup=cv.onpointercancel=()=>{k=null;save()}}
function setPen(on){pen=on;$('pen').setAttribute('aria-pressed',on);$('pens').classList.toggle('on',on);const c=host.querySelector('canvas');if(c)c.classList.toggle('on',on)}
function go(n){n=Math.max(0,Math.min(P.length-1,n));S.cur=n;save();sus();gecDur();sahneKapa();bekle=-1;host=document.createElement('div');$('scroll').replaceChildren(host);if(P[n+1])new Image().src=P[n+1].img;draw(n,host);$('scroll').scrollTop=0;
 $('toast').classList.remove('on');$('no').textContent=P[n].gate?'Son':n?`${n} / ${P.filter(p=>p.act).length}`:'Kapak';$('prev').disabled=!n;$('next').disabled=n===P.length-1;$('say').style.visibility=P[n].say&&!P[n].gate?'':'hidden';setPen(!!P[n].pen);count();if(P[n].say&&!P[n].gate&&!S.mute)soyle(P[n].say,700,1)}
$('prev').onclick=()=>go(S.cur-1);$('next').onclick=()=>go(S.cur+1);$('pen').onclick=()=>setPen(!pen);
const sesYaz=()=>{$('ses').setAttribute('aria-pressed',!S.mute);$('ses').textContent=S.mute?'Ses kapalı':'Ses açık'};sesYaz();$('ses').onclick=()=>{S.mute=!S.mute;save();sesYaz();if(S.mute)sus();else{SES.dogru();if(P[S.cur].say&&!P[S.cur].gate)soyle(P[S.cur].say,600,1)}};
$('zoom').onclick=()=>{const b=document.body.classList.toggle('big');$('zoom').setAttribute('aria-pressed',b)};
$('say').onclick=()=>{if(konusuyor()&&KONUS.sayfa)sus();else soyle(P[S.cur].say,0,1)};

[['#1746a2','mavi'],['#193751','siyah'],['#e5383b','kırmızı'],['#2a9d3a','yeşil'],['#ffc42e','sarı'],['#8d5524','kahverengi']].forEach(([c,l])=>{const b=document.createElement('button');b.className='pc';b.style.background=c;b.setAttribute('aria-label',l+' kalem');b.setAttribute('aria-pressed',c===col);b.onclick=()=>{col=c;document.querySelectorAll('.pc').forEach(x=>x.setAttribute('aria-pressed',x===b))};$('pens').append(b)});
[['Geri al',s=>s.ink.pop()],['Çizimi sil',s=>s.ink.length=0]].forEach(([l,f])=>{const b=document.createElement('button');b.className='b';b.textContent=l;b.onclick=()=>{f(st(S.cur));save();host.querySelector('canvas').paint()};$('pens').append(b)});
$('menu').onclick=()=>{$('grid').innerHTML='';P.forEach((p,n)=>{const b=document.createElement('button');b.textContent=n?(p.gate?'Son':n):'Kapak';if(S.p[n]&&S.p[n].star){b.className='d';b.textContent='★ '+n}if(n===S.cur)b.setAttribute('aria-current','page');b.onclick=()=>{$('dm').close();go(n)};$('grid').append(b)});$('dm').showModal()};
$('dmx').onclick=()=>$('dm').close();$('reset').onclick=()=>{$('dm').close();$('dr').showModal()};$('rno').onclick=()=>$('dr').close();$('ryes').onclick=()=>{S={cur:0,p:{},mute:S.mute};$('dr').close();go(0);if(!S.mute)karsila().catch(()=>{})};
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName)||document.querySelector('dialog[open]'))return;if(e.key==='ArrowRight')go(S.cur+1);if(e.key==='ArrowLeft')go(S.cur-1)});
/* açılış: karşılama + konfeti; tarayıcı sesi engellerse büyük "Başla" düğmesi */
function karsila(){const n=S.cur,ilk=!n;sus();KONUS.src=BOOK.ses[BOOK.key[ilk?P[0].say:BOOK.tekrar]];KONUS.sayfa=1;
 if(!ilk&&P[n].say&&!P[n].gate)sonra=()=>soyle(P[n].say,300,1);
 return KONUS.play().then(()=>{$('bas').hidden=true;if(!az()){konfeti();if(ilk)roketler(3)}})}
go(S.cur||0);sus();$('basla').textContent=S.cur?'▶ Devam et':'▶ Başla';
$('basla').onclick=()=>{$('bas').hidden=true;ac();karsila().catch(()=>{})};
karsila().catch(e=>{if(e.name==='NotAllowedError'){sus();$('bas').hidden=false;$('basla').focus()}});
