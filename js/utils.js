const $  = id => document.getElementById(id);
const fmt = (ds) => { const [y,m,d]=ds.split('-'); const mn=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']; return `${d} ${mn[+m-1]} ${y}`; };
const R  = v => `R$ ${v.toFixed(2).replace('.',',')}`;
const SL = { pending:'Pendente', confirmed:'Confirmado', completed:'Concluído', cancelled:'Cancelado' };

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
}

function toast(msg, err=false) {
  const d = document.createElement('div');
  d.className = 'toast-item' + (err?' err':'');
  d.innerHTML = `<div class="toast-title">${err?'Erro':'Sucesso'}</div><div class="toast-msg">${msg}</div>`;
  $('toast-stack').prepend(d);
  setTimeout(() => d.remove(), 3600);
  }

function sendWhatsApp(phone, message) {
  const normalized = String(phone||'').replace(/\D/g,'');
  if(!normalized) { toast('Número de WhatsApp inválido.', true); return; }
  const url = `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}