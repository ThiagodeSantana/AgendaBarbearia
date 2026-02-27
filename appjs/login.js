function doLogin() {
  const email = $('li-email').value.trim();
  const pass  = $('li-pass').value;
  if(email==='admin' && pass==='admin') { closeModal(); goAdmin(); return; }
  const u = DB.users.find(x => x.email===email && x.pass===pass);
  if(!u) { $('login-err').classList.add('show'); return; }
  $('login-err').classList.remove('show');
  current = u;
  closeModal();
  goClient();
}

function doRegister() {
  const name  = $('rg-name').value.trim();
  const lname = $('rg-lname').value.trim();
  const email = $('rg-email').value.trim();
  const phone = $('rg-phone').value.trim();
  const pass  = $('rg-pass').value;
  if(!name||!email||!pass) { toast('Preencha todos os campos obrigatórios.',true); return; }
  if(DB.users.find(u=>u.email===email)) { toast('Este email já está cadastrado.',true); return; }
  const u = { id:Date.now(), name, lname, email, phone, pass, role:'client' };
  DB.users.push(u);
  current = u;
  closeModal();
  toast(`Conta criada! Bem-vindo, ${name}. ✓`);
  goClient();
}

function logout() { current=null; showScreen('landing'); }