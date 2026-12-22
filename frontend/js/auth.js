// Utility functions and session handling for the frontend
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ymd = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const today = () => ymd(new Date());
const fmt = d => d ? new Date(d + 'T00:00').toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'}) : '';
const say = (id, text, ok) => { const e = document.getElementById(id); if (e) { e.textContent = text; e.className = 'msg ' + (ok ? 'ok' : 'bad'); } };
const DB = {
  get(k, d) { try { const v = localStorage.getItem('ejl_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ejl_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
};

/* ---- demo data (created once) ---- */
(function seed() {
  if (DB.get('seeded')) return;
  DB.set('users', [
    {id:'u1', uid:'ADMIN01', name:'Library Admin', email:'admin@ejust.edu.eg', pw:'admin1234', role:'admin'},
    {id:'u2', uid:'LIB01', name:'Head Librarian', email:'librarian@ejust.edu.eg', pw:'lib12345', role:'librarian'},
    {id:'u3', uid:'320350078', name:'Hana Eissa', email:'hana@ejust.edu.eg', nid:'29901011234567', pw:'student123', role:'student'}
  ]);
  const B = (id, title, author, cat, cover, desc) => ({id, title, author, cat, cover, desc, status:'available'});
  const bs = [
    B('b1','Data Structures','T. Cormen','Computer science','c1','Arrays, trees, graphs and the algorithms that use them.'),
    B('b2','Thermodynamics','Y. Cengel','Engineering','c5','Energy, heat and work, with worked engineering examples.'),
    B('b3','Linear Algebra','G. Strang','Science','c2','Vectors, matrices and linear transformations.'),
    B('b4','Marketing Basics','P. Kotler','Business','c3','Core ideas of modern marketing.'),
    B('b5','Organic Chemistry','P. Clayden','Science','c4','Structure and reactions of organic compounds.'),
    B('b6','Digital Logic','M. Mano','Engineering','c6','Logic gates, circuits and computer design.')
  ];
  bs[1].status = 'borrowed'; bs[3].status = 'refile';
  DB.set('books', bs);
  DB.set('requests', []);
  DB.set('posts', [
    {id:'p1', title:'Extended hours during finals', date:'2026-11-15', desc:'The library stays open until midnight from 1 December.'},
    {id:'p2', title:'Research skills workshop', date:'2026-11-24', desc:'Learn to find and cite sources. Open to undergraduates, postgraduates and TAs.'}
  ]);
  DB.set('seeded', 1);
})();

/* ---- session and role handling ---- */
const me = DB.get('users', []).find(u => u.id === DB.get('session')) || null;
const isStaff = !!me && me.role !== 'student';
const page = location.pathname.split('/').pop() || 'index.html';
if (!['login.html', 'register.html', 'index.html'].includes(page) && !me) location.replace('login.html');
const logout = () => { try { localStorage.removeItem('ejl_session'); } catch (e) {} location.href = 'login.html'; };

$$('[data-role]').forEach(el => { if (!me || !el.dataset.role.split(' ').includes(me.role)) el.remove(); });
if (me) $$('[data-user]').forEach(el => {
  const k = el.dataset.user;
  el.textContent = k === 'initials' ? me.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
                 : k === 'role' ? me.role[0].toUpperCase() + me.role.slice(1) : me[k];
});
$$('[data-logout]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); logout(); }));

/* ---- login ---- */
const lf = $('#login-form');
if (lf) {
  if (location.search.includes('new=1')) say('msg', 'Account created. Log in to continue.', true);
  lf.addEventListener('submit', e => {
    e.preventDefault();
    const email = $('#email').value.trim().toLowerCase(), pw = $('#password').value;
    const kind = $('input[name=role]:checked').value;
    const u = DB.get('users', []).find(u => u.email.toLowerCase() === email && u.pw === pw);
    if (!u) return say('msg', 'Email or password is incorrect.');
    if ((kind === 'student') !== (u.role === 'student'))
      return say('msg', kind === 'student' ? 'This is a staff account. Choose Librarian / Admin.' : 'This is a student account. Choose Student.');
    DB.set('session', u.id); location.href = 'dashboard.html';
  });
  const fg = $('#forgot');
  if (fg) fg.addEventListener('click', e => {
    e.preventDefault();
    const email = (prompt('Your university email:') || '').trim().toLowerCase(); if (!email) return;
    const nid = (prompt('Your 14-digit National ID (staff: ask the admin to reset your password):') || '').trim();
    const users = DB.get('users', []), u = users.find(u => u.email.toLowerCase() === email && u.role === 'student' && u.nid === nid);
    if (!u) return say('msg', 'We could not verify those details.');
    const np = prompt('New password (at least 8 characters):');
    if (!np || np.length < 8) return say('msg', 'Password was not changed.');
    u.pw = np; DB.set('users', users); say('msg', 'Password changed. You can log in now.', true);
  });
}

/* ---- registration (students) ---- */
const rf = $('#register-form');
if (rf) rf.addEventListener('submit', e => {
  e.preventDefault();
  const v = id => $('#' + id).value.trim(), users = DB.get('users', []);
  if (!/^\d{14}$/.test(v('nid'))) return say('msg', 'National ID must be 14 digits.');
  if ($('#pw').value !== $('#pw2').value) return say('msg', 'Passwords do not match.');
  if (users.some(u => u.email.toLowerCase() === v('email').toLowerCase())) return say('msg', 'This email is already registered.');
  if (users.some(u => u.uid === v('uid'))) return say('msg', 'This university ID is already registered.');
  users.push({id:DB.id(), uid:v('uid'), name:v('name'), gender:$('#gender').value, dob:$('#dob').value,
              email:v('email'), nid:v('nid'), pw:$('#pw').value, role:'student'});
  DB.set('users', users); location.href = 'login.html?new=1';
});

/* ---- change password (profile) ---- */
const pf = $('#pw-form');
if (pf && me) pf.addEventListener('submit', e => {
  e.preventDefault();
  const users = DB.get('users', []), u = users.find(u => u.id === me.id);
  if ($('#old').value !== u.pw) return say('msg', 'Current password is incorrect.');
  if ($('#new').value !== $('#new2').value) return say('msg', 'New passwords do not match.');
  u.pw = $('#new').value; DB.set('users', users); pf.reset(); say('msg', 'Password changed.', true);
});

/* ---- admin: manage users ---- */
const ub = $('#users-body');
if (ub) {
  const render = () => ub.innerHTML = DB.get('users', []).map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${
    u.id === me.id ? esc(u.role) : `<select data-uid="${u.id}">${['student','librarian','admin'].map(r => `<option${r === u.role ? ' selected' : ''}>${r}</option>`).join('')}</select>`
  }</td><td>${u.id === me.id ? '' : `<button class="btn small danger" data-del="${u.id}">Remove</button>`}</td></tr>`).join('');
  ub.addEventListener('change', e => {
    const id = e.target.dataset.uid; if (!id) return;
    const us = DB.get('users', []); us.find(u => u.id === id).role = e.target.value; DB.set('users', us);
  });
  ub.addEventListener('click', e => {
    const id = e.target.dataset.del; if (!id || !confirm('Remove this user?')) return;
    DB.set('users', DB.get('users', []).filter(u => u.id !== id)); render();
  });
  const sf = $('#staff-form');
  sf.addEventListener('submit', e => {
    e.preventDefault();
    const us = DB.get('users', []), email = $('#semail').value.trim();
    if (us.some(u => u.email.toLowerCase() === email.toLowerCase())) return say('msg2', 'That email is already used.');
    us.push({id:DB.id(), uid:'STAFF' + (us.length + 1), name:$('#sname').value.trim(), email, pw:$('#spw').value, role:$('#srole').value});
    DB.set('users', us); sf.reset(); render(); say('msg2', 'Staff account added.', true);
  });
  render();
}
