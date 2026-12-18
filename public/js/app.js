// Hari Printing Press — live app (Firebase Auth + Firestore)
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, getAdditionalUserInfo, deleteUser, EmailAuthProvider, reauthenticateWithCredential, updatePassword, linkWithCredential, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, query, where, onSnapshot,
  serverTimestamp, writeBatch } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { firebaseConfig, ADMIN_EMAILS } from "./firebase-config.js";

const fb = initializeApp(firebaseConfig);
const auth = getAuth(fb);
const db = getFirestore(fb);

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => { const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const toast = msg => { const e = document.createElement('div'); e.className = 'toast'; e.textContent = msg; document.body.append(e); setTimeout(() => e.remove(), 3500); };

/* ---------- language ---------- */
let lang = 'en';
try { lang = localStorage.getItem('hpp-lang') || 'en'; } catch (e) {}
const t = (k, v) => { let s = (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? k; if (v && typeof s === 'string') for (const x in v) s = s.replace('{'+x+'}', v[x]); return s; };
const L = x => x && typeof x === 'object' ? (x[lang] || x.en || '') : (x || '');
function applyStatic() {
  document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach(e => e.placeholder = t(e.dataset.i18nPh));
  $('langBtn').textContent = lang === 'en' ? 'हिंदी' : 'English';
  $('rPaper').innerHTML = t('papers').map((p, i) => `<option value="${i}">${esc(p)}</option>`).join('');
  $('rTask').innerHTML = t('tasks').map((p, i) => `<option value="${i}">${esc(p)}</option>`).join('');
  $('aFilter').innerHTML = `<option value="">${esc(t('all_st'))}</option>` + t('st').map((s, i) => `<option value="${i}">${esc(s)}</option>`).join('');
}
$('langBtn').onclick = () => { lang = lang === 'en' ? 'hi' : 'en'; try { localStorage.setItem('hpp-lang', lang); } catch (e) {} applyStatic(); renderInfo(); route(); };

/* ---------- artwork ---------- */
const ART = {
 wed:'<svg viewBox="0 0 110 150"><rect width="110" height="150" rx="6" fill="#8e0f43"/><rect x="7" y="7" width="96" height="136" rx="4" fill="none" stroke="#e8b64c" stroke-width="2"/><circle cx="55" cy="48" r="20" fill="none" stroke="#e8b64c" stroke-width="2"/><circle cx="55" cy="48" r="7" fill="#e8b64c"/><rect x="25" y="82" width="60" height="7" rx="3" fill="#e8b64c"/><rect x="32" y="98" width="46" height="5" rx="2" fill="#ffffff77"/><rect x="36" y="108" width="38" height="5" rx="2" fill="#ffffff77"/><rect x="66" y="124" width="36" height="16" rx="4" fill="#fff"/><text x="84" y="136" text-anchor="middle" font-family="Hind" font-weight="700" font-size="10" fill="#c2185b">PDF</text></svg>',
 pam:'<svg viewBox="0 0 106 150"><rect width="106" height="150" rx="5" fill="#fff"/><rect width="106" height="42" rx="5" fill="#ffc928"/><text x="10" y="30" font-family="Baloo 2" font-weight="800" font-size="20" fill="#1d1320">OFFER</text><rect x="10" y="52" width="86" height="40" rx="4" fill="#0077b6"/><circle cx="30" cy="72" r="10" fill="#ffc928"/><rect x="10" y="102" width="66" height="7" rx="3" fill="#1d1320"/><rect x="10" y="115" width="86" height="5" rx="2" fill="#d7cbdc"/><rect x="10" y="125" width="70" height="5" rx="2" fill="#d7cbdc"/><rect x="10" y="135" width="44" height="9" rx="4" fill="#c2185b"/></svg>',
 vis:'<svg viewBox="0 0 170 130"><g transform="rotate(-8 85 65)"><rect x="20" y="10" width="140" height="80" rx="6" fill="#1d1320"/><rect x="20" y="10" width="10" height="80" rx="3" fill="#c2185b"/></g><rect x="6" y="42" width="140" height="80" rx="6" fill="#fff"/><circle cx="32" cy="68" r="13" fill="#c2185b"/><rect x="54" y="60" width="74" height="8" rx="4" fill="#1d1320"/><rect x="54" y="74" width="50" height="5" rx="2" fill="#c2185b"/><rect x="20" y="96" width="110" height="5" rx="2" fill="#d7cbdc"/><rect x="20" y="106" width="86" height="5" rx="2" fill="#d7cbdc"/></svg>',
 bill:'<svg viewBox="0 0 120 150"><rect x="4" y="8" width="112" height="142" rx="6" fill="#0077b6"/><rect x="10" y="2" width="104" height="140" rx="4" fill="#fff"/><text x="18" y="22" font-family="Baloo 2" font-weight="800" font-size="13" fill="#1d1320">BILL</text><text x="72" y="22" font-family="Hind" font-weight="700" font-size="10" fill="#c2185b">No. 0047</text><g stroke="#d7cbdc" stroke-width="1.5"><line x1="18" y1="34" x2="106" y2="34"/><line x1="18" y1="50" x2="106" y2="50"/><line x1="18" y1="66" x2="106" y2="66"/><line x1="18" y1="82" x2="106" y2="82"/><line x1="18" y1="98" x2="106" y2="98"/><line x1="80" y1="34" x2="80" y2="110"/></g><rect x="18" y="114" width="88" height="14" rx="3" fill="#ffc928"/></svg>',
 gst:'<svg viewBox="0 0 80 100"><rect width="70" height="92" x="5" y="4" rx="6" fill="#e8f3fa"/><rect x="14" y="16" width="34" height="18" rx="4" fill="#0077b6"/><text x="31" y="29" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="12" fill="#fff">GST</text><rect x="14" y="44" width="50" height="5" rx="2" fill="#9cc7e0"/><rect x="14" y="54" width="40" height="5" rx="2" fill="#9cc7e0"/><rect x="14" y="64" width="46" height="5" rx="2" fill="#9cc7e0"/><circle cx="60" cy="80" r="13" fill="#ffc928"/><path d="M54 80 l4 4 l8 -8" stroke="#1d1320" stroke-width="3" fill="none"/></svg>',
 itr:'<svg viewBox="0 0 80 100"><rect width="70" height="92" x="5" y="4" rx="6" fill="#e8f3fa"/><rect x="14" y="16" width="34" height="18" rx="4" fill="#c2185b"/><text x="31" y="29" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="12" fill="#fff">ITR</text><rect x="14" y="44" width="50" height="5" rx="2" fill="#9cc7e0"/><rect x="14" y="54" width="40" height="5" rx="2" fill="#9cc7e0"/><rect x="14" y="64" width="46" height="5" rx="2" fill="#9cc7e0"/><circle cx="60" cy="80" r="13" fill="#ffc928"/><text x="60" y="86" text-anchor="middle" font-family="Hind" font-weight="700" font-size="16" fill="#1d1320">₹</text></svg>',
 stamp:'<svg viewBox="0 0 120 140"><rect x="30" y="6" width="60" height="44" rx="10" fill="#d81b60"/><rect x="44" y="16" width="32" height="6" rx="3" fill="#ffffff88"/><rect x="50" y="50" width="20" height="26" fill="#9c0f47"/><rect x="18" y="76" width="84" height="22" rx="5" fill="#12101c"/><rect x="10" y="108" width="100" height="28" rx="4" fill="#fff" stroke="#e3dfe8"/><text x="60" y="127" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="11" fill="#2a4bd8">APPROVED ✓</text></svg>',
 proj:'<svg viewBox="0 0 110 145"><rect x="10" y="6" width="92" height="134" rx="5" fill="#0d6e6e"/><g fill="#cfd8dc"><rect x="4" y="14" width="14" height="6" rx="3"/><rect x="4" y="28" width="14" height="6" rx="3"/><rect x="4" y="42" width="14" height="6" rx="3"/><rect x="4" y="56" width="14" height="6" rx="3"/><rect x="4" y="70" width="14" height="6" rx="3"/><rect x="4" y="84" width="14" height="6" rx="3"/><rect x="4" y="98" width="14" height="6" rx="3"/><rect x="4" y="112" width="14" height="6" rx="3"/><rect x="4" y="126" width="14" height="6" rx="3"/></g><rect x="30" y="26" width="60" height="34" rx="3" fill="#fff"/><rect x="36" y="34" width="44" height="5" rx="2" fill="#12101c"/><rect x="36" y="44" width="30" height="4" rx="2" fill="#0d6e6e"/><rect x="30" y="72" width="60" height="4" rx="2" fill="#ffffff66"/><rect x="30" y="82" width="46" height="4" rx="2" fill="#ffffff66"/><text x="60" y="122" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="10" fill="#fff">PROJECT</text></svg>',
 cons:'<svg viewBox="0 0 80 100"><rect width="70" height="92" x="5" y="4" rx="6" fill="#f3ecff"/><circle cx="40" cy="34" r="13" fill="#7b2ff7"/><path d="M18 74c0-13 10-20 22-20s22 7 22 20z" fill="#7b2ff7"/><circle cx="60" cy="80" r="13" fill="#ffc928"/><text x="60" y="86" text-anchor="middle" font-family="Hind" font-weight="700" font-size="16" fill="#1d1320">₹</text></svg>',
 gen:'<svg viewBox="0 0 110 140"><rect width="110" height="140" rx="6" fill="#fff"/><rect x="12" y="14" width="56" height="10" rx="4" fill="#1d1320"/><rect x="12" y="34" width="86" height="40" rx="4" fill="#c2185b"/><rect x="12" y="86" width="80" height="6" rx="3" fill="#d7cbdc"/><rect x="12" y="98" width="64" height="6" rx="3" fill="#d7cbdc"/></svg>'
};
const BG = {wed:'#ffe2ec',pam:'#fff3c4',vis:'#e2d8f0',bill:'#d8ecf7',stamp:'#fde8f0',proj:'#dff3f1',gen:'#f1e6ee'};
const STC = ['#c2185b','#0077b6','#7a4dd6','#c48a00','#1a8a52'];

/* ---------- fixed services + starter data ---------- */
const B = (en, hi) => ({en, hi});
const TAX = [
 {id:'t0', kind:'tax', a:'gst', n:B('GST filing','GST फाइलिंग'), d:B('From registration to every monthly/quarterly return.','रजिस्ट्रेशन से लेकर हर महीने/तिमाही का रिटर्न।'),
  f:[B('GST registration','GST रजिस्ट्रेशन'),B('GSTR-1, GSTR-3B returns','GSTR-1, GSTR-3B रिटर्न'),B('Bills and accounts check','बिल और हिसाब की जाँच')]},
 {id:'t1', kind:'tax', a:'itr', n:B('Income Tax (ITR) filing','इनकम टैक्स (ITR) फाइलिंग'), d:B('Salaried, shop or business — ITR for everyone.','नौकरी, दुकान या बिज़नेस — सबका ITR।'),
  f:[B('ITR-1 to ITR-4','ITR-1 से ITR-4 तक'),B('Help with refunds','रिफ़ंड में मदद'),B('Advice if a notice arrives','नोटिस आए तो सलाह')]},
 {id:'t2', kind:'tax', a:'cons', n:B('Tax consultant','टैक्स सलाहकार'), d:B('Talk to us before you file — GST, income tax and business tax questions answered.','फाइल करने से पहले बात कीजिए — GST, इनकम टैक्स और बिज़नेस टैक्स के सवालों के जवाब।'),
  f:[B('GST and income tax advice','GST और इनकम टैक्स की सलाह'),B('Help choosing the right ITR form or GST scheme','सही ITR फ़ॉर्म या GST स्कीम चुनने में मदद'),B('Replies to tax notices','टैक्स नोटिस का जवाब')]}
];
const DEFAULT_INFO = {owner:'Sanjay Kumar', phone:'+91 94163 88827', wa:'+91 94163 88827', time:'Daily, 9 AM – 8 PM',
  addr:'Behind S L Complex, near Old Bus Stand, Baag Walla Mohalla, Samalkha, Panipat, Haryana 132101',
  about:B('Hari Printing Press has been trusted in Samalkha since 1996. From traditional letterpress and hand-set type printing to today\'s digital wedding cards — Sanjay Kumar personally looks after every order. Now GST and ITR filing for shops and businesses too.',
          'हरि प्रिंटिंग प्रेस 1996 से समालखा में लोगों का भरोसा है। पुरानी लेटरप्रेस और हैंड-सेट टाइप प्रिंटिंग से लेकर आज के डिजिटल शादी कार्ड तक — हर ऑर्डर संजय कुमार जी ख़ुद देखते हैं। अब दुकान और बिज़नेस के लिए GST और ITR फाइलिंग भी यहीं।'),
  pay:'Cash, UPI', email:'goyalgraphicssmk@gmail.com', insta:'', fb:'', ownerImg:'', shopImg:''};
const STARTER = [
  {id:'wedding', a:'wed', n:B('Wedding card PDF','शादी कार्ड PDF'), d:B('Digital wedding cards to send on WhatsApp.','WhatsApp पर भेजने वाले डिजिटल शादी कार्ड।'),
   f:[B('Hindu, Muslim, all designs','हिंदू, मुस्लिम, सभी डिज़ाइन'),B('Names, date, venue as you want','नाम, तारीख़, जगह आपके हिसाब से'),B('Printed copies on request','प्रिंट कॉपी भी चाहिए तो बताएँ')],
   items:[[B('Royal red & gold','रॉयल लाल-सुनहरा'),B('Traditional design with Ganesh ji','गणेश जी के साथ पारंपरिक डिज़ाइन')],[B('Floral pastel','फूलों वाला पेस्टल'),B('Soft colours, modern look','हल्के रंग, मॉडर्न लुक')],[B('Video + PDF combo','वीडियो + PDF कॉम्बो'),B('Short video invite plus PDF','छोटा वीडियो इनवाइट और PDF दोनों')],[B('Nikah card','निकाह कार्ड'),B('Green & gold, Urdu/Hindi text','हरा-सुनहरा, उर्दू/हिंदी टेक्स्ट')]]},
  {id:'pamphlet', a:'pam', n:B('Pamphlet','पैम्फलेट'), d:B('For shop offers, coaching and promotions.','दुकान, कोचिंग, ऑफ़र के प्रचार के लिए।'),
   f:[B('A4 and A5 sizes','A4 और A5 साइज़'),B('Single or double side','एक या दोनों तरफ़'),B('We design it for you','डिज़ाइन हम बनाएँगे')],
   items:[[B('A4 single side','A4 एक तरफ़'),B('For offers and sales','ऑफ़र और सेल के लिए')],[B('A5 double side','A5 दोनों तरफ़'),B('Coaching and school admissions','कोचिंग और स्कूल एडमिशन')],[B('Menu card','मेन्यू कार्ड'),B('For dhabas and restaurants','ढाबा और रेस्टोरेंट के लिए')]]},
  {id:'visiting', a:'vis', n:B('Visiting card','विज़िटिंग कार्ड'), d:B('Your identity on a small card.','आपकी पहचान, एक छोटे कार्ड पर।'),
   f:[B('Matt or glossy','मैट या ग्लॉसी'),B('Single / double side','सिंगल / डबल साइड'),B('100+ quantity','100 से ज़्यादा क्वांटिटी')],
   items:[[B('Simple matt card','सिंपल मैट कार्ड'),B('Clean and economical','साफ़ और किफ़ायती')],[B('Glossy double side','ग्लॉसी डबल साइड'),B('Colourful, with photo','रंगीन, फ़ोटो के साथ')],[B('Premium thick card','प्रीमियम मोटा कार्ड'),B('Textured paper','टेक्सचर्ड पेपर')]]},
  {id:'billbook', a:'bill', n:B('Bill book','बिल बुक'), d:B('Reliable bill books for shops and businesses.','दुकान और बिज़नेस के लिए पक्की बिल बुक।'),
   f:[B('Duplicate / triplicate','डुप्लीकेट / ट्रिप्लीकेट'),B('With numbering','नंबरिंग के साथ'),B('GST bill format too','GST बिल फ़ॉर्मेट भी')],
   items:[[B('Simple bill book','सिंपल बिल बुक'),B('Duplicate, A5','डुप्लीकेट, A5')],[B('GST invoice book','GST इनवॉइस बुक'),B('With GST number and tax columns','GST नंबर और टैक्स कॉलम के साथ')],[B('Challan / receipt book','चालान / रसीद बुक'),B('Triplicate, numbered','ट्रिप्लीकेट, नंबरिंग')]]},
  {id:'stamp', a:'stamp', n:B('Instant digital stamp','तुरंत डिजिटल स्टैम्प'), d:B('Your stamp, ready in 5 minutes.','आपका स्टैम्प, 5 मिनट में तैयार।'),
   f:[B('Ready in 5 minutes','5 मिनट में तैयार'),B('Name, address, signature or logo','नाम, पता, साइन या लोगो'),B('Self-inking','अपने-आप स्याही वाला')],
   items:[[B('Name & address stamp','नाम और पते का स्टैम्प'),B('For shops and offices','दुकान और ऑफ़िस के लिए')],[B('Signature stamp','साइन स्टैम्प'),B('Your signature, exact copy','आपका साइन, हूबहू')],[B('Logo / seal stamp','लोगो / सील स्टैम्प'),B('Round or rectangle','गोल या चौकोर')]]},
  {id:'project', a:'proj', n:B('Project file binding','प्रोजेक्ट फ़ाइल बाइंडिंग'), d:B('College and school project files, printed and bound.','कॉलेज और स्कूल की प्रोजेक्ट फ़ाइलें, प्रिंट और बाइंडिंग।'),
   f:[B('Spiral and hard binding','स्पाइरल और हार्ड बाइंडिंग'),B('Printing with cover page','कवर पेज के साथ प्रिंटिंग'),B('For college and school projects','कॉलेज और स्कूल प्रोजेक्ट के लिए')],
   items:[[B('Spiral binding','स्पाइरल बाइंडिंग'),B('Clear cover, any size','पारदर्शी कवर, कोई भी साइज़')],[B('Hard binding','हार्ड बाइंडिंग'),B('For final project reports','फ़ाइनल प्रोजेक्ट रिपोर्ट के लिए')],[B('Print + bind','प्रिंट + बाइंडिंग'),B('Bring a PDF, take the file','PDF लाइए, फ़ाइल ले जाइए')]]}
];

/* ---------- live state ---------- */
let cats = [], prods = [], info = {...DEFAULT_INFO}, catLoaded = false;
let me = null;            // {uid, email, name, phone, admin}
let authReady = false;
let myReqs = [], allReqs = [], users = [];
let unsubs = [];
let pendingProfile = null;   // name + phone typed on the sign-up form, used before the profile doc is saved

const dbCats = () => cats.map(c => ({...c, kind:'print', items: prods.filter(p => p.catId === c.id).sort((a, b) => (a.order || 0) - (b.order || 0))}));
// Until the admin saves a catalogue, customers still see the starter categories and designs.
const starterCats = () => STARTER.map((c, ci) => ({id:c.id, n:c.n, d:c.d, a:c.a, f:c.f, order:ci, kind:'print', items:c.items.map(([n, d], i) => ({id:c.id + '-' + i, catId:c.id, n, d, img:'', order:i}))}));
const catsWithItems = () => cats.length ? dbCats() : (catLoaded ? starterCats() : []);
const allSvc = () => [...catsWithItems(), ...TAX];
const findSvc = id => allSvc().find(s => s.id === id);

onSnapshot(collection(db, 'catalog'), s => { cats = s.docs.map(d => ({id:d.id, ...d.data()})).sort((a, b) => (a.order || 0) - (b.order || 0)); catLoaded = true; refresh(); });
onSnapshot(collection(db, 'products'), s => { prods = s.docs.map(d => ({id:d.id, ...d.data()})); refresh(); });
let infoSaved = false;
onSnapshot(doc(db, 'settings', 'shop'), s => { infoSaved = s.exists(); info = {...DEFAULT_INFO, ...(s.exists() ? s.data() : {})}; renderInfo(); });

function refresh() {
  const h = location.hash.slice(1) || 'home';
  if ($('v-home').classList.contains('on')) { home(); home2(); }
  else if (h.startsWith('cat-')) route();
  else if (h === 'admin' && me?.admin) admin();
  else if (h === 'dashboard' && me && !me.admin) dash(true);
}

/* ---------- auth state ---------- */
// While a Google sign-in is being checked (exists / not exists), hold the normal auth handling.
let authBusy = false; try { authBusy = !!sessionStorage.getItem('hpp-g-mode'); } catch (e) {}
onAuthStateChanged(auth, user => { if (!authBusy) handleAuth(user); });
async function handleAuth(user) {
  unsubs.forEach(u => u()); unsubs = []; myReqs = []; allReqs = []; users = [];
  if (!user) { me = null; authReady = true; route(); return; }
  const isAdm = user.emailVerified && ADMIN_EMAILS.includes((user.email || '').toLowerCase());
  let prof = {};
  try { const s = await getDoc(doc(db, 'users', user.uid)); if (s.exists()) prof = s.data(); } catch (e) {}
  if (!prof.phone && pendingProfile) prof = pendingProfile;
  me = {uid:user.uid, email:user.email || '', name:prof.name || user.displayName || '', phone:prof.phone || '', username:prof.username || '', joined:prof.joined || '', photo:user.photoURL || '', admin:isAdm};
  if (isAdm) {
    unsubs.push(onSnapshot(collection(db, 'requests'), s => { allReqs = s.docs.map(d => ({id:d.id, ...d.data()})); if (location.hash === '#admin') admin(); }));
    unsubs.push(onSnapshot(collection(db, 'users'), s => { users = s.docs.map(d => ({id:d.id, ...d.data()})); if (location.hash === '#admin') admin(); }));
  } else {
    unsubs.push(onSnapshot(query(collection(db, 'requests'), where('uid', '==', user.uid)), s => { myReqs = s.docs.map(d => ({id:d.id, ...d.data()})); if (location.hash === '#dashboard') dash(true); }));
  }
  authReady = true;
  const h = location.hash.slice(1);
  if (!isAdm && !me.phone) location.hash = 'profile';
  else if (h === 'login' || h === 'signup' || h === 'profile') location.hash = isAdm ? 'admin' : 'dashboard';
  else route();
}

/* ---------- shop info ---------- */
const waNum = x => { const d = String(x || '').replace(/\D/g, ''); return d.length === 10 ? '91' + d : d; };
function renderInfo() {
  const i = info, dig = x => String(x || '').replace(/\D/g, '');
  $('iStripPhone').textContent = $('iFoot').textContent = $('iPhone').textContent = i.phone;
  $('iStripTime').textContent = $('iTime').textContent = $('iFootTime').textContent = i.time;
  $('iOwner').textContent = i.owner; $('iAbout').textContent = L(i.about); $('iAddr').textContent = $('iFootAddr').textContent = i.addr;
  $('iPay').textContent = i.pay;
  $('iPhone').href = 'tel:+' + dig(i.phone); $('iWa').href = $('waFloat').href = 'https://wa.me/' + waNum(i.wa) + '?text=' + encodeURIComponent(t('wa_text'));
  const av = $('iAv'); av.textContent = '';
  if (i.ownerImg) { const im = new Image(); im.src = i.ownerImg; im.alt = i.owner; av.append(im); }
  else av.textContent = String(i.owner || '').split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
  $('iShop').hidden = !i.shopImg; if (i.shopImg) $('iShop').src = i.shopImg;
  const tel = 'tel:+' + dig(i.phone);
  $('iStripLink').href = $('iFootTel').href = $('ctaCall').href = tel; $('iCtaPhone').textContent = i.phone;
  $('iMail').textContent = $('iFootMail').textContent = i.email || ''; $('iMail').href = $('iFootMail').href = 'mailto:' + (i.email || '');
  const safe = u => /^https:\/\//i.test(u || '') ? u : '';
  const soc = [['Instagram', safe(i.insta)], ['Facebook', safe(i.fb)]].filter(x => x[1]);
  const html = soc.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('');
  $('iSoc').innerHTML = $('iFootSoc').innerHTML = html ? `<span class="soc">${html}</span>` : '';
  $('iSoc').hidden = $('iSocDt').hidden = $('iFootSoc').hidden = !soc.length;
}

/* ---------- nav ---------- */
function nav() {
  let h = [['#catalogue', t('n_cat')], ['#extra', 'GST / ITR'], ['#contact', t('n_contact')]].map(([a, x]) => `<a href="${a}" data-scroll>${esc(x)}</a>`).join('');
  if (!me) h += `<a href="#login">${esc(t('login'))}</a><a class="btn" href="#signup">${esc(t('signup'))}</a>`;
  $('nav').innerHTML = h;
  userMenu();
}
const initials = n => String(n || '').trim().split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase() || '?';
function userMenu() {
  const box = $('ubox'); box.hidden = !me;
  if (!me) { box.innerHTML = ''; return; }
  const av = me.photo ? `<img src="${esc(me.photo)}" alt="" referrerpolicy="no-referrer">` : esc(initials(me.name || me.email));
  const first = (me.name || me.email).split(/[\s@]/)[0];
  box.innerHTML = `<button type="button" class="ubtn" id="ubtn" aria-haspopup="menu" aria-expanded="false"><span class="uav">${av}</span><span class="uname">${esc(first)}</span><svg class="uchev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
    <div class="umenu" id="umenu" role="menu" hidden>
      <div class="uhead"><span class="uav big">${av}</span><div><b>${esc(me.name || first)}</b><span class="umail">${esc(me.email)}</span></div></div>
      ${me.admin ? `<a role="menuitem" href="#admin"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>${esc(t('n_admin'))}</a>`
        : `<a role="menuitem" href="#profile"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>${esc(t('n_account'))}</a>
      <a role="menuitem" href="#dashboard"><svg viewBox="0 0 24 24"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>${esc(t('my_reqs'))}</a>`}
      <hr>
      <button type="button" role="menuitem" class="uout" id="logout"><svg viewBox="0 0 24 24"><path d="M10 17l-5-5 5-5M5 12h11M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/></svg>${esc(t('n_logout'))}</button>
    </div>`;
  const btn = $('ubtn'), menu = $('umenu');
  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.onclick = e => { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', String(!menu.hidden)); if (!menu.hidden) $('nav').classList.remove('open'); };
  menu.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  $('logout').onclick = async () => { close(); await signOut(auth); location.hash = 'home'; };
}
document.addEventListener('click', e => { const m = $('umenu'); if (m && !m.hidden && !e.target.closest('#ubox')) { m.hidden = true; $('ubtn')?.setAttribute('aria-expanded', 'false'); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const m = $('umenu'); if (m && !m.hidden) { m.hidden = true; $('ubtn')?.focus(); } } });
$('menuBtn').onclick = () => $('nav').classList.toggle('open');
$('nav').addEventListener('click', e => { if (e.target.closest('a,button')) $('nav').classList.remove('open'); });

/* ---------- home + product pages ---------- */
const feats = f => `<ul>${(f || []).map(x => `<li>${esc(L(x))}</li>`).join('')}</ul>`;
const thumb = (p, c) => p.img ? `<img src="${esc(p.img)}" alt="${esc(L(p.n))}">` : (ART[c.a] || ART.gen);
function home() {
  $('catList').innerHTML = !catLoaded ? `<p class="note">${esc(t('loading'))}</p>` : catsWithItems().map(c => { const k = c.items.length;
    return `<div class="item"><div class="pic" style="background:${BG[c.a] || BG.gen}">${ART[c.a] || ART.gen}${k ? `<span class="count">${esc(t('designs', {n:k}))}</span>` : ''}</div><div class="tx"><h3>${esc(L(c.n))}</h3><p>${esc(L(c.d))}</p>${feats(c.f)}${k ? `<a class="btn" href="#cat-${esc(c.id)}">${esc(t('view_n', {n:k}))}</a>` : `<button data-svc="${esc(c.id)}">${esc(t('req'))}</button>`}</div></div>`; }).join('');
  $('taxList').innerHTML = TAX.map(x => `<div class="tcard">${ART[x.a]}<div><h3>${esc(L(x.n))}</h3><p>${esc(L(x.d))}</p>${feats(x.f)}<button data-svc="${x.id}">${esc(t('req'))}</button></div></div>`).join('');
}
function home2() { quickOptions(); }
function prodPage(c) {
  $('pTitle').textContent = L(c.n); $('pDesc').textContent = L(c.d) + ' ' + t('p_desc');
  $('pGrid').innerHTML = c.items.map(p => `<div class="pc"><div class="im" style="background:${BG[c.a] || BG.gen}">${thumb(p, c)}</div><div class="tx"><h3>${esc(L(p.n))}</h3><p>${esc(L(p.d))}</p><div class="pbtns"><button data-svc="${esc(c.id)}" data-prod="${esc(p.id)}">${esc(t('want'))}</button><a class="btn ghost wab" href="https://wa.me/${waNum(info.wa)}?text=${encodeURIComponent(t('wa_prod', {d: L(p.n), c: L(c.n)}))}" target="_blank" rel="noopener">${esc(t('wa_btn'))}</a></div></div></div>`).join('')
    + `<div class="pc" style="justify-content:center;padding:20px;text-align:center"><h3>${esc(t('custom_h'))}</h3><p>${esc(t('custom_p'))}</p><button class="ghost" data-svc="${esc(c.id)}">${esc(t('custom_btn'))}</button></div>`;
}

/* ---------- routing ---------- */
function show(v) { document.querySelectorAll('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v)); }
function route() {
  const h = location.hash.slice(1) || 'home';
  nav();
  const needAuth = ['dashboard', 'admin', 'profile'].includes(h);
  if (needAuth && !authReady) { show('wait'); return; }
  if (h === 'login' || h === 'signup') { if (me) { location.hash = me.admin ? 'admin' : 'dashboard'; return; } show('auth'); setMode(h); scrollTo(0, 0); return; }
  if (h === 'profile') { if (!me) { location.hash = 'login'; return; } if (me.admin) { location.hash = 'admin'; return; } show('profile'); const ed = !!me.phone;
    $('prKick').hidden = ed; $('prH').textContent = t(ed ? 'n_account' : 'pr_h'); $('prP').textContent = t(ed ? 'pr_edit_p' : 'pr_p'); $('prBtn').textContent = t(ed ? 'save' : 'pr_btn'); $('prMail').textContent = me.email || ''; $('pErr').textContent = '';
    $('pName').value = me.name || ''; $('pPhone').value = me.phone || ''; $('pUser').value = me.username || ''; $('pUserMsg').textContent = '';
    pwSetup(ed); scrollTo(0, 0); return; }
  if (h === 'dashboard') { if (!me) { location.hash = 'login'; return; } if (me.admin) { location.hash = 'admin'; return; } if (!me.phone) { location.hash = 'profile'; return; } show('dash'); dash(); scrollTo(0, 0); return; }
  if (h === 'admin') { if (!me || !me.admin) { location.hash = 'login'; return; } show('admin'); admin(); scrollTo(0, 0); return; }
  if (h.startsWith('cat-')) { const c = catsWithItems().find(x => x.id === h.slice(4)); if (c) { show('prod'); prodPage(c); return; } if (!catLoaded) { show('wait'); return; } }
  show('home'); home(); home2();
  if (['catalogue', 'contact', 'how', 'extra', 'quick'].includes(h)) requestAnimationFrame(() => $(h).scrollIntoView());
}

/* ---------- login / signup ---------- */
let mode = 'login';
function setMode(m) { mode = m; const s = m === 'signup';
  $('tLogin').classList.toggle('on', !s); $('tSignup').classList.toggle('on', s);
  $('fName').hidden = !s; $('fPhone').hidden = !s; $('fUser').hidden = !s; $('forgot').hidden = s;
  $('aEmailL').textContent = t(s ? 'f_email' : 'f_email_user'); $('aEmail').type = s ? 'email' : 'text'; $('aEmail').autocomplete = s ? 'email' : 'username'; $('aBtn').textContent = t(s ? 'btn_create' : 'btn_login');
  $('authTitle').textContent = t(s ? 'create' : 'welcome'); $('aErr').textContent = '';
  $('aPass').autocomplete = s ? 'new-password' : 'current-password';
}
const authErr = e => { const c = e?.code || '';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found') || c.includes('invalid-email')) return t('e_wrong');
  if (c.includes('email-already-in-use')) return t('e_exists');
  if (c.includes('weak-password')) return t('e_weak');
  if (c.includes('popup-closed') || c.includes('cancelled-popup')) return t('e_popup');
  if (c.includes('operation-not-allowed')) return t('e_provider');
  if (c.includes('unauthorized-domain')) return t('e_domain');
  if (c.includes('network-request-failed')) return t('e_net');
  return t('e_generic') + (c ? ' (' + c + ')' : ''); };
const okPhone = p => p.replace(/\D/g, '').length >= 10;
/* ---------- usernames ---------- */
const UNAME = /^[a-z0-9_.]{3,20}$/;
const normU = v => String(v || '').trim().toLowerCase();
async function unameFree(u) { try { const d = await getDoc(doc(db, 'usernames', u)); return !d.exists() || (me && d.data().uid === me.uid); } catch (e) { return true; } }
function watchU(inp, msg) { let tm;
  inp.addEventListener('input', () => { clearTimeout(tm); const u = normU(inp.value); msg.className = 'umsg';
    if (!u) { msg.textContent = ''; return; }
    if (!UNAME.test(u)) { msg.textContent = t('e_user_fmt'); msg.className = 'umsg bad'; return; }
    msg.textContent = '…';
    tm = setTimeout(async () => { const ok = await unameFree(u); if (normU(inp.value) !== u) return; msg.textContent = t(ok ? 'user_ok' : 'e_user_taken'); msg.className = 'umsg ' + (ok ? 'ok' : 'bad'); }, 400); }); }
watchU($('aUser'), $('aUserMsg')); watchU($('pUser'), $('pUserMsg'));
// "ramesh_k" or "ramesh@gmail.com" -> email ('' when the username does not exist)
async function toEmail(v) { v = String(v || '').trim(); if (!v) return ''; if (v.includes('@')) return v.toLowerCase();
  const d = await getDoc(doc(db, 'usernames', normU(v))); return d.exists() ? d.data().email : ''; }
async function saveProfile(uid, email, name, phone, username, oldU, joined) {
  const b = writeBatch(db);
  if (username !== oldU) { b.set(doc(db, 'usernames', username), {uid, email}); if (oldU) b.delete(doc(db, 'usernames', oldU)); }
  b.set(doc(db, 'users', uid), {name, phone, email, username, joined});
  await b.commit();
}
async function checkU(u, errEl) {
  if (!UNAME.test(u)) { errEl.textContent = t('e_user_fmt'); return false; }
  if (!(await unameFree(u))) { errEl.textContent = t('e_user_taken'); return false; }
  return true; }

$('tLogin').onclick = () => location.hash = 'login'; $('tSignup').onclick = () => location.hash = 'signup';
const gProvider = new GoogleAuthProvider(); gProvider.setCustomParameters({prompt: 'select_account'});
// Login with Google needs an existing account; Sign up with Google needs a new one.
async function checkGoogle(cred, gmode) {
  const u = cred.user, isAdm = u.emailVerified && ADMIN_EMAILS.includes((u.email || '').toLowerCase());
  let exists = false; try { exists = (await getDoc(doc(db, 'users', u.uid))).exists(); } catch (e) {}
  const isNew = getAdditionalUserInfo(cred)?.isNewUser;
  if (gmode === 'signup' && (exists || isAdm)) { await signOut(auth); return 'e_g_exists'; }
  if (gmode === 'login' && !exists && !isAdm) { if (isNew) { try { await deleteUser(u); } catch (e) { await signOut(auth); } } else await signOut(auth); return 'e_g_none'; }
  return '';
}
async function finishGoogle(err) {
  authBusy = false; try { sessionStorage.removeItem('hpp-g-mode'); } catch (e) {}
  if (err) { me = null; if (!/^#(login|signup)$/.test(location.hash)) location.hash = mode; else route(); setTimeout(() => $('aErr').textContent = t(err), 0); return; }
  await handleAuth(auth.currentUser);
}
$('gBtn').onclick = async () => { $('aErr').textContent = ''; const gmode = mode;
  authBusy = true;
  try { const cred = await signInWithPopup(auth, gProvider); await finishGoogle(await checkGoogle(cred, gmode)); }
  catch (e) { console.error('Google sign-in failed:', e?.code, e);
    // some phones and in-app browsers block popups: fall back to a full-page redirect
    if (/popup-blocked|operation-not-supported-in-this-environment/.test(e?.code || '')) {
      try { sessionStorage.setItem('hpp-g-mode', gmode); await signInWithRedirect(auth, gProvider); return; } catch (e2) { e = e2; } }
    authBusy = false; try { sessionStorage.removeItem('hpp-g-mode'); } catch (x) {}
    $('aErr').textContent = authErr(e); if (auth.currentUser && !me) handleAuth(auth.currentUser); } };
getRedirectResult(auth).then(async cred => {
  let gmode = ''; try { gmode = sessionStorage.getItem('hpp-g-mode') || ''; } catch (e) {}
  if (!gmode) return;
  if (!cred) { await finishGoogle(''); return; }
  await finishGoogle(await checkGoogle(cred, gmode));
}).catch(e => { console.error('Google redirect sign-in failed:', e?.code, e); authBusy = false; try { sessionStorage.removeItem('hpp-g-mode'); } catch (x) {} $('aErr').textContent = authErr(e); handleAuth(auth.currentUser); });
$('forgot').onclick = async () => { const v = $('aEmail').value.trim(); if (!v) { $('aErr').textContent = t('e_reset'); return; }
  try { const email = await toEmail(v); if (!email) { $('aErr').textContent = t('e_no_user'); return; }
    await sendPasswordResetEmail(auth, email); $('aErr').textContent = ''; toast(t('reset_sent')); } catch (e) { $('aErr').textContent = authErr(e); } };
$('authForm').addEventListener('submit', async e => { e.preventDefault();
  const idv = $('aEmail').value.trim(), pass = $('aPass').value;
  if (!idv || !pass) { $('aErr').textContent = t('e_both'); return; }
  $('aBtn').disabled = true;
  try {
    if (mode === 'signup') {
      const name = $('aName').value.trim(), phone = $('aPhone').value.trim(), uname = normU($('aUser').value), email = idv.toLowerCase();
      if (!name || !phone) { $('aErr').textContent = t('e_np'); return; }
      if (!okPhone(phone)) { $('aErr').textContent = t('e_phone10'); return; }
      if (!email.includes('@')) { $('aErr').textContent = t('e_email'); return; }
      if (!(await checkU(uname, $('aErr')))) return;
      pendingProfile = {name, phone, username:uname};
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await saveProfile(cred.user.uid, email, name, phone, uname, '', today());
      if (me && me.uid === cred.user.uid) { me.name = name; me.phone = phone; me.username = uname; userMenu(); if (location.hash !== '#dashboard') location.hash = 'dashboard'; }
    } else {
      const email = await toEmail(idv);
      if (!email) { $('aErr').textContent = t('e_no_user'); return; }
      await signInWithEmailAndPassword(auth, email, pass);
    }
    $('authForm').reset();
  } catch (err) { console.error('Email auth failed:', err?.code, err); $('aErr').textContent = authErr(err); }
  finally { $('aBtn').disabled = false; }
});
$('profForm').addEventListener('submit', async e => { e.preventDefault();
  const name = $('pName').value.trim(), phone = $('pPhone').value.trim(), uname = normU($('pUser').value);
  if (!name || !phone) { $('pErr').textContent = t('e_np'); return; }
  if (!okPhone(phone)) { $('pErr').textContent = t('e_phone10'); return; }
  if (!(await checkU(uname, $('pErr')))) return;
  $('pErr').textContent = '';
  const first = !me.phone;
  try { await saveProfile(me.uid, me.email, name, phone, uname, me.username || '', me.joined || today());
    me.name = name; me.phone = phone; me.username = uname; userMenu();
    if (first) location.hash = 'dashboard'; else { toast(t('acc_saved')); $('rPhone').value = phone; } }
  catch (err) { console.error('Profile save failed:', err?.code, err); $('pErr').textContent = t('e_generic'); }
});

/* ---------- password: change, set (Google accounts), reset by email ---------- */
const hasPw = () => (auth.currentUser?.providerData || []).some(p => p.providerId === 'password');
function pwSetup(show) {
  $('pwForm').hidden = !show; if (!show) return;
  const pw = hasPw();
  $('pwCurL').hidden = !pw; $('pwMail').hidden = !pw;
  $('pwH').textContent = t(pw ? 'pw_change' : 'pw_set'); $('pwP').textContent = t(pw ? 'pw_change_p' : 'pw_set_p'); $('pwBtn').textContent = t(pw ? 'pw_change' : 'pw_set');
  $('pwCur').value = ''; $('pwNew').value = ''; $('pwErr').textContent = '';
}
$('pwForm').addEventListener('submit', async e => { e.preventDefault();
  const cur = $('pwCur').value, nw = $('pwNew').value, u = auth.currentUser, pw = hasPw();
  if (nw.length < 6) { $('pwErr').textContent = t('e_weak'); return; }
  if (pw && !cur) { $('pwErr').textContent = t('e_pw_cur'); return; }
  $('pwBtn').disabled = true;
  try {
    if (pw) { await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, cur)); await updatePassword(u, nw); }
    else await linkWithCredential(u, EmailAuthProvider.credential(u.email, nw));
    toast(t('pw_done')); pwSetup(true);
  } catch (err) { const c = err?.code || ''; console.error('Password change failed:', c, err);
    $('pwErr').textContent = /wrong-password|invalid-credential/.test(c) ? t('e_pw_cur') : /requires-recent-login/.test(c) ? t('e_relogin') : authErr(err); }
  finally { $('pwBtn').disabled = false; }
});
$('pwMail').onclick = async () => { try { await sendPasswordResetEmail(auth, me.email); toast(t('reset_sent')); } catch (err) { $('pwErr').textContent = authErr(err); } };

/* ---------- picking a service from anywhere ---------- */
let pick = '', pickProd = '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-svc]');
  if (b) { pick = b.dataset.svc; pickProd = b.dataset.prod || '';
    if (!me || me.admin) { quickPick(pick, pickProd); pick = ''; pickProd = ''; if (location.hash === '#quick') { $('quick').scrollIntoView({behavior:'smooth'}); } else location.hash = 'quick'; return; }
    if (location.hash === '#dashboard') route(); else location.hash = 'dashboard'; return; }
  const a = e.target.closest('a[data-scroll]');
  if (a && $('v-home').classList.contains('on')) { e.preventDefault(); const id = a.getAttribute('href').slice(1); history.replaceState(null, '', '#' + id); $(id).scrollIntoView({behavior:'smooth'}); }
});

/* ---------- customer dashboard ---------- */
let cur = '', curProd = '';
const prodOf = (sid, pid) => (findSvc(sid)?.items || []).find(p => p.id === pid);
function showPicked() { const b = $('pickedBox'), p = prodOf(cur, curProd); b.hidden = !p;
  b.innerHTML = p ? `<div class="picked"><span>${esc(t('picked'))} ${esc(L(p.n))}</span><button type="button" class="ghost" id="unpick">${esc(t('remove'))}</button></div>` : '';
  if (p) $('unpick').onclick = () => { curProd = ''; showPicked(); }; }
function setSvc(id) { if (id !== cur) curProd = ''; cur = id; showPicked();
  const tax = findSvc(id)?.kind === 'tax';
  document.querySelectorAll('#svcPick button').forEach(b => b.classList.toggle('on', b.dataset.id === id));
  $('gPrint').hidden = tax; $('gTax').hidden = !tax;
  $('descL').textContent = t(tax ? 'desc_t' : 'desc_p'); $('rDesc').placeholder = t(tax ? 'desc_t_ph' : 'desc_p_ph'); $('fileL').textContent = t(tax ? 'file_t' : 'file_p');
}
const stBadge = s => `<span class="st" style="background:${STC[s]}1f;color:${STC[s]}">${esc(t('st')[s])}</span>`;
function myList() {
  const mine = [...myReqs].sort((a, b) => (b.createdAt?.seconds || 9e9) - (a.createdAt?.seconds || 9e9));
  $('myReqs').innerHTML = mine.length ? mine.map(r => `<div class="req"><div class="top"><b>${esc(L(r.svc))}${r.kind === 'tax' || !r.qty ? '' : ' · ' + esc(r.qty) + ' ' + esc(t('pcs'))}</b>${stBadge(r.st)}</div><p>${r.kind === 'tax' ? esc(t('tasks')[r.task]) + (r.period ? ' · ' + esc(r.period) : '') : (r.prod ? esc(t('design')) + ': ' + esc(L(r.prod)) + ' · ' : '') + (esc(r.desc) || '—')}</p><p>${esc(t('sent'))}: ${esc(r.at)}${r.date ? ' · ' + esc(t('need_by')) + ': ' + esc(r.date) : ''}</p><div class="track">${t('st').map((_, i) => `<i class="${i <= r.st ? 'done' : ''}"></i>`).join('')}</div></div>`).join('') : `<p class="note">${esc(t('none'))}</p>`;
}
function dash(listOnly) {
  if (listOnly) { myList(); return; }
  $('hello').textContent = t('hello', {name: me.name});
  $('svcPick').innerHTML = allSvc().map(s => `<button type="button" data-id="${esc(s.id)}">${esc(L(s.n))}</button>`).join('');
  $('svcPick').querySelectorAll('button').forEach(b => b.onclick = () => setSvc(b.dataset.id));
  setSvc(pick && findSvc(pick) ? pick : (findSvc(cur) ? cur : (catsWithItems()[0]?.id || TAX[0].id)));
  if (pick && pickProd) { curProd = pickProd; showPicked(); } pick = ''; pickProd = '';
  if (!$('rPhone').value) $('rPhone').value = me.phone || '';
  $('rDate').min = today();
  myList();
}
$('reqForm').addEventListener('submit', async e => { e.preventDefault();
  const s = findSvc(cur), tax = s?.kind === 'tax', phone = $('rPhone').value.trim(), qty = +$('rQty').value;
  if (!s) return;
  if (!tax && (!qty || qty < 1)) { $('rErr').textContent = t('e_qty'); return; }
  if (!phone) { $('rErr').textContent = t('e_phone'); return; }
  $('rErr').textContent = '';
  const p = prodOf(cur, curProd), btn = e.submitter || $('reqForm').querySelector('[type=submit]');
  const r = {uid:me.uid, name:me.name, email:me.email, svc:s.n, prod:tax || !p ? '' : p.n, kind:tax ? 'tax' : 'print',
    desc:$('rDesc').value.trim().slice(0, 2000), file:[...$('rFile').files].map(f => f.name).join(', ').slice(0, 300), phone:phone.slice(0, 20), st:0, at:today(), createdAt:serverTimestamp()};
  if (tax) Object.assign(r, {task:+$('rTask').value, period:$('rPeriod').value.trim()});
  else Object.assign(r, {qty, size:$('rSize').value.trim(), paper:+$('rPaper').value, date:$('rDate').value});
  btn.disabled = true; const old = btn.textContent; btn.textContent = t('sending');
  try {
    await addDoc(collection(db, 'requests'), r);
    $('reqForm').reset(); curProd = ''; showPicked(); $('rPhone').value = me.phone || '';
    $('rOk').hidden = false; $('rOk').textContent = t('ok', {phone});
  } catch (err) { $('rErr').textContent = t('e_generic'); }
  finally { btn.disabled = false; btn.textContent = old; }
});

/* ---------- quick request (no login) ---------- */
let qSel = '', qProd = '';
function quickOptions() {
  const sel = $('qSvc'); if (!sel) return;
  const keep = qSel || sel.value;
  sel.innerHTML = allSvc().map(s => `<option value="${esc(s.id)}">${esc(L(s.n))}</option>`).join('');
  if (keep && findSvc(keep)) sel.value = keep;
  if (me && !me.admin) { if (!$('qName').value) $('qName').value = me.name || ''; if (!$('qPhone').value) $('qPhone').value = me.phone || ''; }
  $('qDate').min = today(); quickKind(); quickShowPick();
}
function quickKind() { const tax = findSvc($('qSvc').value)?.kind === 'tax'; $('qQtyL').hidden = tax; $('qDateL').hidden = tax; }
function quickShowPick() { const b = $('qPicked'), p = prodOf($('qSvc').value, qProd); b.hidden = !p;
  b.innerHTML = p ? `<div class="picked"><span>${esc(t('picked'))} ${esc(L(p.n))}</span><button type="button" class="ghost" id="qUnpick">${esc(t('remove'))}</button></div>` : '';
  if (p) $('qUnpick').onclick = () => { qProd = ''; quickShowPick(); }; }
function quickPick(id, pid) { qSel = id; qProd = pid || ''; quickOptions(); }
$('qSvc').addEventListener('change', () => { qSel = $('qSvc').value; qProd = ''; quickKind(); quickShowPick(); });
$('qForm').addEventListener('submit', async e => { e.preventDefault();
  const name = $('qName').value.trim(), phone = $('qPhone').value.trim(), s = findSvc($('qSvc').value), tax = s?.kind === 'tax';
  if (!name || !phone) { $('qErr').textContent = t('e_np'); return; }
  if (!okPhone(phone)) { $('qErr').textContent = t('e_phone10'); return; }
  if (!s) return;
  $('qErr').textContent = '';
  const p = prodOf(s.id, qProd), qty = +$('qQty').value || 0;
  const r = {uid: me && !me.admin ? me.uid : 'guest', guest: !(me && !me.admin), name: name.slice(0, 80), email: me?.email || '', svc: s.n, prod: tax || !p ? '' : p.n, kind: tax ? 'tax' : 'print',
    desc: $('qDesc').value.trim().slice(0, 2000), file: '', phone: phone.slice(0, 20), st: 0, at: today(), createdAt: serverTimestamp()};
  if (tax) Object.assign(r, {task: s.id === 't2' ? 4 : 3, period: ''}); else Object.assign(r, {qty, size: '', paper: 0, date: $('qDate').value});
  const btn = $('qBtn'); btn.disabled = true; const old = btn.textContent; btn.textContent = t('sending');
  try {
    await addDoc(collection(db, 'requests'), r);
    $('qForm').querySelectorAll('input,textarea').forEach(x => x.value = ''); qProd = ''; quickShowPick();
    $('qOk').hidden = false; $('qOk').textContent = t('q_ok', {name, phone});
  } catch (err) { $('qErr').textContent = t('e_generic'); }
  finally { btn.disabled = false; btn.textContent = old; }
});

/* ---------- admin ---------- */
let atab = 'reqs';
document.querySelectorAll('.atabs button').forEach(b => b.onclick = () => { atab = b.dataset.t; document.querySelectorAll('.atabs button').forEach(x => x.classList.toggle('on', x === b)); admin(); });
function admin() {
  let hid = false; try { hid = localStorage.getItem('hpp-seed-hide') === '1'; } catch (e) {}
  $('seedBox').hidden = hid || !(catLoaded && STARTER.some(c => !cats.find(x => x.id === c.id)));
  const n = s => allReqs.filter(r => r.st === s).length;
  const k = [[t('k_new'), n(0), '#c2185b'], [t('k_prog'), n(1) + n(2), '#0077b6'], [t('k_ready'), n(3), '#c48a00'], [t('k_cust'), users.length, '#1d1320']];
  $('kpis').innerHTML = k.map(([x, v, c]) => `<div class="kpi"><b>${v}</b><span><i style="background:${c}"></i>${esc(x)}</span></div>`).join('');
  $('aReqs').hidden = atab !== 'reqs'; $('aUsers').hidden = atab !== 'users'; $('aCat').hidden = atab !== 'cat'; $('aInfo').hidden = atab !== 'info';
  const q = $('aSearch').value.trim().toLowerCase(), f = $('aFilter').value;
  const rows = allReqs.filter(r => (f === '' || r.st === +f) && (!q || [r.name, r.phone, L(r.svc)].join(' ').toLowerCase().includes(q)))
    .sort((a, b) => a.st - b.st || (b.createdAt?.seconds || 9e9) - (a.createdAt?.seconds || 9e9));
  $('aBody').innerHTML = rows.map(r => {
    const svc = r.kind === 'tax' ? `${esc(L(r.svc))}<span class="tag">GST/ITR</span><br><span class="note">${esc(t('tasks')[r.task])}${r.period ? ' · ' + esc(r.period) : ''}</span>`
      : `${esc(L(r.svc))}${r.prod ? '<br><b>' + esc(L(r.prod)) + '</b>' : ''}<br><span class="note">${[r.qty ? esc(r.qty) + ' ' + esc(t('pcs')) : '', esc(r.size || '')].filter(Boolean).join(' · ')}</span>`;
    const meta = r.kind === 'tax' ? (r.file ? esc(t('docs')) + ': ' + esc(r.file) : '') : [esc(t('papers')[r.paper]), r.date ? esc(t('need_by')) + ' ' + esc(r.date) : '', r.file ? esc(t('file')) + ': ' + esc(r.file) : ''].filter(Boolean).join(' · ');
    const dig = String(r.phone || '').replace(/\D/g, ''), wa = dig.length === 10 ? '91' + dig : dig;
    return `<tr><td>${esc(r.at)}</td><td><b>${esc(r.name)}</b>${r.guest ? `<span class="tag">${esc(t('guest'))}</span>` : ''}<br><a href="tel:${esc(dig)}">${esc(r.phone)}</a> · <a href="https://wa.me/${esc(wa)}">WhatsApp</a></td><td>${svc}</td><td>${esc(r.desc) || '—'}<br><span class="note">${meta}</span></td><td><select data-id="${esc(r.id)}" aria-label="Status">${t('st').map((s, i) => `<option value="${i}" ${i === r.st ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></td></tr>`; }).join('') || `<tr><td colspan="5" class="note">${esc(t('no_res'))}</td></tr>`;
  const cnt = uid => allReqs.filter(r => r.uid === uid).length;
  $('uBody').innerHTML = users.map(u => `<tr><td><b>${esc(u.name)}</b>${u.username ? `<br><span class="note">@${esc(u.username)}</span>` : ''}</td><td>${esc(u.phone)}</td><td>${esc(u.email)}</td><td>${cnt(u.id)}</td><td>${esc(u.joined)}</td></tr>`).join('');
  if (atab === 'cat') catAdmin();
  if (atab === 'info') infoForm();
}
$('aSearch').addEventListener('input', admin); $('aFilter').addEventListener('change', admin);
$('aBody').addEventListener('change', async e => { const s = e.target.closest('select[data-id]'); if (!s) return;
  try { await updateDoc(doc(db, 'requests', s.dataset.id), {st:+s.value}); } catch (err) { toast(t('e_generic')); } });

$('seedBtn').onclick = async () => {
  $('seedBtn').disabled = true;
  try {
    const b = writeBatch(db), base = cats.length;
    STARTER.filter(c => !cats.find(x => x.id === c.id)).forEach((c, ci) => {
      b.set(doc(db, 'catalog', c.id), {n:c.n, d:c.d, a:c.a, f:c.f, order:base + ci});
      c.items.forEach(([n, d], i) => b.set(doc(db, 'products', c.id + '-' + i), {catId:c.id, n, d, img:'', order:i}));
    });
    if (!infoSaved) b.set(doc(db, 'settings', 'shop'), DEFAULT_INFO);
    await b.commit(); toast(t('seeded'));
  } catch (err) { toast(t('e_generic')); }
  $('seedBtn').disabled = false;
};
$('seedHide').onclick = () => { try { localStorage.setItem('hpp-seed-hide', '1'); } catch (e) {} $('seedBox').hidden = true; };

function catAdmin() {
  $('cBody').innerHTML = dbCats().map(c => `<div class="box cbox"><div class="chd"><span class="th" style="background:${BG[c.a] || BG.gen}">${ART[c.a] || ART.gen}</span><div><h3>${esc(L(c.n))}</h3><span class="note">${esc(L(c.d))} · ${c.items.length} ${esc(t('products'))}</span></div><button class="x" data-del="${esc(c.id)}">${esc(t('rm_cat'))}</button></div>
    <div class="plist">${c.items.map(p => `<div class="pi"><span class="im" style="background:${BG[c.a] || BG.gen}">${thumb(p, c)}</span><div><b>${esc(L(p.n))}</b><span>${esc(L(p.d))}</span></div><button class="x" data-pdel="${esc(p.id)}">${esc(t('remove'))}</button></div>`).join('') || `<p class="note" style="margin:0">${esc(t('no_prod'))}</p>`}</div>
    <form class="padd" data-cat="${esc(c.id)}"><input name="pn" placeholder="${esc(t('p_name_ph'))}"><input name="pd" placeholder="${esc(t('p_desc_ph'))}"><input name="img" type="file" accept="image/*" aria-label="Photo"><button type="submit">${esc(t('add_prod'))}</button></form></div>`).join('');
}
// Shrink an uploaded photo to a small JPEG so it fits inside a Firestore document (max 1 MB).
const shrink = (f, max = 640) => new Promise((ok, no) => { const r = new FileReader(); r.onerror = no; r.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => {
  const s = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
  cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); let q = .82, out = cv.toDataURL('image/jpeg', q);
  while (out.length > 300000 && q > .4) { q -= .1; out = cv.toDataURL('image/jpeg', q); }
  out.length > 600000 ? no(new Error('big')) : ok(out); }; im.src = r.result; }; r.readAsDataURL(f); });
$('cBody').addEventListener('submit', async e => { const f = e.target.closest('form[data-cat]'); if (!f) return; e.preventDefault();
  const n = f.elements.pn.value.trim(); if (!n) { f.elements.pn.focus(); return; }
  const btn = f.querySelector('button'); btn.disabled = true;
  try {
    let img = ''; const file = f.elements.img.files[0]; if (file) img = await shrink(file);
    await addDoc(collection(db, 'products'), {catId:f.dataset.cat, n, d:f.elements.pd.value.trim(), img, order:Date.now()});
    f.reset();
  } catch (err) { toast(err?.message === 'big' ? t('e_img') : t('e_generic')); }
  btn.disabled = false;
});
$('cBody').addEventListener('click', async e => {
  const pd = e.target.closest('[data-pdel]');
  try {
    if (pd) { await deleteDoc(doc(db, 'products', pd.dataset.pdel)); return; }
    const b = e.target.closest('[data-del]');
    if (b) { const id = b.dataset.del; const wb = writeBatch(db); prods.filter(p => p.catId === id).forEach(p => wb.delete(doc(db, 'products', p.id))); wb.delete(doc(db, 'catalog', id)); await wb.commit(); }
  } catch (err) { toast(t('e_generic')); }
});
$('catForm').addEventListener('submit', async e => { e.preventDefault(); const n = $('cName').value.trim(); if (!n) return;
  try { await addDoc(collection(db, 'catalog'), {n, a:'gen', d:$('cDesc').value.trim(), f:[], order:Date.now()}); $('catForm').reset(); } catch (err) { toast(t('e_generic')); } });

function infoForm() { const i = info; $('fOwner').value = i.owner; $('fPhone').value = i.phone; $('fWa').value = i.wa; $('fTime').value = i.time; $('fAddr').value = i.addr;
  $('fAboutEn').value = i.about?.en ?? i.about ?? ''; $('fAboutHi').value = i.about?.hi ?? ''; $('fPay').value = i.pay; $('fMail').value = i.email || ''; $('fInsta').value = i.insta || ''; $('fFb').value = i.fb || ''; $('fMsg').textContent = ''; }
$('infoForm').addEventListener('submit', async e => { e.preventDefault();
  const data = {owner:$('fOwner').value.trim() || info.owner, phone:$('fPhone').value.trim(), wa:$('fWa').value.trim(), time:$('fTime').value.trim(), addr:$('fAddr').value.trim(),
    about:{en:$('fAboutEn').value.trim(), hi:$('fAboutHi').value.trim()}, pay:$('fPay').value.trim(),
    email:$('fMail').value.trim(), insta:$('fInsta').value.trim(), fb:$('fFb').value.trim()};
  try {
    const o = $('fOwnerImg').files[0], sh = $('fShopImg').files[0];
    if (o) data.ownerImg = await shrink(o, 400); if (sh) data.shopImg = await shrink(sh, 900);
    await setDoc(doc(db, 'settings', 'shop'), data, {merge:true});
    $('fOwnerImg').value = ''; $('fShopImg').value = ''; $('fMsg').textContent = t('saved');
  } catch (err) { $('fMsg').textContent = err?.message === 'big' ? t('e_img') : t('e_generic'); }
});
$('fRmImg').onclick = async () => { try { await setDoc(doc(db, 'settings', 'shop'), {ownerImg:'', shopImg:''}, {merge:true}); $('fMsg').textContent = t('img_rm'); } catch (err) { $('fMsg').textContent = t('e_generic'); } };

/* ---------- start ---------- */
applyStatic(); renderInfo();
addEventListener('hashchange', route);
route();
