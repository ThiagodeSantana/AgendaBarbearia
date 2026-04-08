// ═══════════════════════════════════════════════════════════
//  LOGIN.JS — autenticação via Firebase Auth
// ═══════════════════════════════════════════════════════════

async function doLogin() {
  const email = $('li-email').value.trim();
  const pass  = $('li-pass').value;
  if (!email || !pass) { toast('Preencha email e senha.', true); return; }

  const btn = $('btn-login');
  if (btn) { btn.disabled = true; btn.textContent = 'Entrando...'; }

  try {
    const cred = await auth.signInWithEmailAndPassword(email, pass);
    const snap = await db.collection('users').doc(cred.user.uid).get();
    if (!snap.exists) { toast('Usuário não encontrado.', true); return; }
    current = { ...snap.data(), _docId: snap.id };
    $('login-err').classList.remove('show');
    closeModal();
    if (current.role === 'admin') goAdmin();
    else goClient();
  } catch(e) {
    console.error(e);
    $('login-err').classList.add('show');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Entrar'; }
  }
}

async function doRegister() {
  const name  = $('rg-name').value.trim();
  const lname = $('rg-lname').value.trim();
  const email = $('rg-email').value.trim();
  const phone = $('rg-phone').value.trim();
  const pass  = $('rg-pass').value;

  if (!name || !email || !pass) { toast('Preencha todos os campos obrigatórios.', true); return; }
  if (pass.length < 6)          { toast('Senha mínimo 6 caracteres.', true); return; }

  const btn = $('btn-register');
  if (btn) { btn.disabled = true; btn.textContent = 'Criando conta...'; }

  try {
    const cred = await auth.createUserWithEmailAndPassword(email, pass);
    const user = { id: cred.user.uid, name, lname, email, phone, role: 'client' };
    await db.collection('users').doc(cred.user.uid).set(user);
    current = user;
    DB.users.push(user);
    closeModal();
    toast(`Conta criada! Bem-vindo, ${name}. ✓`);
    goClient();
  } catch(e) {
    console.error(e);
    const msg = e.code === 'auth/email-already-in-use'
      ? 'Este email já está cadastrado.'
      : 'Erro ao criar conta. Tente novamente.';
    toast(msg, true);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Criar Conta'; }
  }
}

async function logout() {
  await auth.signOut();
  current = null;
  pick    = { svc: null, date: null, time: null };
  showScreen('landing');
}
