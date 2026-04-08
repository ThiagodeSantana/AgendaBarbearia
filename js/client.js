// ═══════════════════════════════════════════════════════════
//  CLIENT.JS — dashboard do cliente
// ═══════════════════════════════════════════════════════════

function goClient() {
  showScreen('client-dash');
  $('c-av').textContent   = ((current.name[0]||'') + (current.lname[0]||'')).toUpperCase();
  $('c-name').textContent = current.name;
  renderSvcGrid();
  renderCal();
  clientNav('book', document.querySelector('.dash-nav .dnav'));
}

function clientNav(sec, btn) {
  document.querySelectorAll('.dash-nav .dnav').forEach(b => b.classList.remove('on'));
  if (btn) btn.classList.add('on');
  document.querySelectorAll('#client-dash .sec').forEach(s => s.classList.remove('on'));
  $('sec-' + sec).classList.add('on');
  if (sec === 'apts') renderClientApts();
}

/* ─── SERVICES ───────────────────────────────────────────── */
function renderSvcGrid() {
  $('svc-grid').innerHTML = DB.services.map(s => `
    <div class="svc-card${pick.svc?.id === s.id ? ' sel' : ''}" id="sc${s.id}" onclick="pickSvc(${s.id})">
      <div class="svc-check">✓</div>
      <div class="svc-ico">${s.ico}</div>
      <div class="svc-name">${s.name}</div>
      <div class="svc-desc">${s.desc}</div>
      <div class="svc-foot">
        <span class="svc-price">${R(s.price)}</span>
        <span class="svc-dur">⏱ ${s.dur}min</span>
      </div>
    </div>`).join('');
}

function pickSvc(id) {
  pick.svc  = DB.services.find(s => s.id === id);
  pick.date = null; pick.time = null;
  renderSvcGrid();
  $('step2').style.display = 'block';
  $('step2').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  updateSummary();
}

/* ─── AGENDAMENTOS DO CLIENTE ────────────────────────────── */
function renderClientApts() {
  const mine = DB.appointments
    .filter(a => a.uid === current.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (!mine.length) {
    $('c-apts-list').innerHTML = `<div class="empty"><div class="empty-ico">📅</div><p>Nenhum agendamento ainda.<br>Agende seu primeiro corte!</p></div>`;
    return;
  }
  $('c-apts-list').innerHTML = mine.map(a => {
    const s = DB.services.find(x => x.id === a.sid);
    return `<div class="apt-card ${a.status}">
      <div>
        <div class="apt-svc">${s?.ico||''} ${s?.name||'—'}</div>
        <div class="apt-info">📅 ${fmt(a.date)} &nbsp;·&nbsp; ⏰ ${a.time} &nbsp;·&nbsp; ${R(s?.price||0)}</div>
      </div>
      <div class="apt-actions">
        <span class="badge badge-${a.status}">${SL[a.status]}</span>
        ${a.status !== 'cancelled' && a.status !== 'completed'
          ? `<button class="btn btn-red btn-sm" onclick="cancelClientApt(${a.id})">Cancelar</button>`
          : ''}
      </div>
    </div>`;
  }).join('');
}

async function cancelClientApt(id) {
  const btn = event?.target;
  if (btn) { btn.disabled = true; btn.textContent = '...'; }
  try {
    await _updateAptStatus(id, 'cancelled');
    const a      = DB.appointments.find(x => x.id === id);
    const barber = DB.users.find(u => u.role === 'admin');
    const svc    = DB.services.find(s => s.id === a.sid);
    if (barber?.phone) {
      const msg = `Agendamento cancelado:\nCliente: ${current.name} ${current.lname}\nServiço: ${svc.name}\nData: ${fmt(a.date)}\nHorário: ${a.time}`;
      sendWhatsApp(barber.phone, msg);
    }
    toast('Agendamento cancelado.');
    renderClientApts();
  } catch(e) {
    toast('Erro ao cancelar agendamento.', true);
  }
}

/* ─── TABELA DE CLIENTES (admin) ─────────────────────────── */
function renderClientsTable() {
  const el = $('clients-tbody'); if (!el) return;
  el.innerHTML = DB.users.filter(u => u.role === 'client').map(u => {
    const apts   = DB.appointments.filter(a => a.uid === u.id);
    const last   = apts.sort((a, b) => b.date.localeCompare(a.date))[0];
    const lastSvc = last ? DB.services.find(s => s.id === last.sid) : null;
    return `<tr>
      <td>${u.name} ${u.lname}</td>
      <td>${u.email}</td>
      <td>${u.phone || '—'}</td>
      <td>${apts.length}</td>
      <td>${lastSvc ? lastSvc.name : '—'}</td>
    </tr>`;
  }).join('');
}

/* ─── RELATÓRIOS ─────────────────────────────────────────── */
function renderReports() {
  const scnt  = {};
  DB.appointments.forEach(a => { scnt[a.sid] = (scnt[a.sid]||0) + 1; });
  const total = DB.appointments.length || 1;

  const el = $('rep-svcs'); if (!el) return;
  el.innerHTML = DB.services.map(s => {
    const c = scnt[s.id] || 0, p = Math.round((c/total)*100);
    return `<div class="rep-bar-row">
      <div class="rep-bar-info"><span>${s.ico} ${s.name}</span><span class="cnt">${c}x</span></div>
      <div class="rep-bar-track"><div class="rep-bar-fill" style="width:${p}%"></div></div>
    </div>`;
  }).join('');

  const sc2 = $('rep-status'); if (!sc2) return;
  const statuses = ['pending','confirmed','completed','cancelled'];
  const colors   = { pending:'var(--gold-lt)', confirmed:'#4dc484', completed:'#6aacff', cancelled:'#e06060' };
  sc2.innerHTML = statuses.map(st => {
    const c = DB.appointments.filter(a => a.status === st).length;
    const p = Math.round((c/total)*100);
    return `<div class="rep-bar-row">
      <div class="rep-bar-info"><span>${SL[st]}</span><span style="color:${colors[st]}">${c} (${p}%)</span></div>
      <div class="rep-bar-track"><div class="rep-bar-fill" style="width:${p}%;background:${colors[st]}"></div></div>
    </div>`;
  }).join('');

  const months = ['Jan','Fev','Mar','Abr','Mai','Jun'];
  const mvals  = [1200,1800,1450,2200,1900,2600];
  const mx     = Math.max(...mvals);
  $('monthly-chart').innerHTML = months.map((m, i) => `
    <div class="bar" style="height:${Math.round((mvals[i]/mx)*100)}%">
      <span class="bv">${mvals[i]}</span>
      <span class="bd">${m}</span>
    </div>`).join('');
}
