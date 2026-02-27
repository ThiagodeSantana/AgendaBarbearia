/* ─── ADMIN ──────────────────────────────────────────────────── */
function goAdmin() {
  showScreen('admin-dash');
  adminNav('adm-dash', document.querySelector('.sb-item'));
  refreshAdmin();
}

function adminNav(page, el) {
  document.querySelectorAll('.sb-item').forEach(b=>b.classList.remove('on'));
  if(el) el.classList.add('on');
  document.querySelectorAll('#admin-dash .sec').forEach(s=>s.classList.remove('on'));
  $(page).classList.add('on');
  const labels = {'adm-dash':'Dashboard','adm-agenda':'Agenda','adm-svcs':'Serviços','adm-clients':'Clientes','adm-reports':'Relatórios'};
  $('adm-page-lbl').textContent = labels[page]||page;
  refreshAdmin(page);
}

function refreshAdmin(page) {
  const today = new Date().toISOString().split('T')[0];
  $('st-today').textContent = DB.appointments.filter(a=>a.date===today).length;
  $('st-rev').textContent   = 'R$' + DB.appointments.filter(a=>a.status==='completed').reduce((s,a)=>{const sv=DB.services.find(x=>x.id===a.sid);return s+(sv?.price||0);},0).toFixed(0);
  $('st-cli').textContent   = DB.users.filter(u=>u.role==='client').length;

  renderRevChart();
  renderAdminTable('adm-apt-tbody', DB.appointments.slice(-8));
  renderAdminTable('agenda-tbody',  [...DB.appointments].sort((a,b)=>a.date.localeCompare(b.date)), true);
  renderSvcAdmGrid();
  renderClientsTable();
  if(page==='adm-reports') renderReports();
}

/* revenue chart */
function renderRevChart() {
  const days=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
  const vals=[280,450,320,600,880,1200,720];
  const mx=Math.max(...vals);
  $('rev-chart').innerHTML = days.map((d,i)=>`
    <div class="bar" style="height:${Math.round((vals[i]/mx)*100)}%">
      <span class="bv">${vals[i]}</span>
      <span class="bd">${d}</span>
    </div>`).join('');
}

/* appointments table (admin) */
function renderAdminTable(tbodyId, apts, fullCols=false) {
  const el = $(tbodyId); if(!el) return;
  el.innerHTML = apts.map(a=>{
    const s = DB.services.find(x=>x.id===a.sid);
    const u = DB.users.find(x=>x.id===a.uid);
    const actionBtns = `
      ${a.status==='pending'   ? `<button class="btn btn-green btn-sm" onclick="updStatus(${a.id},'confirmed','${tbodyId}')">Confirmar</button>`:''}
      ${a.status==='confirmed' ? `<button class="btn btn-dark  btn-sm" onclick="updStatus(${a.id},'completed','${tbodyId}')">Concluir</button>`:''}
      ${a.status!=='cancelled'&&a.status!=='completed' ? `<button class="btn btn-red btn-sm" onclick="updStatus(${a.id},'cancelled','${tbodyId}')">Cancelar</button>`:''}`;
    if(fullCols) return `<tr>
      <td>${a.time}</td><td>${u?.name||'—'} ${u?.lname||''}</td>
      <td>${s?.ico||''} ${s?.name||'—'}</td><td>${s?.dur||'—'}min</td>
      <td>${R(s?.price||0)}</td><td><span class="badge badge-${a.status}">${SL[a.status]}</span></td>
      <td style="display:flex;gap:.3rem">${actionBtns}</td></tr>`;
    return `<tr>
      <td>${u?.name||'—'} ${u?.lname||''}</td>
      <td>${s?.ico||''} ${s?.name||'—'}</td>
      <td>${fmt(a.date)} ${a.time}</td>
      <td><span class="badge badge-${a.status}">${SL[a.status]}</span></td>
      <td style="display:flex;gap:.3rem">${actionBtns}</td></tr>`;
  }).join('');
}

function updStatus(id, status, tbodyId) {
  const a = DB.appointments.find(x=>x.id===id);
  if(a){ a.status=status; toast(`Status: ${SL[status]}`); refreshAdmin(); }
}

/* services admin */
function renderSvcAdmGrid() {
  const el = $('svc-adm-grid'); if(!el) return;
  el.innerHTML = DB.services.map(s=>`
    <div class="svc-adm-card">
      <div style="font-size:1.5rem;margin-bottom:.5rem">${s.ico}</div>
      <div style="font-weight:600;margin-bottom:.25rem">${s.name}</div>
      <div style="font-size:.78rem;color:var(--muted);margin-bottom:.75rem;line-height:1.5">${s.desc}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
        <span style="color:var(--gold-lt);font-weight:700">${R(s.price)}</span>
        <span style="color:var(--muted);font-size:.76rem">⏱ ${s.dur}min</span>
      </div>
      <button class="btn btn-red btn-sm" onclick="deleteSvc(${s.id})">Remover</button>
    </div>`).join('');
}

function deleteSvc(id) {
  DB.services = DB.services.filter(s=>s.id!==id);
  renderSvcAdmGrid(); renderSvcGrid();
  toast('Serviço removido.');
}

function toggleAddForm() {
  const f=$('add-svc-form'), a=$('form-arr');
  f.classList.toggle('open');
  a.textContent = f.classList.contains('open')?'▲':'▼';
}

function addService() {
  const name=$('ns-name').value.trim(), ico=$('ns-icon').value||'✂';
  const desc=$('ns-desc').value.trim();
  const price=parseFloat($('ns-price').value)||0;
  const dur=parseInt($('ns-dur').value)||30;
  if(!name){toast('Informe o nome do serviço.',true);return;}
  DB.services.push({id:Date.now(),ico,name,desc,price,dur});
  renderSvcAdmGrid(); renderSvcGrid();
  toast(`Serviço "${name}" adicionado.`);
  ['ns-name','ns-icon','ns-desc','ns-price','ns-dur'].forEach(id=>$(id).value='');
}
