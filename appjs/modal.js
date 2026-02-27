function openModal(tab) { $('auth-modal').classList.add('open'); switchTab(tab); }
function closeModal()   { $('auth-modal').classList.remove('open'); }
function switchTab(t) {
  $('mf-login').style.display = t==='login'?'block':'none';
  $('mf-reg').style.display   = t==='reg'  ?'block':'none';
  $('mtab-login').classList.toggle('on', t==='login');
  $('mtab-reg').classList.toggle('on',   t==='reg');
  $('login-err').classList.remove('show');
}
$('auth-modal').addEventListener('click', e => { if(e.target===$('auth-modal')) closeModal(); });
