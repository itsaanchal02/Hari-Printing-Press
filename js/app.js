// Hari Printing Press — demo app logic
// NOTE: This demo keeps all data in the browser (localStorage). For the live site,
// replace the `db` load/save functions with Firebase (Auth + Firestore + Storage).
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => { const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };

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
 gen:'<svg viewBox="0 0 110 140"><rect width="110" height="140" rx="6" fill="#fff"/><rect x="12" y="14" width="56" height="10" rx="4" fill="#1d1320"/><rect x="12" y="34" width="86" height="40" rx="4" fill="#c2185b"/><rect x="12" y="86" width="80" height="6" rx="3" fill="#d7cbdc"/><rect x="12" y="98" width="64" height="6" rx="3" fill="#d7cbdc"/></svg>'
};
const BG = {wed:'#ffe2ec',pam:'#fff3c4',vis:'#e2d8f0',bill:'#d8ecf7',gen:'#f1e6ee'};
const STC = ['#c2185b','#0077b6','#7a4dd6','#c48a00','#1a8a52'];

/* ---------- data ---------- */
const B = (en, hi) => ({en, hi});
const P = (id, n, d) => ({id, n, d, img:''});
const TAX = [
 {id:'t0', kind:'tax', a:'gst', n:B('GST filing','GST फाइलिंग'), d:B('From registration to every monthly/quarterly return.','रजिस्ट्रेशन से लेकर हर महीने/तिमाही का रिटर्न।'),
  f:[B('GST registration','GST रजिस्ट्रेशन'),B('GSTR-1, GSTR-3B returns','GSTR-1, GSTR-3B रिटर्न'),B('Bills and accounts check','बिल और हिसाब की जाँच')]},
 {id:'t1', kind:'tax', a:'itr', n:B('Income Tax (ITR) filing','इनकम टैक्स (ITR) फाइलिंग'), d:B('Salaried, shop or business — ITR for everyone.','नौकरी, दुकान या बिज़नेस — सबका ITR।'),
  f:[B('ITR-1 to ITR-4','ITR-1 से ITR-4 तक'),B('Help with refunds','रिफ़ंड में मदद'),B('Advice if a notice arrives','नोटिस आए तो सलाह')]}
];
const seed = {v:4,
  info:{owner:'Sanjay Kumar', phone:'+91 94163 88827', wa:'+91 94163 88827', time:'Daily, 9 AM – 8 PM',
    addr:'Behind S L Complex, near Old Bus Stand, Baag Walla Mohalla, Samalkha, Panipat, Haryana 132101',
    about:B('Hari Printing Press has been trusted in Samalkha since 1998. From traditional letterpress and hand-set type printing to today\'s digital wedding cards — Sanjay Kumar personally looks after every order. Now GST and ITR filing for shops and businesses too.',
            'हरि प्रिंटिंग प्रेस 1998 से समालखा में लोगों का भरोसा है। पुरानी लेटरप्रेस और हैंड-सेट टाइप प्रिंटिंग से लेकर आज के डिजिटल शादी कार्ड तक — हर ऑर्डर संजय कुमार जी ख़ुद देखते हैं। अब दुकान और बिज़नेस के लिए GST और ITR फाइलिंग भी यहीं।'),
    pay:'Cash, UPI, Card (Visa, MasterCard, RuPay)', ownerImg:'', shopImg:''},
  cat:[
    {id:'c0', a:'wed', n:B('Wedding card PDF','शादी कार्ड PDF'), d:B('Digital wedding cards to send on WhatsApp.','WhatsApp पर भेजने वाले डिजिटल शादी कार्ड।'),
     f:[B('Hindu, Muslim, all designs','हिंदू, मुस्लिम, सभी डिज़ाइन'),B('Names, date, venue as you want','नाम, तारीख़, जगह आपके हिसाब से'),B('Printed copies on request','प्रिंट कॉपी भी चाहिए तो बताएँ')],
     items:[P('p01',B('Royal red & gold','रॉयल लाल-सुनहरा'),B('Traditional design with Ganesh ji','गणेश जी के साथ पारंपरिक डिज़ाइन')),P('p02',B('Floral pastel','फूलों वाला पेस्टल'),B('Soft colours, modern look','हल्के रंग, मॉडर्न लुक')),P('p03',B('Video + PDF combo','वीडियो + PDF कॉम्बो'),B('Short video invite plus PDF','छोटा वीडियो इनवाइट और PDF दोनों')),P('p04',B('Nikah card','निकाह कार्ड'),B('Green & gold, Urdu/Hindi text','हरा-सुनहरा, उर्दू/हिंदी टेक्स्ट'))]},
    {id:'c1', a:'pam', n:B('Pamphlet','पैम्फलेट'), d:B('For shop offers, coaching and promotions.','दुकान, कोचिंग, ऑफ़र के प्रचार के लिए।'),
     f:[B('A4 and A5 sizes','A4 और A5 साइज़'),B('Single or double side','एक या दोनों तरफ़'),B('We design it for you','डिज़ाइन हम बनाएँगे')],
     items:[P('p11',B('A4 single side','A4 एक तरफ़'),B('For offers and sales','ऑफ़र और सेल के लिए')),P('p12',B('A5 double side','A5 दोनों तरफ़'),B('Coaching and school admissions','कोचिंग और स्कूल एडमिशन')),P('p13',B('Menu card','मेन्यू कार्ड'),B('For dhabas and restaurants','ढाबा और रेस्टोरेंट के लिए'))]},
    {id:'c2', a:'vis', n:B('Visiting card','विज़िटिंग कार्ड'), d:B('Your identity on a small card.','आपकी पहचान, एक छोटे कार्ड पर।'),
     f:[B('Matt or glossy','मैट या ग्लॉसी'),B('Single / double side','सिंगल / डबल साइड'),B('100+ quantity','100 से ज़्यादा क्वांटिटी')],
     items:[P('p21',B('Simple matt card','सिंपल मैट कार्ड'),B('Clean and economical','साफ़ और किफ़ायती')),P('p22',B('Glossy double side','ग्लॉसी डबल साइड'),B('Colourful, with photo','रंगीन, फ़ोटो के साथ')),P('p23',B('Premium thick card','प्रीमियम मोटा कार्ड'),B('Textured paper','टेक्सचर्ड पेपर'))]},
    {id:'c3', a:'bill', n:B('Bill book','बिल बुक'), d:B('Reliable bill books for shops and businesses.','दुकान और बिज़नेस के लिए पक्की बिल बुक।'),
     f:[B('Duplicate / triplicate','डुप्लीकेट / ट्रिप्लीकेट'),B('With numbering','नंबरिंग के साथ'),B('GST bill format too','GST बिल फ़ॉर्मेट भी')],
     items:[P('p31',B('Simple bill book','सिंपल बिल बुक'),B('Duplicate, A5','डुप्लीकेट, A5')),P('p32',B('GST invoice book','GST इनवॉइस बुक'),B('With GST number and tax columns','GST नंबर और टैक्स कॉलम के साथ')),P('p33',B('Challan / receipt book','चालान / रसीद बुक'),B('Triplicate, numbered','ट्रिप्लीकेट, नंबरिंग'))]}
  ],
  users:[{id:'u0',name:'Admin',email:'admin@hari.in',pass:'admin123',role:'admin',phone:'',joined:today()},
         {id:'u1',name:'Ramesh Kumar',email:'ramesh@example.com',pass:'1234',role:'customer',phone:'98xxxxxx01',joined:'2026-12-10'},
         {id:'u2',name:'Sunita General Store',email:'sunita@example.com',pass:'1234',role:'customer',phone:'97xxxxxx22',joined:'2026-12-14'}],
  reqs:[{id:'r1',uid:'u1',svc:B('Wedding card PDF','शादी कार्ड PDF'),prod:B('Royal red & gold','रॉयल लाल-सुनहरा'),kind:'print',qty:1,size:'Mobile size',paper:5,date:'2027-01-05',desc:'Red-gold design, Ganesh ji on top, daughter\'s wedding 20 Jan',file:'',phone:'98xxxxxx01',st:2,at:'2026-12-12'},
        {id:'r2',uid:'u2',svc:B('GST filing','GST फाइलिंग'),kind:'tax',task:1,period:'Nov 2026',desc:'All November bills sent',file:'bills-nov.pdf',phone:'97xxxxxx22',st:0,at:'2026-12-17'},
        {id:'r3',uid:'u2',svc:B('Bill book','बिल बुक'),prod:B('GST invoice book','GST इनवॉइस बुक'),kind:'print',qty:10,size:'A5',paper:4,date:'2026-12-28',desc:'Shop name and GST number on top',file:'logo.png',phone:'97xxxxxx22',st:1,at:'2026-12-16'},
        {id:'r4',uid:'u1',svc:B('Visiting card','विज़िटिंग कार्ड'),kind:'print',qty:500,size:'3.5×2 inch',paper:2,date:'',desc:'Name, mobile, address — both sides',file:'',phone:'98xxxxxx01',st:4,at:'2026-12-02'}]
};
let db; try { db = JSON.parse(localStorage.getItem('hpp-db')); } catch (e) {}
if (!db || db.v !== 4) db = JSON.parse(JSON.stringify(seed));
let me = null; try { me = db.users.find(u => u.id === localStorage.getItem('hpp-me')) || null; } catch (e) {}
const save = () => { try { localStorage.setItem('hpp-db', JSON.stringify(db)); localStorage.setItem('hpp-me', me ? me.id : ''); } catch (e) {} };
const allSvc = () => [...db.cat.map(c => ({...c, kind:'print'})), ...TAX];
const findSvc = id => allSvc().find(s => s.id === id);

/* ---------- shop info ---------- */
function renderInfo() {
  const i = db.info, dig = x => String(x || '').replace(/\D/g, '');
  $('iStripPhone').textContent = $('iFoot').textContent = $('iPhone').textContent = i.phone;
  $('iStripTime').textContent = $('iTime').textContent = $('iFootTime').textContent = i.time;
  $('iOwner').textContent = i.owner; $('iAbout').textContent = L(i.about); $('iAddr').textContent = $('iFootAddr').textContent = i.addr;
  $('iPay').textContent = $('iPayTx').textContent = i.pay;
  $('iPhone').href = 'tel:+' + dig(i.phone); $('iWa').href = $('waFloat').href = 'https://wa.me/' + dig(i.wa);
  const av = $('iAv'); av.textContent = '';
  if (i.ownerImg) { const im = new Image(); im.src = i.ownerImg; im.alt = i.owner; av.append(im); }
  else av.textContent = i.owner.split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
  $('iShop').hidden = !i.shopImg; if (i.shopImg) $('iShop').src = i.shopImg;
}

/* ---------- nav ---------- */
function nav() {
  let h = [['#catalogue', t('n_cat')], ['#extra', 'GST / ITR'], ['#contact', t('n_contact')]].map(([a, x]) => `<a href="${a}" data-scroll>${esc(x)}</a>`).join('');
  if (!me) h += `<a href="#login">${esc(t('login'))}</a><a class="btn" href="#signup">${esc(t('signup'))}</a>`;
  else h += `<a href="${me.role === 'admin' ? '#admin' : '#dashboard'}">${esc(t(me.role === 'admin' ? 'n_admin' : 'n_account'))}</a><button class="ghost" id="logout" style="min-height:40px">${esc(t('n_logout'))}</button>`;
  $('nav').innerHTML = h;
  if (me) $('logout').onclick = () => { me = null; save(); location.hash = 'home'; route(); };
}
$('menuBtn').onclick = () => $('nav').classList.toggle('open');
$('nav').addEventListener('click', e => { if (e.target.closest('a,button')) $('nav').classList.remove('open'); });

/* ---------- home ---------- */
const feats = f => `<ul>${(f || []).map(x => `<li>${esc(L(x))}</li>`).join('')}</ul>`;
const thumb = (p, c) => p.img ? `<img src="${esc(p.img)}" alt="${esc(L(p.n))}">` : (ART[c.a] || ART.gen);
function home() {
  $('catList').innerHTML = db.cat.map(c => { const k = (c.items || []).length;
    return `<div class="item"><div class="pic" style="background:${BG[c.a] || BG.gen}">${ART[c.a] || ART.gen}${k ? `<span class="count">${esc(t('designs', {n:k}))}</span>` : ''}</div><div class="tx"><h3>${esc(L(c.n))}</h3><p>${esc(L(c.d))}</p>${feats(c.f)}${k ? `<a class="btn" href="#cat-${esc(c.id)}">${esc(t('view_n', {n:k}))}</a>` : `<button data-svc="${esc(c.id)}">${esc(t('req'))}</button>`}</div></div>`; }).join('');
  $('taxList').innerHTML = TAX.map(x => `<div class="tcard">${ART[x.a]}<div><h3>${esc(L(x.n))}</h3><p>${esc(L(x.d))}</p>${feats(x.f)}<button data-svc="${x.id}">${esc(t('req'))}</button></div></div>`).join('');
}
function prodPage(c) {
  $('pTitle').textContent = L(c.n); $('pDesc').textContent = L(c.d) + ' ' + t('p_desc');
  $('pGrid').innerHTML = (c.items || []).map(p => `<div class="pc"><div class="im" style="background:${BG[c.a] || BG.gen}">${thumb(p, c)}</div><div class="tx"><h3>${esc(L(p.n))}</h3><p>${esc(L(p.d))}</p><button data-svc="${esc(c.id)}" data-prod="${esc(p.id)}">${esc(t('want'))}</button></div></div>`).join('')
    + `<div class="pc" style="justify-content:center;padding:20px;text-align:center"><h3>${esc(t('custom_h'))}</h3><p>${esc(t('custom_p'))}</p><button class="ghost" data-svc="${esc(c.id)}">${esc(t('custom_btn'))}</button></div>`;
}

/* ---------- routing ---------- */
function show(v) { document.querySelectorAll('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v)); }
function route() {
  const h = location.hash.slice(1) || 'home';
  nav();
  if (h === 'login' || h === 'signup') { show('auth'); setMode(h); scrollTo(0, 0); return; }
  if (h === 'dashboard') { if (!me) { location.hash = 'login'; return; } if (me.role === 'admin') { location.hash = 'admin'; return; } show('dash'); dash(); scrollTo(0, 0); return; }
  if (h === 'admin') { if (!me || me.role !== 'admin') { location.hash = 'login'; return; } show('admin'); admin(); scrollTo(0, 0); return; }
  if (h.startsWith('cat-')) { const c = db.cat.find(x => x.id === h.slice(4)); if (c) { show('prod'); prodPage(c); scrollTo(0, 0); return; } }
  show('home'); home();
  if (['catalogue', 'contact', 'how', 'extra'].includes(h)) requestAnimationFrame(() => $(h).scrollIntoView());
}

/* ---------- auth ---------- */
let mode = 'login';
function setMode(m) { mode = m; const s = m === 'signup';
  $('tLogin').classList.toggle('on', !s); $('tSignup').classList.toggle('on', s);
  $('fName').hidden = !s; $('fPhone').hidden = !s; $('aBtn').textContent = t(s ? 'btn_create' : 'btn_login');
  $('authTitle').textContent = t(s ? 'create' : 'welcome'); $('aErr').textContent = '';
  $('aPass').autocomplete = s ? 'new-password' : 'current-password';
}
$('tLogin').onclick = () => location.hash = 'login'; $('tSignup').onclick = () => location.hash = 'signup';
$('authForm').addEventListener('submit', e => { e.preventDefault();
  const email = $('aEmail').value.trim().toLowerCase(), pass = $('aPass').value;
  if (!email || !pass) { $('aErr').textContent = t('e_both'); return; }
  if (mode === 'signup') {
    const name = $('aName').value.trim(), phone = $('aPhone').value.trim();
    if (!name || !phone) { $('aErr').textContent = t('e_np'); return; }
    if (db.users.some(u => u.email === email)) { $('aErr').textContent = t('e_exists'); return; }
    me = {id:'u' + Date.now(), name, email, pass, phone, role:'customer', joined:today()}; db.users.push(me);
  } else {
    const u = db.users.find(u => u.email === email && u.pass === pass);
    if (!u) { $('aErr').textContent = t('e_wrong'); return; } me = u;
  }
  save(); $('authForm').reset(); location.hash = me.role === 'admin' ? 'admin' : 'dashboard';
});

/* ---------- picking a service from anywhere ---------- */
let pick = '', pickProd = '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-svc]');
  if (b) { pick = b.dataset.svc; pickProd = b.dataset.prod || ''; const to = me ? (me.role === 'admin' ? 'admin' : 'dashboard') : 'signup'; if (location.hash === '#' + to) route(); else location.hash = to; return; }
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
function dash() {
  $('hello').textContent = t('hello', {name: me.name});
  $('svcPick').innerHTML = allSvc().map(s => `<button type="button" data-id="${esc(s.id)}">${esc(L(s.n))}</button>`).join('');
  $('svcPick').querySelectorAll('button').forEach(b => b.onclick = () => setSvc(b.dataset.id));
  setSvc(pick && findSvc(pick) ? pick : (findSvc(cur) ? cur : (db.cat[0]?.id || TAX[0].id)));
  if (pick && pickProd) { curProd = pickProd; showPicked(); } pick = ''; pickProd = '';
  if (!$('rPhone').value) $('rPhone').value = me.phone || '';
  $('rDate').min = today();
  const mine = db.reqs.filter(r => r.uid === me.id).sort((a, b) => b.at.localeCompare(a.at));
  $('myReqs').innerHTML = mine.length ? mine.map(r => `<div class="req"><div class="top"><b>${esc(L(r.svc))}${r.kind === 'tax' ? '' : ' · ' + esc(r.qty) + ' ' + esc(t('pcs'))}</b>${stBadge(r.st)}</div><p>${r.kind === 'tax' ? esc(t('tasks')[r.task]) + (r.period ? ' · ' + esc(r.period) : '') : (r.prod ? esc(t('design')) + ': ' + esc(L(r.prod)) + ' · ' : '') + (esc(r.desc) || '—')}</p><p>${esc(t('sent'))}: ${esc(r.at)}${r.date ? ' · ' + esc(t('need_by')) + ': ' + esc(r.date) : ''}</p><div class="track">${t('st').map((_, i) => `<i class="${i <= r.st ? 'done' : ''}"></i>`).join('')}</div></div>`).join('') : `<p class="note">${esc(t('none'))}</p>`;
}
$('reqForm').addEventListener('submit', e => { e.preventDefault();
  const s = findSvc(cur), tax = s?.kind === 'tax', phone = $('rPhone').value.trim(), qty = +$('rQty').value;
  if (!s) return;
  if (!tax && (!qty || qty < 1)) { $('rErr').textContent = t('e_qty'); return; }
  if (!phone) { $('rErr').textContent = t('e_phone'); return; }
  $('rErr').textContent = '';
  const p = prodOf(cur, curProd);
  const r = {id:'r' + Date.now(), uid:me.id, svc:s.n, prod:tax || !p ? '' : p.n, kind:tax ? 'tax' : 'print', desc:$('rDesc').value.trim(), file:[...$('rFile').files].map(f => f.name).join(', '), phone, st:0, at:today()};
  if (tax) Object.assign(r, {task:+$('rTask').value, period:$('rPeriod').value.trim()});
  else Object.assign(r, {qty, size:$('rSize').value.trim(), paper:+$('rPaper').value, date:$('rDate').value});
  db.reqs.push(r); save(); $('reqForm').reset(); curProd = ''; showPicked();
  $('rOk').hidden = false; $('rOk').textContent = t('ok', {phone});
  dash();
});

/* ---------- admin ---------- */
let atab = 'reqs';
document.querySelectorAll('.atabs button').forEach(b => b.onclick = () => { atab = b.dataset.t; document.querySelectorAll('.atabs button').forEach(x => x.classList.toggle('on', x === b)); admin(); });
function admin() {
  const n = s => db.reqs.filter(r => r.st === s).length;
  const k = [[t('k_new'), n(0), '#c2185b'], [t('k_prog'), n(1) + n(2), '#0077b6'], [t('k_ready'), n(3), '#c48a00'], [t('k_cust'), db.users.filter(u => u.role === 'customer').length, '#1d1320']];
  $('kpis').innerHTML = k.map(([x, v, c]) => `<div class="kpi" style="background:${c}"><b>${v}</b><span>${esc(x)}</span></div>`).join('');
  $('aReqs').hidden = atab !== 'reqs'; $('aUsers').hidden = atab !== 'users'; $('aCat').hidden = atab !== 'cat'; $('aInfo').hidden = atab !== 'info';
  const q = $('aSearch').value.trim().toLowerCase(), f = $('aFilter').value;
  const user = id => db.users.find(u => u.id === id) || {name:'?'};
  const rows = db.reqs.filter(r => (f === '' || r.st === +f) && (!q || [user(r.uid).name, r.phone, L(r.svc)].join(' ').toLowerCase().includes(q))).sort((a, b) => a.st - b.st || b.at.localeCompare(a.at));
  $('aBody').innerHTML = rows.map(r => {
    const svc = r.kind === 'tax' ? `${esc(L(r.svc))}<span class="tag">GST/ITR</span><br><span class="note">${esc(t('tasks')[r.task])}${r.period ? ' · ' + esc(r.period) : ''}</span>`
      : `${esc(L(r.svc))}${r.prod ? '<br><b>' + esc(L(r.prod)) + '</b>' : ''}<br><span class="note">${esc(r.qty)} ${esc(t('pcs'))} · ${esc(r.size || '—')}</span>`;
    const meta = r.kind === 'tax' ? (r.file ? esc(t('docs')) + ': ' + esc(r.file) : '') : [esc(t('papers')[r.paper]), r.date ? esc(t('need_by')) + ' ' + esc(r.date) : '', r.file ? esc(t('file')) + ': ' + esc(r.file) : ''].filter(Boolean).join(' · ');
    return `<tr><td>${esc(r.at)}</td><td><b>${esc(user(r.uid).name)}</b><br>${esc(t('mobile'))}: ${esc(r.phone)}</td><td>${svc}</td><td>${esc(r.desc) || '—'}<br><span class="note">${meta}</span></td><td><select data-id="${r.id}" aria-label="Status">${t('st').map((s, i) => `<option value="${i}" ${i === r.st ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></td></tr>`; }).join('') || `<tr><td colspan="5" class="note">${esc(t('no_res'))}</td></tr>`;
  $('uBody').innerHTML = db.users.filter(u => u.role === 'customer').map(u => `<tr><td><b>${esc(u.name)}</b></td><td>${esc(u.phone)}</td><td>${esc(u.email)}</td><td>${db.reqs.filter(r => r.uid === u.id).length}</td><td>${esc(u.joined)}</td></tr>`).join('');
  if (atab === 'cat') catAdmin();
  if (atab === 'info') infoForm();
}
$('aSearch').addEventListener('input', admin); $('aFilter').addEventListener('change', admin);
$('aBody').addEventListener('change', e => { const s = e.target.closest('select[data-id]'); if (!s) return; db.reqs.find(x => x.id === s.dataset.id).st = +s.value; save(); admin(); });

function catAdmin() {
  $('cBody').innerHTML = db.cat.map(c => `<div class="box cbox"><div class="chd"><span class="th" style="background:${BG[c.a] || BG.gen}">${ART[c.a] || ART.gen}</span><div><h3>${esc(L(c.n))}</h3><span class="note">${esc(L(c.d))} · ${(c.items || []).length} ${esc(t('products'))}</span></div><button class="x" data-del="${c.id}">${esc(t('rm_cat'))}</button></div>
    <div class="plist">${(c.items || []).map(p => `<div class="pi"><span class="im" style="background:${BG[c.a] || BG.gen}">${thumb(p, c)}</span><div><b>${esc(L(p.n))}</b><span>${esc(L(p.d))}</span></div><button class="x" data-pdel="${c.id}|${p.id}">${esc(t('remove'))}</button></div>`).join('') || `<p class="note" style="margin:0">${esc(t('no_prod'))}</p>`}</div>
    <form class="padd" data-cat="${c.id}"><input name="pn" placeholder="${esc(t('p_name_ph'))}"><input name="pd" placeholder="${esc(t('p_desc_ph'))}"><input name="img" type="file" accept="image/*" aria-label="Photo"><button type="submit">${esc(t('add_prod'))}</button></form></div>`).join('');
}
// shrink an uploaded photo so it fits in browser storage
const shrink = f => new Promise((ok, no) => { const r = new FileReader(); r.onerror = no; r.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => { const s = Math.min(1, 520 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = im.width * s; cv.height = im.height * s; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); ok(cv.toDataURL('image/jpeg', .8)); }; im.src = r.result; }; r.readAsDataURL(f); });
$('cBody').addEventListener('submit', async e => { const f = e.target.closest('form[data-cat]'); if (!f) return; e.preventDefault();
  const n = f.elements.pn.value.trim(); if (!n) { f.elements.pn.focus(); return; }
  let img = ''; const file = f.elements.img.files[0]; if (file) { try { img = await shrink(file); } catch (err) {} }
  const c = db.cat.find(x => x.id === f.dataset.cat); (c.items = c.items || []).push({id:'p' + Date.now(), n, d:f.elements.pd.value.trim(), img}); save(); catAdmin();
});
$('cBody').addEventListener('click', e => {
  const pd = e.target.closest('[data-pdel]');
  if (pd) { const [cid, pid] = pd.dataset.pdel.split('|'); const c = db.cat.find(x => x.id === cid); c.items = c.items.filter(p => p.id !== pid); save(); catAdmin(); return; }
  const b = e.target.closest('[data-del]');
  if (b) { db.cat = db.cat.filter(c => c.id !== b.dataset.del); save(); admin(); }
});
$('catForm').addEventListener('submit', e => { e.preventDefault(); const n = $('cName').value.trim(); if (!n) return;
  db.cat.push({id:'c' + Date.now(), n, a:'gen', d:$('cDesc').value.trim(), f:[], items:[]}); save(); $('catForm').reset(); admin(); });

function infoForm() { const i = db.info; $('fOwner').value = i.owner; $('fPhone').value = i.phone; $('fWa').value = i.wa; $('fTime').value = i.time; $('fAddr').value = i.addr;
  $('fAboutEn').value = i.about?.en ?? i.about ?? ''; $('fAboutHi').value = i.about?.hi ?? ''; $('fPay').value = i.pay; $('fMsg').textContent = ''; }
$('infoForm').addEventListener('submit', async e => { e.preventDefault(); const i = db.info;
  Object.assign(i, {owner:$('fOwner').value.trim() || i.owner, phone:$('fPhone').value.trim(), wa:$('fWa').value.trim(), time:$('fTime').value.trim(), addr:$('fAddr').value.trim(),
    about:{en:$('fAboutEn').value.trim(), hi:$('fAboutHi').value.trim()}, pay:$('fPay').value.trim()});
  try { const o = $('fOwnerImg').files[0], sh = $('fShopImg').files[0]; if (o) i.ownerImg = await shrink(o); if (sh) i.shopImg = await shrink(sh); } catch (err) {}
  save(); renderInfo(); $('fOwnerImg').value = ''; $('fShopImg').value = ''; $('fMsg').textContent = t('saved');
});
$('fRmImg').onclick = () => { db.info.ownerImg = ''; db.info.shopImg = ''; save(); renderInfo(); $('fMsg').textContent = t('img_rm'); };

/* ---------- start ---------- */
applyStatic(); renderInfo();
addEventListener('hashchange', route);
route();
}
