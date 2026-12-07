import { API } from './api.js';
const list = document.querySelector('#guestbook-list');
const countEl = document.querySelector('#guestbook-count');

function formatDate(isoOrSql) {
  if (!isoOrSql) return '';
  const normalized = isoOrSql.includes('T')
    ? isoOrSql
    : isoOrSql.replace(' ', 'T') + 'Z';
  return new Date(normalized).toLocaleDateString();
}

async function loadMessages() {
  try {
    const [messagesRes, countRes] = await Promise.all([
      fetch(`${API}/messages`),
      fetch(`${API}/messages/count`),
    ]);

    const rows = await messagesRes.json();
    const countData = await countRes.json();

    countEl.textContent = `${countData.count} approved message${countData.count === 1 ? '' : 's'}`;

    list.replaceChildren(...rows.map(renderMessage));
    if (rows.length === 0) {
      list.textContent = 'No messages yet.';
    }
  } catch {
    countEl.textContent = 'Guestbook server offline';
    list.textContent = 'The guestbook server is offline.';
  }
}

function renderMessage(m) {
  const item = document.createElement('article');
  item.className = 'gb-card';

  const who = document.createElement('h3');
  const text = document.createElement('p');
  const date = document.createElement('time');
  date.className = 'gb-date';

  who.textContent = m.author; // text, never HTML (prevents XSS)
  text.textContent = m.message;
  date.textContent = formatDate(m.created_at);

  item.append(who, text, date);
  return item;
}

const form = document.querySelector('#guestbook-form');
const note = document.querySelector('#gb-note');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  note.className = 'gb-note';
  note.textContent = 'Sending…';

  try {
    const res = await fetch(`${API}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author: form.elements.author.value,
        message: form.elements.message.value,
      }),
    });

    const body = await res.json();
    if (res.status === 201) {
      note.textContent = 'Thanks! It will appear after approval.';
      note.classList.add('success');
      form.reset();
    } else {
      note.textContent = body.error || 'Could not save message.';
      note.classList.add('error');
    }
  } catch {
    note.textContent = 'The guestbook server is offline.';
    note.classList.add('error');
  }
});

loadMessages();
