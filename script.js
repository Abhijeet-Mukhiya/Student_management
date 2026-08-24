const STORAGE_KEY = 'CampusFlow_students';
const EDIT_KEY = 'CampusFlow_editing';
const SELECTED_KEY = 'CampusFlow_selected';

const getStudents = () => JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
const saveStudents = (students) => localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
const semesterName = (v) => ({ 1: 'First Semester', 2: 'Second Semester', 3: 'Third Semester', 4: 'Fourth Semester', 5: 'Fifth Semester', 6: 'Sixth Semester', 7: 'Seventh Semester', 8: 'Eighth Semester' }[v] || v || '—');

function setupLayout() {
  const sidebar = document.getElementById('sidebar'), menu = document.getElementById('menuBtn'), backdrop = document.getElementById('backdrop');
  if (menu && sidebar) { menu.onclick = () => { sidebar.classList.add('open'); backdrop?.classList.add('show') }; backdrop?.addEventListener('click', () => { sidebar.classList.remove('open'); backdrop.classList.remove('show') }); }
  const themeBtn = document.getElementById('themeBtn');
  if (themeBtn) { themeBtn.onclick = () => { document.body.classList.toggle('dark'); localStorage.setItem('CampusFlow_theme', document.body.classList.contains('dark') ? 'dark' : 'light') }; if (localStorage.getItem('CampusFlow_theme') === 'dark') document.body.classList.add('dark'); }
}

function loadDashboard() {
  const students = getStudents();
  const total = document.getElementById('totalStudents'); if (total) total.textContent = students.length;
  const computer = students.filter(s => ['BSc CSIT', 'BIT', 'BCA', 'B.Tech'].includes(s.faculty)).length;
  const management = students.filter(s => ['BBA', 'BBS'].includes(s.faculty)).length;
  const other = students.length - computer - management;
  document.getElementById('computerStudents')?.replaceChildren(document.createTextNode(computer));
  document.getElementById('managementStudents')?.replaceChildren(document.createTextNode(management));
  document.getElementById('otherStudents')?.replaceChildren(document.createTextNode(other));
}

function setupForm() {
  const form = document.getElementById('studentForm'); if (!form) return;
  const editing = JSON.parse(localStorage.getItem(EDIT_KEY) || 'null');
  if (editing) {
    document.getElementById('formTitle').textContent = 'Edit Student'; document.getElementById('formPageTitle').textContent = 'Edit Student'; document.getElementById('submitBtn').textContent = 'Update Student';
    ['name', 'email', 'contact', 'dob', 'gender', 'address', 'faculty', 'semester', 'year', 'notes'].forEach(id => { const el = document.getElementById(id); if (el) el.value = editing[id] ?? '' });
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = { name: val('name'), email: val('email'), contact: val('contact'), dob: val('dob'), gender: val('gender'), address: val('address'), faculty: val('faculty'), semester: val('semester'), year: val('year'), notes: val('notes') };
    if (!data.name || !data.email || !data.contact || !data.address || !data.faculty || !data.semester) { alert('Please complete all required fields.'); return; }
    if (editing) { const list = getStudents(); const i = list.findIndex(s => s.id === editing.id); if (i > -1) list[i] = { ...list[i], ...data }; saveStudents(list); localStorage.removeItem(EDIT_KEY); alert('Student updated successfully.'); }
    else { saveStudents([...getStudents(), { id: Date.now(), ...data }]); alert('Student added successfully.'); }
    location.href = 'managestudent.html';
  });
}
const val = id => document.getElementById(id)?.value.trim() || '';

function renderStudents(list) {
  const body = document.getElementById('studentTableBody'); if (!body) return;
  document.getElementById('manageStudentCount').textContent = getStudents().length;
  document.getElementById('activeCount').textContent = list.length;
  document.getElementById('programCount').textContent = new Set(getStudents().map(s => s.faculty).filter(Boolean)).size;
  document.getElementById('resultText').textContent = `Showing ${list.length} student${list.length === 1 ? '' : 's'}`;
  body.innerHTML = '';
  if (!list.length) { body.innerHTML = '<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">♙</div><h3>No students found</h3><p>Try another search or add a new student.</p><a href="addstudent.html" class="btn btn-primary">＋ Add Student</a></div></td></tr>'; return; }
  list.forEach((s, i) => {
    const tr = document.createElement('tr'); const initial = (s.name || '?').charAt(0).toUpperCase();
    tr.innerHTML = `<td>${i + 1}</td><td><div class="student-cell"><span class="table-avatar">${initial}</span><div><strong>${esc(s.name)}</strong><small>${esc(s.email)}</small></div></div></td><td>${esc(s.contact)}</td><td><span class="course-badge">${esc(s.faculty)}</span></td><td>${semesterName(s.semester)}</td><td>${esc(s.address)}</td><td><div class="row-actions"><button class="action view" data-id="${s.id}">View</button><button class="action edit" data-id="${s.id}">Edit</button><button class="action delete" data-id="${s.id}">Delete</button></div></td>`;
    body.appendChild(tr);
  });
  body.querySelectorAll('.view').forEach(b => b.onclick = () => selectStudent(b.dataset.id, 'details.html'));
  body.querySelectorAll('.edit').forEach(b => b.onclick = () => { const s = getStudents().find(x => String(x.id) === String(b.dataset.id)); if (s) { localStorage.setItem(EDIT_KEY, JSON.stringify(s)); location.href = 'addstudent.html' } });
  body.querySelectorAll('.delete').forEach(b => b.onclick = () => deleteStudent(b.dataset.id));
}
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c])); }
function deleteStudent(id) { const list = getStudents(); const s = list.find(x => String(x.id) === String(id)); if (!s) return; if (!confirm(`Delete ${s.name}?`)) return; saveStudents(list.filter(x => String(x.id) !== String(id))); renderStudents(filteredStudents()); }
function filteredStudents() { const q = (document.getElementById('searchStudent')?.value || '').toLowerCase().trim(); const f = document.getElementById('facultyFilter')?.value || ''; const sem = document.getElementById('semesterFilter')?.value || ''; return getStudents().filter(s => (!q || [s.name, s.email, s.contact, s.address, s.faculty].some(v => String(v || '').toLowerCase().includes(q))) && (!f || s.faculty === f) && (!sem || String(s.semester) === sem)); }
function setupManage() { if (!document.getElementById('studentTableBody')) return; const refresh = () => renderStudents(filteredStudents());['searchStudent', 'facultyFilter', 'semesterFilter'].forEach(id => document.getElementById(id)?.addEventListener(id === 'searchStudent' ? 'input' : 'change', refresh)); document.getElementById('clearFilters')?.addEventListener('click', () => { document.getElementById('searchStudent').value = ''; document.getElementById('facultyFilter').value = ''; document.getElementById('semesterFilter').value = ''; refresh() }); refresh(); }
function selectStudent(id, page) { const s = getStudents().find(x => String(x.id) === String(id)); if (!s) return; localStorage.setItem(SELECTED_KEY, JSON.stringify(s)); location.href = page; }

function loadDetails() {
  const s = JSON.parse(localStorage.getItem(SELECTED_KEY) || 'null'); if (!s) { location.href = 'managestudent.html'; return; }
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v || '—' };
  set('stName', s.name); set('stEmail', s.email); set('stContact', s.contact); set('stGender', s.gender); set('stDob', s.dob); set('stAddress', s.address); set('stFaculty', s.faculty); set('stFacultyTop', s.faculty); set('stSemester', semesterName(s.semester)); set('stYear', s.year); set('stId', s.id); set('stNotes', s.notes); document.getElementById('profileAvatar').textContent = (s.name || '?').charAt(0).toUpperCase();
  document.getElementById('editProfile').onclick = () => { localStorage.setItem(EDIT_KEY, JSON.stringify(s)); location.href = 'addstudent.html' };
  document.getElementById('deleteProfile').onclick = () => { if (confirm(`Delete ${s.name}?`)) { saveStudents(getStudents().filter(x => x.id !== s.id)); location.href = 'managestudent.html' } };
}

document.addEventListener('DOMContentLoaded', () => { setupLayout(); loadDashboard(); setupForm(); setupManage(); if (document.body.dataset.page === 'details') loadDetails(); });
