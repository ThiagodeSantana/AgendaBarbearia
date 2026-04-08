// ═══════════════════════════════════════════════════════════
//  LOJA.JS — banco de dados via Firebase Firestore
// ═══════════════════════════════════════════════════════════

// Estado global em memória (espelho do Firestore)
let DB = { users: [], services: [], appointments: [] };

let current = null;
let pick    = { svc: null, date: null, time: null };
let cal     = { y: new Date().getFullYear(), m: new Date().getMonth() };

// Listener em tempo real
let _unsubAppointments = null;

// ─── INICIALIZAÇÃO ─────────────────────────────────────────
async function initDB() {
  showLoader(true);
  try {
    await seedIfEmpty();
    await _loadUsers();
    await _loadServices();
    await _loadAppointments();
    _listenAppointments();
  } catch(e) {
    console.error('Erro ao carregar dados:', e);
    toast('Erro ao conectar ao banco de dados.', true);
  } finally {
    showLoader(false);
  }
}

function showLoader(on) {
  const el = document.getElementById('db-loader');
  if (el) el.style.display = on ? 'flex' : 'none';
}

// ─── USERS ─────────────────────────────────────────────────
async function _loadUsers() {
  const snap = await db.collection('users').get();
  DB.users = snap.docs.map(d => ({ ...d.data(), _docId: d.id }));
}

async function saveUser(user) {
  const docId = String(user.id);
  await db.collection('users').doc(docId).set(user);
  const idx = DB.users.findIndex(u => u.id === user.id);
  if (idx >= 0) DB.users[idx] = { ...user, _docId: docId };
  else          DB.users.push({ ...user, _docId: docId });
}

async function addUser(user) {
  user.id = Date.now();
  await saveUser(user);
  return user;
}

// ─── SERVICES ──────────────────────────────────────────────
async function _loadServices() {
  const snap = await db.collection('services').get();
  DB.services = snap.docs.map(d => ({ ...d.data(), _docId: d.id }));
}

async function _saveService(svc) {
  const docId = String(svc.id);
  await db.collection('services').doc(docId).set(svc);
  const idx = DB.services.findIndex(s => s.id === svc.id);
  if (idx >= 0) DB.services[idx] = { ...svc, _docId: docId };
  else          DB.services.push({ ...svc, _docId: docId });
}

async function _deleteService(id) {
  await db.collection('services').doc(String(id)).delete();
  DB.services = DB.services.filter(s => s.id !== id);
}

// ─── APPOINTMENTS ───────────────────────────────────────────
async function _loadAppointments() {
  const snap = await db.collection('appointments').get();
  DB.appointments = snap.docs.map(d => ({ ...d.data(), _docId: d.id }));
}

function _listenAppointments() {
  if (_unsubAppointments) _unsubAppointments();
  _unsubAppointments = db.collection('appointments')
    .onSnapshot(snap => {
      DB.appointments = snap.docs.map(d => ({ ...d.data(), _docId: d.id }));
      if (current?.role === 'admin') refreshAdmin();
      if (current?.role === 'client') {
        // atualiza lista de agendamentos do cliente se estiver visível
        const secApts = document.getElementById('sec-apts');
        if (secApts && secApts.classList.contains('on')) renderClientApts();
        // atualiza slots se calendário estiver visível
        if (pick.date) renderSlots();
      }
    });
}

async function _addAppointment(apt) {
  apt.id = Date.now();
  const docRef = await db.collection('appointments').add(apt);
  apt._docId = docRef.id;
  // Não adicionar ao DB.appointments aqui - o listener vai adicionar
  return apt;
}

async function _updateAptStatus(id, status) {
  const apt = DB.appointments.find(a => a.id === id);
  if (!apt) return;
  apt.status = status;
  await db.collection('appointments').doc(apt._docId).update({ status });
}

// ─── SEED (popula serviços padrão na primeira vez) ──────────
async function seedIfEmpty() {
  const snap = await db.collection('services').get();
  if (!snap.empty) return;

  const defaults = [
    { id:1, ico:'✂',  name:'Corte Social',  desc:'Corte clássico e elegante para o dia a dia.',        price:20, dur:45 },
    { id:2, ico:'💈', name:'Degradê',        desc:'Transição suave e moderna, acabamento perfeito.',     price:25, dur:50 },
    { id:3, ico:'🧔', name:'Barba',          desc:'Modelagem e hidratação completa da barba.',           price:10, dur:35 },
    { id:4, ico:'⭐', name:'Corte + Barba',  desc:'Combo completo com desconto especial.',              price:35, dur:80 },
    { id:5, ico:'👁', name:'Sobrancelha',    desc:'Design e alinhamento preciso de sobrancelha.',        price:5,  dur:20 },
    { id:6, ico:'🎨', name:'Pigmentação',    desc:'Cobertura de fios brancos com pigmento natural.',     price:70, dur:60 },
  ];
  const batch = db.batch();
  defaults.forEach(s => batch.set(db.collection('services').doc(String(s.id)), s));
  await batch.commit();
  DB.services = defaults;
}
