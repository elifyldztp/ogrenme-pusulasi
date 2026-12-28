// Telefon Numaramı Öğreniyorum – 3D sesli telefon (Three.js ile kodla çizildi)
// Hazırlayan: Elif Yıldıztepe
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const $ = id => document.getElementById(id);
const TUSLAR = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
const AD = { '0': 'Sıfır', '1': 'Bir', '2': 'İki', '3': 'Üç', '4': 'Dört', '5': 'Beş', '6': 'Altı', '7': 'Yedi', '8': 'Sekiz', '9': 'Dokuz', '*': 'Yıldız', '#': 'Kare' };
const ORNEK = '05551234567';

// ---------------- Ses ----------------
// Oyunun kendi seslendirmesi (Gemini ile hazırlandı): ./ses/<anahtar>.mp3 — yoksa tarayıcının sesi kullanılır
const SES_DOSYA = {"Tuşlara dokun, rakamları dinle.": "d2ab19e03abc", "Karttaki numarayı sırayla çevir.": "18791368f9bd", "Acil durumda yüz on ikiyi ararız.": "bee6060f9af0", "Haydi birlikte çevirelim.": "64addf547016", "Bir daha bak.": "c067133d3325", "Aferin!": "270541a9706a", "Yüz on iki yalnızca gerçek acil durumlarda aranır.": "dfd77c91c00a", "Tebrikler!": "cb26aa869ad1", "Bütün numarayı ezberledin!": "990e69363723", "Alo!": "c90e32d1e617", "Aferin, numarayı doğru çevirdin!": "e70677254754", "Merhaba!": "8af22540a3ae", "Haydi telefon numaranı birlikte çevirelim.": "522c170938b0", "Sıfır": "277f0979905b", "Bir": "bd93f256f3f6", "İki": "6394210ce21a", "Üç": "f80c815b1a2e", "Dört": "c8625ac7dfe6", "Beş": "7d15c9424d44", "Altı": "15074004ce88", "Yedi": "51f9f22e4bb0", "Sekiz": "613fba760d39", "Dokuz": "02d0de666044", "Yıldız": "d37cda16d023", "Kare": "1a17cc4d0e22", "Şimdi bütün rakamlar saklandı.": "89bd1af1a9cd", "Numaranı ezberden çevir.": "03dfb979e08c", "Kartta bazı rakamlar saklandı.": "b871ddf34a46", "Hatırlamaya çalış.": "de55d970ca6e"};
const sesCalar = new Audio(); sesCalar.preload = 'auto'; let sesNesil = 0, kendiSesYok = false;
const parcala = s => String(s).split(/(?<=[.!?…:;])\s+/).map(x => x.trim()).filter(Boolean);
function kayitCal(dosya, n) { return new Promise(ok => { if (n !== sesNesil) return ok(false); sesCalar.src = 'ses/' + dosya + '.mp3'; const son = v => { sesCalar.onended = sesCalar.onerror = null; ok(v); }; sesCalar.onended = () => son(true); sesCalar.onerror = () => son('yok'); const p = sesCalar.play(); if (p && p.catch) p.catch(() => son(false)); }); }
let sesAcik = true;
async function soyle(metin, hiz = 0.9) {
  if (!sesAcik) return bekle(300);
  const n = ++sesNesil; try { sesCalar.pause(); } catch (_) {} try { speechSynthesis.cancel(); } catch (_) {}
  const parca = parcala(metin), dosya = parca.map(p => SES_DOSYA[p]);
  if (!kendiSesYok && location.protocol !== 'file:' && dosya.every(Boolean)) {
    let hepsi = true;
    for (const d of dosya) { const ok = await kayitCal(d, n); if (n !== sesNesil) return; if (ok !== true) { hepsi = false; if (ok === 'yok') kendiSesYok = true; break; } }
    if (hepsi) return;
  }
  return tarayiciSoyle(metin, hiz);
}
function tarayiciSoyle(metin, hiz = 0.9) {
  return new Promise(ok => {
    if (!sesAcik || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return setTimeout(ok, 300);
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(metin); u.lang = 'tr-TR'; u.rate = hiz;
      try { const v = speechSynthesis.getVoices().find(v => /^tr/i.test(v.lang)); if (v) u.voice = v; } catch (_) {}
      let bitti = false; const son = () => { if (!bitti) { bitti = true; ok(); } };
      u.onend = son; u.onerror = son; setTimeout(son, 600 + metin.length * 110);
      speechSynthesis.speak(u);
    } catch (_) { ok(); }
  });
}
let ac = null;
function ses() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {} } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
function ton(fs, sure, ses0 = 0.12, gecikme = 0, tip = 'sine') {
  const c = ses(); if (!c || !sesAcik) return;
  const t = c.currentTime + gecikme, g = c.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ses0, t + 0.015); g.gain.setValueAtTime(ses0, t + sure - 0.04); g.gain.linearRampToValueAtTime(0, t + sure);
  g.connect(c.destination);
  for (const f of fs) { const o = c.createOscillator(); o.type = tip; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + sure + 0.02); }
}
const DTMF = { '1': [697, 1209], '2': [697, 1336], '3': [697, 1477], '4': [770, 1209], '5': [770, 1336], '6': [770, 1477], '7': [852, 1209], '8': [852, 1336], '9': [852, 1477], '*': [941, 1209], '0': [941, 1336], '#': [941, 1477] };
const tusSesi = k => ton(DTMF[k], 0.16, 0.09);
const dogruSesi = () => { ton([880], 0.1, 0.1, 0); ton([1320], 0.16, 0.1, 0.09); };
const yanlisSesi = () => ton([196, 207], 0.28, 0.08, 0, 'triangle');
const caliyor = () => { for (let i = 0; i < 2; i++) ton([450], 0.9, 0.08, i * 1.6); };
const zil = () => { for (let i = 0; i < 6; i++) { ton([1300], 0.05, 0.07, i * 0.09, 'square'); ton([1500], 0.05, 0.05, i * 0.09 + 0.045, 'square'); } };

// ---------------- Numaralar (yalnızca bu cihazda) ----------------
const ANAHTAR = 'pusula-telefon-numaralari';
const VARSAYILAN = [{ ad: 'Benim numaram', no: '' }, { ad: 'Annemin numarası', no: '' }, { ad: 'Babamın numarası', no: '' }];
let kisiler = VARSAYILAN.map(x => ({ ...x })), hatirla = false;
try { const k = JSON.parse(localStorage.getItem(ANAHTAR) || 'null'); if (k && Array.isArray(k.kisiler)) { kisiler = VARSAYILAN.map((v, i) => ({ ad: (k.kisiler[i] && k.kisiler[i].ad) || v.ad, no: String((k.kisiler[i] && k.kisiler[i].no) || '').replace(/\D/g, '').slice(0, 15) })); hatirla = true; } } catch (_) {}
function kaydet() { try { if (hatirla) localStorage.setItem(ANAHTAR, JSON.stringify({ kisiler })); else localStorage.removeItem(ANAHTAR); } catch (_) {} }
let secili = 0;
const dolu = () => kisiler.map((k, i) => ({ ...k, i })).filter(k => k.no.length >= 3);
function gruplar(no) {
  if (/^0\d{10}$/.test(no)) return [no.slice(0, 1), no.slice(1, 4), no.slice(4, 7), no.slice(7, 9), no.slice(9)];
  if (/^\d{10}$/.test(no)) return [no.slice(0, 3), no.slice(3, 6), no.slice(6, 8), no.slice(8)];
  const g = []; let i = 0; while (i < no.length) { const n = no.length - i === 4 ? 2 : Math.min(3, no.length - i); g.push(no.slice(i, i + n)); i += n; } return g;
}

// ---------------- 3D sahne ----------------
const tuval = $('sahne');
let renderer = null, sahne, kamera, telefon, ahize, kordon, kordonMalz, tusNesneleri = [], ucDVar = true;
const KIRMIZI = new THREE.Color('#a90f0b');
function ahsapDoku() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 1024, 0); grd.addColorStop(0, '#a8774c'); grd.addColorStop(.5, '#b8875a'); grd.addColorStop(1, '#a06f45');
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 1024);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) { const y = r() * 1024, a = 0.03 + r() * 0.08; g.strokeStyle = `rgba(${70 + r() * 40},${40 + r() * 25},${20},${a})`; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin(x / (90 + r() * 60) + i) * (4 + r() * 8)); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = r() * 1024, y = r() * 1024; const rg = g.createRadialGradient(x, y, 2, x, y, 30 + r() * 30); rg.addColorStop(0, 'rgba(70,40,20,.35)'); rg.addColorStop(1, 'rgba(70,40,20,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 60, 18, 0, 0, 7); g.fill(); }
  for (let x = 0; x < 1024; x += 205) { g.fillStyle = 'rgba(40,22,10,.35)'; g.fillRect(x, 0, 3, 1024); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function tusYazisi(k) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#c2271f'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${k === '*' ? 230 : k === '#' ? 170 : 175}px "Arial Rounded MT Bold","Nunito","Baloo 2",Arial,sans-serif`;
  g.shadowColor = 'rgba(255,255,255,.7)'; g.shadowOffsetY = 3; g.fillText(k, 128, k === '*' ? 160 : 136);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// Spiral telefon kablosu
class KordonEgrisi extends THREE.Curve {
  constructor(yol, tur, yaricap) { super(); this.yol = yol; this.tur = tur; this.r = yaricap; }
  getPoint(t, hedef = new THREE.Vector3()) {
    const p = this.yol.getPointAt(t), tan = this.yol.getTangentAt(t).normalize();
    const yuk = Math.abs(tan.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const n1 = new THREE.Vector3().crossVectors(tan, yuk).normalize(), n2 = new THREE.Vector3().crossVectors(tan, n1).normalize();
    const a = t * this.tur * Math.PI * 2, uc = Math.min(1, t * 14, (1 - t) * 14);
    return hedef.copy(p).addScaledVector(n1, Math.cos(a) * this.r * uc).addScaledVector(n2, Math.sin(a) * this.r * uc);
  }
}
const AHIZE_YER = new THREE.Vector3(0, 1.2, -0.47);
function kordonuCiz() {
  if (!sahne) return;
  const ucA = new THREE.Vector3(-0.98, 0.08, 0).applyMatrix4(ahize.matrixWorld);
  const ucB = new THREE.Vector3(-1.13, 0.32, 0.05);
  const orta1 = new THREE.Vector3(-1.55, 0.25, 0.25), orta2 = new THREE.Vector3(-1.5, 0.06, 0.55);
  const yol = new THREE.CatmullRomCurve3([ucA, new THREE.Vector3().lerpVectors(ucA, orta1, 0.5).add(new THREE.Vector3(-0.15, -0.1, 0.1)), orta1, orta2, new THREE.Vector3(-1.32, 0.05, 0.42), ucB]);
  const g = new THREE.TubeGeometry(new KordonEgrisi(yol, 42, 0.045), 900, 0.013, 6, false);
  if (kordon) { kordon.geometry.dispose(); kordon.geometry = g; } else { kordon = new THREE.Mesh(g, kordonMalz); kordon.castShadow = true; sahne.add(kordon); }
}
function sahneKur() {
  try { renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' }); } catch (_) { return false; }
  if (!renderer.getContext()) return false;
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  sahne = new THREE.Scene(); sahne.background = new THREE.Color('#3a2516'); sahne.fog = new THREE.Fog('#3a2516', 9, 18);
  const pm = new THREE.PMREMGenerator(renderer); sahne.environment = pm.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  kamera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  sahne.add(new THREE.HemisphereLight('#fff4e6', '#5a3a22', 0.55));
  const gunes = new THREE.DirectionalLight('#fff1dc', 2.1); gunes.position.set(2.6, 5.5, 3.2); gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.camera.left = -3; gunes.shadow.camera.right = 3; gunes.shadow.camera.top = 3; gunes.shadow.camera.bottom = -3; gunes.shadow.bias = -0.0004; gunes.shadow.radius = 5; sahne.add(gunes);
  const dolgu = new THREE.DirectionalLight('#ffd9c2', 0.5); dolgu.position.set(-3, 2, 2); sahne.add(dolgu);

  // Masa
  const masa = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: ahsapDoku(), roughness: 0.62, metalness: 0 }));
  masa.rotation.x = -Math.PI / 2; masa.receiveShadow = true; sahne.add(masa);

  const parlakKirmizi = new THREE.MeshPhysicalMaterial({ color: KIRMIZI, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.2 });
  kordonMalz = parlakKirmizi;
  telefon = new THREE.Group(); sahne.add(telefon);

  // Gövde: yandan bakınca eğimli, köşeleri yuvarlatılmış
  const profil = new THREE.Shape();
  profil.moveTo(-0.95, 0); profil.lineTo(0.95, 0); profil.lineTo(0.78, 0.42); profil.quadraticCurveTo(0.7, 0.55, 0.55, 0.62); profil.lineTo(-0.62, 0.98); profil.quadraticCurveTo(-0.85, 1.02, -0.88, 0.8); profil.lineTo(-0.95, 0.1); profil.closePath();
  const govdeG = new THREE.ExtrudeGeometry(profil, { depth: 1.9, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 8, curveSegments: 24 });
  govdeG.translate(0, 0, -0.95); govdeG.rotateY(-Math.PI / 2); // profil ön-arka (z) ekseninde
  const govde = new THREE.Mesh(govdeG, parlakKirmizi); govde.castShadow = true; govde.receiveShadow = true;
  govde.scale.set(1, 1, 1); telefon.add(govde);
  // Taban (koyu kauçuk)
  const taban = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.06, 2.1, 4, 0.03), new THREE.MeshStandardMaterial({ color: '#2a1414', roughness: 0.9 }));
  taban.position.y = 0.02; taban.castShadow = true; telefon.add(taban);

  // Eğimli ön yüz: tuş paneli
  const egim = Math.atan2(0.98 - 0.62, 0.55 + 0.62); // ön yüzün eğimi
  const panel = new THREE.Group(); panel.position.set(0, 0.845, 0.1); panel.rotation.x = egim; telefon.add(panel);
  const panelZemin = new THREE.Mesh(new RoundedBoxGeometry(1.66, 0.05, 1.24, 5, 0.04), new THREE.MeshPhysicalMaterial({ color: '#f3e6dc', roughness: 0.35, clearcoat: 0.6 }));
  panelZemin.position.y = 0.06; panelZemin.receiveShadow = true; panel.add(panelZemin);
  const tusG = new RoundedBoxGeometry(0.44, 0.12, 0.25, 5, 0.05);
  TUSLAR.forEach((k, i) => {
    const sut = i % 3, sat = Math.floor(i / 3);
    const malz = new THREE.MeshPhysicalMaterial({ color: '#fbe3dc', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, transmission: 0.05, thickness: 0.2, emissive: new THREE.Color('#ffcf3a'), emissiveIntensity: 0 });
    const t = new THREE.Group(); t.position.set((sut - 1) * 0.5, 0.12, (sat - 1.5) * 0.28);
    const m = new THREE.Mesh(tusG, malz); m.castShadow = true; m.receiveShadow = true; t.add(m);
    const yazi = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: tusYazisi(k), transparent: true, depthWrite: false }));
    yazi.rotation.x = -Math.PI / 2; yazi.position.y = 0.062; yazi.renderOrder = 2; t.add(yazi);
    m.userData.tus = k; yazi.userData.tus = k;
    panel.add(t); tusNesneleri.push({ k, grup: t, malz, m, yazi, baskı: 0, isik: 0, temel: t.position.y });
  });

  // Ahize yuvası (üstteki iki çatal)
  for (const x of [-0.72, 0.72]) {
    const catal = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.16, 0.42, 4, 0.07), parlakKirmizi); catal.position.set(x, 1.06, -0.47); catal.rotation.x = -0.06; catal.castShadow = true; telefon.add(catal);
  }
  // Ahize: kavisli sap + kulaklık + mikrofon
  ahize = new THREE.Group();
  const kavis = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.98, 0.02, 0), new THREE.Vector3(-0.75, 0.2, 0), new THREE.Vector3(-0.35, 0.27, 0), new THREE.Vector3(0.35, 0.27, 0), new THREE.Vector3(0.75, 0.2, 0), new THREE.Vector3(0.98, 0.02, 0)]);
  const sap = new THREE.Mesh(new THREE.TubeGeometry(kavis, 64, 0.1, 20, false), parlakKirmizi); sap.castShadow = true; sap.scale.set(1, 1, 1.25); ahize.add(sap);
  for (const x of [-0.98, 0.98]) {
    const kup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.2, 40), parlakKirmizi); kup.position.set(x, 0.0, 0); kup.castShadow = true; ahize.add(kup);
    const kapak = new THREE.Mesh(new THREE.SphereGeometry(0.24, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), parlakKirmizi); kapak.position.set(x, 0.1, 0); kapak.scale.y = 0.35; kapak.castShadow = true; ahize.add(kapak);
    const delik = new THREE.Mesh(new THREE.CircleGeometry(0.15, 32), new THREE.MeshStandardMaterial({ color: '#7d120d', roughness: 0.6 })); delik.rotation.x = Math.PI / 2; delik.position.set(x, -0.101, 0); ahize.add(delik);
  }
  ahize.position.copy(AHIZE_YER); ahize.scale.setScalar(0.92); telefon.add(ahize);
  // Kordon girişi
  const giris = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 20), parlakKirmizi); giris.rotation.z = Math.PI / 2; giris.position.set(-1.1, 0.32, 0.05); telefon.add(giris);
  telefon.updateMatrixWorld(true); kordonuCiz();
  return true;
}
function boyutla() {
  const w = innerWidth, h = innerHeight;
  if (renderer) {
    renderer.setSize(w, h, false); kamera.aspect = w / h;
    // Telefon ekranın ortasında, üstteki kart ve alttaki düğmelere yer kalacak biçimde
    const dikey = h > w; kamera.fov = dikey ? 42 : 34;
    const uzaklik = dikey ? 4.2 + 2.6 * Math.max(0, (h / w) - 1) : 5.9;
    kamera.position.set(0, uzaklik * 0.92, uzaklik * 0.7); kamera.lookAt(0, dikey ? 0.25 : 0.62, dikey ? -0.05 : -0.05);
    kamera.updateProjectionMatrix();
  }
  const kf = $('konfeti'); kf.width = w; kf.height = h;
}

// ---------------- Etkileşim ----------------
const isinci = new THREE.Raycaster(), fare = new THREE.Vector2();
function tusBul(e) {
  if (!renderer) return null;
  const r = tuval.getBoundingClientRect(); fare.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  isinci.setFromCamera(fare, kamera);
  const v = isinci.intersectObjects(tusNesneleri.flatMap(t => [t.m, t.yazi]), false)[0];
  return v ? v.object.userData.tus : null;
}
tuval.addEventListener('pointerdown', e => { const k = tusBul(e); if (k) { e.preventDefault(); basildi(k); } });
tuval.addEventListener('pointermove', e => { tuval.style.cursor = tusBul(e) ? 'pointer' : 'default'; });
addEventListener('keydown', e => { if (!$('giris').hidden || !$('numaraPerde').hidden) return; const k = e.key; if (TUSLAR.includes(k)) { e.preventDefault(); basildi(k); } });

function tusAnim(k, tur) { const t = tusNesneleri.find(x => x.k === k); if (t) { t.baskı = 1; if (tur === 'yanlis') t.kirmizi = 1; } const d = document.querySelector(`#duzTus [data-k="${CSS.escape(k)}"]`); if (d) { d.animate([{ transform: 'translateY(4px)' }, { transform: 'none' }], 180); } }
function isikYak(k) { tusNesneleri.forEach(t => t.hedefIsik = t.k === k ? 1 : 0); document.querySelectorAll('#duzTus button').forEach(b => b.classList.toggle('isik', b.dataset.k === k)); }
function isikSondur() { isikYak(null); }

// ---------------- Oyun akışı ----------------
let bolum = 'cevir', hedef = '', sira = 0, yanlis = 0, gizli = new Set(), seviye = 1, mesgul = false, yildiz = 0;
function ipucu(m) { $('ipucu').textContent = m; }
function aktifKisi() { const d = dolu(); return d.find(k => k.i === secili) || d[0] || null; }
function hedefNumara() { if (bolum === 'acil') return '112'; const k = aktifKisi(); return k ? k.no : ORNEK; }
function kisileriCiz() {
  const d = dolu(), kap = $('kisiler'); kap.replaceChildren();
  if (bolum === 'acil' || d.length < 2) return;
  d.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k.ad; b.setAttribute('aria-pressed', String(k.i === (aktifKisi() || {}).i)); b.onclick = () => { secili = k.i; kisileriCiz(); bolumBasla(bolum, true); }; kap.append(b); });
}
function kartCiz() {
  const kap = $('rakamlar'); kap.replaceChildren();
  const k = aktifKisi();
  $('kartAd').textContent = bolum === 'acil' ? 'Acil Çağrı' : bolum === 'tani' ? 'Tuşları tanıyalım' : k ? k.ad : 'Örnek numara (✏️ Numara yaz)';
  if (bolum === 'tani') { const s = document.createElement('div'); s.className = 'kutu'; s.id = 'taniKutu'; s.textContent = '?'; kap.append(s); return; }
  let i = 0;
  gruplar(hedef).forEach((g, gi) => {
    if (gi) { const b = document.createElement('div'); b.className = 'kutu bosluk'; kap.append(b); }
    for (const ch of g) {
      const d = document.createElement('div'); d.className = 'kutu'; d.dataset.i = i;
      const sakli = gizli.has(i) && i >= sira; d.textContent = sakli ? '?' : ch; if (sakli) d.classList.add('gizli');
      if (i < sira) d.classList.add('dogru'); if (i === sira) d.classList.add('sira');
      kap.append(d); i++;
    }
  });
}
function kutu(i) { return document.querySelector(`#rakamlar .kutu[data-i="${i}"]`); }
function gizliSec() {
  gizli = new Set(); if (bolum !== 'hatirla') return;
  const n = hedef.length, adet = seviye >= 3 ? n : Math.round(n * (seviye === 1 ? 0.35 : 0.65));
  const yerler = [...Array(n).keys()]; for (let i = yerler.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [yerler[i], yerler[j]] = [yerler[j], yerler[i]]; }
  yerler.slice(0, adet).forEach(i => gizli.add(i));
}
async function bolumBasla(b, sessiz) {
  bolum = b; mesgul = false; sira = 0; yanlis = 0; isikSondur(); ahizeKaldir(false);
  document.querySelectorAll('#bolumler button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.b === b)));
  $('dinle').hidden = b === 'tani';
  hedef = hedefNumara(); if (b !== 'hatirla') seviye = 1; gizliSec(); kisileriCiz(); kartCiz();
  const ilk = AD[hedef[0]];
  if (b === 'tani') { ipucu('Bir tuşa dokun, rakamı dinle.'); if (!sessiz) await soyle('Tuşlara dokun, rakamları dinle.'); }
  else if (b === 'cevir') { ipucu(aktifKisi() ? 'Parlayan rakamı telefonda bul ve bas.' : 'Örnek numarayla oynuyorsun. Kendi numaran için ✏️ Numara yaz.'); if (!sessiz) await soyle('Karttaki numarayı sırayla çevir.'); }
  else if (b === 'hatirla') { ipucu(`${seviye}. tur: Saklı rakamları hatırla. (3 tur)`); if (!sessiz) await soyle(seviye >= 3 ? 'Şimdi bütün rakamlar saklandı. Numaranı ezberden çevir.' : 'Kartta bazı rakamlar saklandı. Hatırlamaya çalış.'); }
  else if (b === 'acil') { ipucu('Acil durumda 112’yi ararız. Haydi çevir: 1, 1, 2'); if (!sessiz) await soyle('Acil durumda yüz on ikiyi ararız. Haydi birlikte çevirelim.'); }
  if (b !== 'tani' && !sessiz && ilk) {}
}
async function basildi(k) {
  ses(); tusSesi(k);
  if (mesgul) { tusAnim(k); return; }
  if (bolum === 'tani') { tusAnim(k); const s = $('taniKutu'); if (s) { s.textContent = k; s.classList.remove('dogru'); void s.offsetWidth; s.classList.add('dogru'); } ipucu(AD[k]); soyle(AD[k]); return; }
  const beklenen = hedef[sira];
  if (k === beklenen) {
    tusAnim(k, 'dogru'); dogruSesi(); isikSondur(); yanlis = 0;
    const d = kutu(sira); if (d) { d.textContent = k; d.classList.remove('sira', 'gizli'); d.classList.add('dogru'); }
    sira++;
    if (sira >= hedef.length) { mesgul = true; await bitti(); return; }
    const s = kutu(sira); if (s) s.classList.add('sira');
    soyle(AD[k], 1);
  } else {
    tusAnim(k, 'yanlis'); yanlisSesi(); yanlis++;
    const d = kutu(sira); if (d) { d.classList.remove('salla'); void d.offsetWidth; d.classList.add('salla'); }
    if (yanlis >= 2) { isikYak(beklenen); ipucu(`Işıklı tuşa bas: ${beklenen}`); await soyle('Bir daha bak.'); soyle(AD[beklenen]); }
    else { ipucu('Bir daha bak. Karttaki parlayan rakamı bul.'); soyle('Bir daha bak.'); }
  }
}
async function bitti() {
  isikSondur(); ipucu('Çalıyor…'); caliyor(); await bekle(1800); zil(); ahizeKaldir(true); yildiz++; $('yildizSay').textContent = yildiz;
  konfeti();
  if (bolum === 'acil') { tebrik('🚑 Aferin!'); await soyle('Aferin! Acil durumda yüz on ikiyi ararız.'); await soyle('Yüz on iki yalnızca gerçek acil durumlarda aranır.'); ipucu('112 yalnızca gerçek acil durumlarda aranır.'); }
  else if (bolum === 'hatirla') {
    if (seviye >= 3) { tebrik('🏆 Ezberledin!'); await soyle('Tebrikler! Bütün numarayı ezberledin!'); seviye = 1; ipucu('Tebrikler! Yeniden oynamak için bir bölüm seç.'); }
    else { tebrik('⭐ Aferin!'); await soyle('Alo! Aferin, numarayı doğru çevirdin!'); seviye++; await bekle(600); bolumBasla('hatirla'); return; }
  } else { tebrik('☎️ Aferin!'); await soyle('Alo! Aferin, numarayı doğru çevirdin!'); ipucu('Bir daha çevirmek için 📞 Kartla çevir’e dokun ya da 🧠 Hatırla’yı dene.'); }
  await bekle(900); ahizeKaldir(false); mesgul = false; sira = 0; kartCiz();
}
const bekle = ms => new Promise(r => setTimeout(r, ms));
function tebrik(m) { $('tebrikYazi').textContent = m; $('tebrik').classList.add('acik'); setTimeout(() => $('tebrik').classList.remove('acik'), 1900); }
async function numarayiDinle() {
  if (mesgul) return; mesgul = true; ses();
  for (let i = 0; i < hedef.length; i++) {
    document.querySelectorAll('#rakamlar .kutu.parla').forEach(x => x.classList.remove('parla'));
    const d = kutu(i); if (d) { d.classList.add('parla'); if (bolum === 'hatirla' && gizli.has(i) && i >= sira) d.textContent = hedef[i]; }
    isikYak(hedef[i]); await soyle(AD[hedef[i]], 1); await bekle(120);
  }
  document.querySelectorAll('#rakamlar .kutu.parla').forEach(x => x.classList.remove('parla')); isikSondur(); kartCiz(); mesgul = false;
}

// Ahize kalkma animasyonu
let ahizeHedef = 0, ahizeDurum = 0;
function ahizeKaldir(v) { ahizeHedef = v ? 1 : 0; }

// Konfeti
let parcalar = [];
function konfeti() {
  const w = innerWidth, renk = ['#d7261e', '#ffcf3a', '#2e9b4f', '#2a7bd6', '#ff7ab8', '#ffffff'];
  for (let i = 0; i < 140; i++) parcalar.push({ x: w / 2 + (Math.random() - .5) * w * .4, y: innerHeight * .45, vx: (Math.random() - .5) * 14, vy: -6 - Math.random() * 12, r: Math.random() * 6.3, vr: (Math.random() - .5) * .4, b: 6 + Math.random() * 8, c: renk[i % renk.length], o: 1 });
}
function konfetiCiz() {
  const c = $('konfeti').getContext('2d'); c.clearRect(0, 0, innerWidth, innerHeight);
  parcalar = parcalar.filter(p => p.o > 0 && p.y < innerHeight + 30);
  for (const p of parcalar) { p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.o -= 0.006; c.save(); c.globalAlpha = Math.max(0, p.o); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-p.b / 2, -p.b / 4, p.b, p.b / 2); c.restore(); }
}

// Çizim döngüsü
let onceki = performance.now();
function dongu(t) {
  const dt = Math.min(0.05, (t - onceki) / 1000); onceki = t;
  if (renderer) {
    for (const n of tusNesneleri) {
      n.baskı = Math.max(0, n.baskı - dt * 5); n.grup.position.y = n.temel - Math.sin(Math.min(1, n.baskı) * Math.PI) * 0.06;
      n.isik += ((n.hedefIsik || 0) - n.isik) * Math.min(1, dt * 8);
      const nab = n.isik > 0.01 ? (0.55 + 0.45 * Math.sin(t / 160)) * n.isik : 0;
      n.kirmizi = Math.max(0, (n.kirmizi || 0) - dt * 3);
      n.malz.emissive.set(n.kirmizi > 0.01 ? '#ff2a1a' : '#ffcf3a'); n.malz.emissiveIntensity = n.kirmizi > 0.01 ? n.kirmizi * 0.9 : nab * 2.4;
    }
    const once = ahizeDurum; ahizeDurum += (ahizeHedef - ahizeDurum) * Math.min(1, dt * 4);
    if (Math.abs(once - ahizeDurum) > 0.0005 || !kordon) {
      const s = ahizeDurum; ahize.position.set(AHIZE_YER.x - 0.35 * s, AHIZE_YER.y + 0.9 * s, AHIZE_YER.z + 0.45 * s); ahize.rotation.set(0.5 * s, 0, 0.35 * s);
      telefon.updateMatrixWorld(true); kordonuCiz();
    }
    telefon.rotation.y = Math.sin(t / 4000) * 0.04;
    renderer.render(sahne, kamera);
  }
  if (parcalar.length) konfetiCiz();
  requestAnimationFrame(dongu);
}

// ---------------- Arayüz ----------------
function duzTusKur() { const kap = $('duzTus'); TUSLAR.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.textContent = k; b.setAttribute('aria-label', AD[k]); b.onpointerdown = e => { e.preventDefault(); basildi(k); }; kap.append(b); }); kap.hidden = false; }
document.querySelectorAll('#bolumler button').forEach(b => b.onclick = () => { ses(); bolumBasla(b.dataset.b); });
$('dinle').onclick = numarayiDinle;
$('sesDugme').onclick = () => { sesAcik = !sesAcik; $('sesDugme').textContent = sesAcik ? '🔊' : '🔇'; if (!sesAcik) try { sesCalar.pause(); } catch (_) {} $('sesDugme').setAttribute('aria-label', sesAcik ? 'Sesi kapat' : 'Sesi aç'); if (!sesAcik) try { speechSynthesis.cancel(); } catch (_) {} };
$('basla').onclick = () => { ses(); $('giris').hidden = true; soyle('Merhaba! Haydi telefon numaranı birlikte çevirelim.').then(() => bolumBasla(bolum)); };
function numaraAc() {
  const kap = $('numaraSatirlar'); kap.replaceChildren();
  kisiler.forEach((k, i) => { const s = document.createElement('div'); s.className = 'satir'; const l = document.createElement('label'); l.htmlFor = 'no' + i; l.textContent = k.ad; const inp = document.createElement('input'); inp.type = 'tel'; inp.id = 'no' + i; inp.inputMode = 'numeric'; inp.maxLength = 18; inp.placeholder = i ? 'İsteğe bağlı' : '05xx xxx xx xx'; inp.value = gruplar(k.no).join(' '); inp.oninput = () => { inp.value = inp.value.replace(/[^\d ]/g, ''); }; s.append(l, inp); kap.append(s); });
  $('hatirlaKutu').checked = hatirla; $('numaraPerde').hidden = false; setTimeout(() => $('no0').focus(), 50);
}
$('numaraDugme').onclick = numaraAc; $('girisNumara').onclick = () => { $('giris').hidden = true; numaraAc(); };
$('numaraKapat').onclick = () => { $('numaraPerde').hidden = true; };
$('numaraSil').onclick = () => { kisiler = VARSAYILAN.map(x => ({ ...x })); hatirla = false; kaydet(); numaraAc(); };
$('numaraForm').onsubmit = e => {
  e.preventDefault(); kisiler.forEach((k, i) => { k.no = $('no' + i).value.replace(/\D/g, '').slice(0, 15); });
  hatirla = $('hatirlaKutu').checked; kaydet(); $('numaraPerde').hidden = true; secili = (dolu()[0] || { i: 0 }).i; if (bolum === 'acil' || bolum === 'tani') bolum = 'cevir'; ses(); bolumBasla(bolum);
};
$('hakkinda').onclick = () => { $('bilgiPerde').hidden = false; }; $('bilgiKapat').onclick = () => { $('bilgiPerde').hidden = true; };
$('yazdir').onclick = () => {
  const kap = $('yazdirKart'); kap.replaceChildren();
  const liste = dolu().length ? dolu() : [{ ad: 'Benim numaram', no: '' }];
  liste.forEach(k => {
    const d = document.createElement('div'); d.className = 'yk'; const h = document.createElement('h3'); h.textContent = '☎ ' + k.ad; const r = document.createElement('div'); r.className = 'r';
    const g = k.no ? gruplar(k.no) : ['0', '   ', '   ', '  ', '  '];
    g.forEach((x, gi) => { if (gi) { const b = document.createElement('span'); b.className = 'b'; r.append(b); } for (const ch of x) { const s = document.createElement('span'); s.textContent = ch.trim(); r.append(s); } });
    const p = document.createElement('p'); p.textContent = 'Öğrenme Pusulası · Telefon Numaramı Öğreniyorum · Hazırlayan: Elif Yıldıztepe';
    d.append(h, r, p); kap.append(d);
  });
  const acil = document.createElement('div'); acil.className = 'yk'; acil.innerHTML = '<h3>🚑 Acil durumda</h3><div class="r"><span>1</span><span>1</span><span>2</span></div><p>112 yalnızca gerçek acil durumlarda aranır.</p>'; kap.append(acil);
  window.print();
};

// Başlat
if (!sahneKur()) { ucDVar = false; renderer = null; tuval.style.background = 'radial-gradient(#6b4529,#2b1b12)'; duzTusKur(); }
boyutla(); addEventListener('resize', boyutla);
hedef = hedefNumara(); kisileriCiz(); kartCiz(); bolumBasla('cevir', true); ipucu('');
requestAnimationFrame(dongu);
window.__telefon = { ekran: k => { const t = tusNesneleri.find(x => x.k === k); const v = new THREE.Vector3(); t.m.getWorldPosition(v); v.project(kamera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, basildi, durum: () => ({ bolum, sira, hedef, seviye, mesgul, ucDVar }) };
