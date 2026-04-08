// ═══════════════════════════════════════════════════════════
//  CALENDARIO.JS — calendário e agendamento
// ═══════════════════════════════════════════════════════════

const MN = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const DN = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];

function renderCal() {
  $('cal-title').textContent = `${MN[cal.m]} ${cal.y}`;
  const first = new Date(cal.y, cal.m, 1).getDay();
  const last  = new Date(cal.y, cal.m + 1, 0).getDate();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let html = DN.map(d => `<div class="cal-dn">${d}</div>`).join('');
  for (let i = 0; i < first; i++) html += `<div class="cal-d empty"></div>`;
  for (let d = 1; d <= last; d++) {
    const dt  = new Date(cal.y, cal.m, d);
    const ds  = `${cal.y}-${String(cal.m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const off = dt < today || dt.getDay() === 0;
    let cls = 'cal-d';
    if (off) cls += ' off';
    else if (ds === pick.date) cls += ' sel';
    else if (dt.toDateString() === today.toDateString()) cls += ' today';
    html += `<div class="${cls}"${!off ? ` onclick="pickDate('${ds}')"` : ''}>${d}</div>`;
  }
  $('cal-grid').innerHTML = html;
}

function changeMonth(d) {
  cal.m += d;
  if (cal.m > 11) { cal.m = 0; cal.y++; }
  if (cal.m < 0)  { cal.m = 11; cal.y--; }
  renderCal();
}

function pickDate(ds) {
  pick.date = ds; pick.time = null;
  renderCal(); renderSlots(); updateSummary();
}

/* ─── TIME SLOTS ─────────────────────────────────────────── */
const ALL_SLOTS = [
  '08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30',
  '12:00','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30','18:00'
];

function renderSlots() {
  const taken = DB.appointments
    .filter(a => a.date === pick.date && a.status !== 'cancelled')
    .map(a => a.time);
  $('slots-grid').innerHTML = ALL_SLOTS.map(t => `
    <div class="slot${taken.includes(t) ? ' taken' : t === pick.time ? ' picked' : ''}"
      ${!taken.includes(t) ? `onclick="pickTime('${t}')"` : ''}>
      ${t}
    </div>`).join('');
  $('slots-wrap').style.display = 'block';
}

function pickTime(t) {
  pick.time = t;
  renderSlots(); updateSummary();
  $('conf-btn').disabled = false;
}

/* ─── SUMMARY ────────────────────────────────────────────── */
function updateSummary() {
  const s = pick.svc;
  $('bs-svc').textContent   = s?.name || '—';
  $('bs-date').textContent  = pick.date ? fmt(pick.date) : '—';
  $('bs-time').textContent  = pick.time || '—';
  $('bs-dur').textContent   = s ? `${s.dur} minutos` : '—';
  $('bs-price').textContent = s ? R(s.price) : 'R$ 0,00';
  $('conf-btn').disabled    = !(s && pick.date && pick.time);
}

/* ─── CONFIRMAR AGENDAMENTO ──────────────────────────────── */
async function confirmBooking() {
  const btn = $('conf-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Agendando...'; }

  try {
    const apt = {
      uid: current.id,
      sid: pick.svc.id,
      date: pick.date,
      time: pick.time,
      status: 'pending'
    };
    await _addAppointment(apt);

    // notifica barbeiro via WhatsApp
    const barber = DB.users.find(u => u.role === 'admin');
    if (barber?.phone) {
      const msg = `Novo agendamento:\nCliente: ${current.name} ${current.lname}\nServiço: ${pick.svc.name}\nData: ${fmt(pick.date)}\nHorário: ${pick.time}\nStatus: Pendente`;
      sendWhatsApp(barber.phone, msg);
    }

    toast(`${pick.svc.name} agendado para ${fmt(pick.date)} às ${pick.time} ✓`);
    pick = { svc: null, date: null, time: null };
    renderSvcGrid();
    renderCal();
    $('step2').style.display = 'none';
    updateSummary();
  } catch(e) {
    console.error(e);
    toast('Erro ao confirmar agendamento.', true);
    if (btn) { btn.disabled = false; btn.textContent = 'Confirmar Agendamento'; }
  }
}
