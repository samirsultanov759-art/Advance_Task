const $ = (s) => document.querySelector(s);
const KEY = 'atm_suite_v3';
const PRIO_RANK = { Yuqori: 1, 'O‘rta': 2, Past: 3 };
const PRIO_CLS = { Yuqori: 'prio-y', 'O‘rta': 'prio-o', Past: 'prio-p' };
const SEED = [
  { id: 1, title: 'Akva-neon dizayn tizimi', desc: 'Asosiy ranglar va SVG ikonkalarni sahifaga joylashtirish.', cat: 'Loyiha', prio: 'Yuqori', due: '2026-12-20', done: false, created: 4 },
  { id: 2, title: 'Haftalik hisobotni topshirish', desc: 'Barcha jamoa natijalarini jadvalga kiritib chiqish.', cat: 'Ish', prio: 'Yuqori', due: '2026-12-19', done: false, created: 3 },
  { id: 3, title: 'Algoritmlar va TypeScript darsi', desc: 'Yangi amaliy topshiriqlar va kod sharhini yakunlash.', cat: 'O‘qish', prio: 'O‘rta', due: '2026-12-21', done: false, created: 2 },
  { id: 4, title: 'Oylik byudjet rejasi', desc: 'Doimiy xarajatlar va jamg‘arma ulushini tekshirish.', cat: 'Moliya', prio: 'Past', due: '2026-12-24', done: true, created: 1 }
];
let saved = JSON.parse(localStorage.getItem(KEY) || 'null');
let tasks = saved?.tasks?.length ? saved.tasks : SEED, user = saved?.user || null;
let flt = { cat: 'Barchasi', st: 'Hammasi', sort: 'new', q: '', editId: null };
let loadTimer = null, pomTimer = null, pomSec = 1500;
const save = () => localStorage.setItem(KEY, JSON.stringify({ tasks, user, note: $('#deskNoteInp').value }));
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id) => `<svg class="ic"><use href="#i-${id}"/></svg>`;

function render() {
  const q = flt.q.trim().toLowerCase();
  const list = tasks
    .filter((t) => (flt.cat === 'Barchasi' || t.cat === flt.cat) && (flt.st === 'Hammasi' || (flt.st === 'Bajarilgan' ? t.done : !t.done)) && (!q || t.title.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q)))
    .sort((a, b) => flt.sort === 'prio' ? PRIO_RANK[a.prio] - PRIO_RANK[b.prio] : flt.sort === 'due' ? a.due.localeCompare(b.due) : flt.sort === 'az' ? a.title.localeCompare(b.title) : b.created - a.created);
  $('#kTotal').textContent = tasks.length; $('#kActive').textContent = tasks.filter((t) => !t.done).length;
  $('#kDone').textContent = tasks.filter((t) => t.done).length; $('#kHigh').textContent = tasks.filter((t) => t.prio === 'Yuqori' && !t.done).length;
  $('#userLabel').textContent = user ? user.name : 'Tizimga kirish'; $('#heroUserLabel').textContent = user ? `${user.name} · Hisob` : 'Hisobga kirish';
  $('#logoutBtn').classList.toggle('hidden', !user); $('#emptyBox').classList.toggle('hidden', list.length > 0);
  $('#taskList').innerHTML = list.map((t) => `<article class="task-card ${t.done ? 'is-done' : ''}">
    <div class="task-meta-line"><span>${ico('tag')} ${esc(t.cat)}</span><span aria-hidden="true">·</span><span class="${PRIO_CLS[t.prio]}">${ico('flag')} ${esc(t.prio)}</span></div>
    <h3 class="task-title">${esc(t.title)}</h3><p class="task-desc">${esc(t.desc || 'Qo‘shimcha izoh kiritilmagan.')}</p>
    <div class="task-foot"><span class="task-due font-mono">${ico('cal')} ${esc(t.due)}</span><div class="task-btns">
      <button type="button" class="icon-btn ${t.done ? 'on-done' : ''}" data-act="done" data-id="${t.id}" aria-label="Bajarildi">${ico('check')}</button>
      <button type="button" class="icon-btn" data-act="edit" data-id="${t.id}" aria-label="Tahrirlash">${ico('edit')}</button>
      <button type="button" class="icon-btn danger" data-act="del" data-id="${t.id}" aria-label="O‘chirish">${ico('trash')}</button>
    </div></div></article>`).join('');
}

const closeLoader = () => { clearInterval(loadTimer); $('#loader').classList.add('done'); setTimeout(() => $('#loader').classList.add('hidden'), 320); };
function startLoader() {
  clearInterval(loadTimer); let pct = 0;
  $('#osDesktop').classList.add('hidden'); $('#loginGate').classList.add('hidden'); $('#appShell').classList.remove('hidden');
  $('#loader').classList.remove('hidden', 'done'); $('#loadPct').textContent = '0%'; $('#loadBar').style.width = '0%'; $('#loadArc').style.strokeDashoffset = '301.59';
  loadTimer = setInterval(() => {
    pct = Math.min(100, pct + 8); $('#loadPct').textContent = `${pct}%`; $('#loadBar').style.width = `${pct}%`;
    $('#loadArc').style.strokeDashoffset = (301.59 * (1 - pct / 100)).toFixed(1);
    if (pct >= 100) setTimeout(closeLoader, 160);
  }, 75);
}
const showDesktop = () => { $('#osLock').classList.add('hidden'); $('#appShell').classList.add('hidden'); $('#loginGate').classList.add('hidden'); $('#osDesktop').classList.remove('hidden'); };
const openLogin = () => { if (user) { $('#lName').value = user.name; $('#lEmail').value = user.email; } $('#loginGate').classList.remove('hidden'); };
$('#osLockForm').onsubmit = (e) => { e.preventDefault(); $('#osPass').value = ''; showDesktop(); };
$('#lockDeskBtn').onclick = () => { $('#osDesktop').classList.add('hidden'); $('#osLock').classList.remove('hidden'); };
$('#openAtmApp').onclick = openLogin; $('#toDeskBtn').onclick = $('#backDeskBtn').onclick = showDesktop; $('#skipLoad').onclick = closeLoader;
$('#fDate').value = new Date().toISOString().slice(0, 10); $('#deskNoteInp').value = saved?.note || ''; $('#deskNoteInp').oninput = save;
$('#taskForm').onsubmit = (e) => { e.preventDefault(); tasks.unshift({ id: Date.now(), title: $('#fTitle').value.trim(), desc: $('#fDesc').value.trim(), cat: $('#fCat').value, prio: $('#fPrio').value, due: $('#fDate').value, done: false, created: Date.now() }); e.target.reset(); $('#fDate').value = new Date().toISOString().slice(0, 10); save(); render(); };
document.addEventListener('click', (e) => {
  if (e.target.id === 'editModal' || e.target.id === 'loginGate') e.target.classList.add('hidden');
  if (e.target.closest('.launch-atm')) { $('#deskWin').classList.add('hidden'); return openLogin(); }
  const w = e.target.closest('[data-win]');
  if (w) {
    $('#deskWin').classList.remove('hidden'); document.querySelectorAll('.win-pane').forEach((p) => p.classList.add('hidden'));
    $(`#win${w.dataset.win[0].toUpperCase() + w.dataset.win.slice(1)}`).classList.remove('hidden');
    return ($('#winTitle').textContent = { web: 'Veb-saytlar', notes: 'Eslatmalar', timer: 'Fokus Taymer', theme: 'Fon Sozlamasi' }[w.dataset.win]);
  }
  const wl = e.target.closest('[data-wall]');
  if (wl) return ($('#osDesktop').className = `os-desktop ${wl.dataset.wall === 'aqua' ? '' : 'wall-' + wl.dataset.wall}`);
  const b = e.target.closest('[data-act],[data-cat],[data-st]');
  if (!b) return;
  if (b.dataset.cat) { flt.cat = b.dataset.cat; document.querySelectorAll('.cat-tab').forEach((x) => x.classList.toggle('active', x === b)); return render(); }
  if (b.dataset.st) { flt.st = b.dataset.st; document.querySelectorAll('.seg').forEach((x) => x.classList.toggle('active', x === b)); return render(); }
  const id = Number(b.dataset.id), t = tasks.find((x) => x.id === id);
  if (!t) return;
  if (b.dataset.act === 'done') t.done = !t.done;
  if (b.dataset.act === 'del') tasks = tasks.filter((x) => x.id !== id);
  if (b.dataset.act === 'edit') { flt.editId = id; $('#eTitle').value = t.title; $('#eDesc').value = t.desc; $('#eCat').value = t.cat; $('#ePrio').value = t.prio; $('#eDate').value = t.due; return $('#editModal').classList.remove('hidden'); }
  save(); render();
});
$('#editForm').onsubmit = (e) => { e.preventDefault(); const t = tasks.find((x) => x.id === flt.editId); if (t) Object.assign(t, { title: $('#eTitle').value.trim(), desc: $('#eDesc').value.trim(), cat: $('#eCat').value, prio: $('#ePrio').value, due: $('#eDate').value }); $('#editModal').classList.add('hidden'); save(); render(); };
$('#loginForm').onsubmit = (e) => { e.preventDefault(); user = { name: $('#lName').value.trim(), email: $('#lEmail').value.trim() }; save(); render(); startLoader(); };
$('#demoLoginBtn').onclick = () => { user = { name: 'Mehmon', email: 'mehmon@task.uz' }; save(); render(); startLoader(); };
$('#logoutBtn').onclick = () => { user = null; save(); render(); };
$('#pomToggle').onclick = () => {
  if (pomTimer) { clearInterval(pomTimer); pomTimer = null; return ($('#pomToggle').textContent = 'Davom etish'); }
  $('#pomToggle').textContent = 'To‘xtatish';
  pomTimer = setInterval(() => { if (pomSec > 0) pomSec--; $('#pomDisplay').textContent = `${String(Math.floor(pomSec / 60)).padStart(2, '0')}:${String(pomSec % 60).padStart(2, '0')}`; }, 1000);
};
$('#pomReset').onclick = () => { clearInterval(pomTimer); pomTimer = null; pomSec = 1500; $('#pomDisplay').textContent = '25:00'; $('#pomToggle').textContent = 'Boshlash'; };
$('#searchInp').oninput = (e) => { flt.q = e.target.value; render(); }; $('#sortSel').onchange = (e) => { flt.sort = e.target.value; render(); };
$('#resetFilters').onclick = () => { flt = { ...flt, cat: 'Barchasi', st: 'Hammasi', q: '' }; $('#searchInp').value = ''; document.querySelectorAll('.cat-tab,.seg').forEach((x, i) => x.classList.toggle('active', i === 0 || x.dataset.cat === 'Barchasi')); render(); };
$('#loginOpenBtn').onclick = $('#heroLoginBtn').onclick = openLogin;
$('#closeEditBtn').onclick = () => $('#editModal').classList.add('hidden'); $('#closeLoginBtn').onclick = () => $('#loginGate').classList.add('hidden'); $('#closeWinBtn').onclick = () => $('#deskWin').classList.add('hidden');
render();
