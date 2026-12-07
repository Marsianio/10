import { API } from './api.js';

const themeBtn = document.querySelector('#theme');
if (localStorage.getItem('theme') === 'dark') {
  document.body.classList.add('dark');
  themeBtn.textContent = 'Light mode';
}
themeBtn.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark');
  themeBtn.textContent = isDark ? 'Light mode' : 'Dark mode';
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

const authForm = document.querySelector('#admin-auth-form');
const keyInput = document.querySelector('#admin-key');
const statusEl = document.querySelector('#admin-status');
const listEl = document.querySelector('#admin-list');

let adminKey = '';

function formatDate(isoOrSql) {
  if (!isoOrSql) return '';
  const normalized = isoOrSql.includes('T')
    ? isoOrSql
    : isoOrSql.replace(' ', 'T') + 'Z';
  return new Date(normalized).toLocaleDateString();
}

async function loadAdminMessages() {
  statusEl.className = 'gb-note';
  statusEl.textContent = 'Loading…';

  try {
    const res = await fetch(`${API}/admin/messages`, {
      headers: { 'X-Admin-Key': adminKey },
    });

    if (res.status === 401) {
      statusEl.textContent = 'Wrong admin key (401 Not allowed).';
      statusEl.classList.add('error');
      listEl.replaceChildren();
      return;
    }

    const rows = await res.json();
    statusEl.textContent = `Loaded ${rows.length} message(s).`;
    statusEl.classList.add('success');

    if (rows.length === 0) {
      listEl.textContent = 'No messages in database yet.';
      return;
    }

    listEl.replaceChildren(...rows.map(renderAdminCard));
  } catch {
    statusEl.textContent = 'The guestbook server is offline.';
    statusEl.classList.add('error');
  }
}

function renderAdminCard(m) {
  const card = document.createElement('article');
  card.className = 'gb-card';

  const head = document.createElement('div');
  head.className = 'admin-card-head';

  const who = document.createElement('h3');
  who.textContent = m.author;

  const badge = document.createElement('span');
  badge.className = m.approved ? 'badge badge-approved' : 'badge badge-pending';
  badge.textContent = m.approved ? 'Approved' : 'Hidden';

  head.append(who, badge);

  const text = document.createElement('p');
  text.textContent = m.message;

  const date = document.createElement('time');
  date.className = 'gb-date';
  date.textContent = formatDate(m.created_at);

  const actions = document.createElement('div');
  actions.className = 'admin-actions';

  if (!m.approved) {
    const approveBtn = document.createElement('button');
    approveBtn.type = 'button';
    approveBtn.className = 'btn-approve';
    approveBtn.textContent = 'Approve';
    approveBtn.addEventListener('click', async () => {
      await fetch(`${API}/admin/messages/${m.id}/approve`, {
        method: 'PATCH',
        headers: { 'X-Admin-Key': adminKey },
      });
      loadAdminMessages();
    });
    actions.append(approveBtn);
  }

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn-delete';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', async () => {
    await fetch(`${API}/admin/messages/${m.id}`, {
      method: 'DELETE',
      headers: { 'X-Admin-Key': adminKey },
    });
    loadAdminMessages();
  });

  actions.append(deleteBtn);
  card.append(head, text, date, actions);
  return card;
}

authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  adminKey = keyInput.value;
  loadAdminMessages();
});
