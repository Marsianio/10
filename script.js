// ===== Dark mode (Lesson 2 + remembers choice in localStorage) =====
const btn = document.querySelector('#theme');

if (localStorage.getItem('theme') === 'dark') {
  document.body.classList.add('dark');
  btn.textContent = 'Light mode';
}

btn.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark');
  btn.textContent = isDark ? 'Light mode' : 'Dark mode';
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// ===== Projects (Tasks 2–5 + Required 1 & 2 + Stretch tasks) =====
const projects = [
  {
    title: 'My first page',
    text: 'Pure semantic HTML structure without external styles.',
    tag: 'html',
    image: 'images/project-html.svg',
    link: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
  },
  {
    title: 'Café landing page',
    text: 'Responsive coffee shop layout built with Flexbox and CSS Grid.',
    tag: 'css',
    image: 'images/project-css.svg',
    link: 'https://developer.mozilla.org/en-US/docs/Web/CSS',
  },
  {
    title: 'Personal site',
    text: 'Portfolio page with dark mode toggle and live deployment.',
    tag: 'js',
    image: 'images/project-site.svg',
    link: 'https://github.com/Stevestar414/aurelia-grand-hotel',
  },
  {
    title: 'Filterable project cards',
    text: 'Cards rendered dynamically from an array using .map() and .filter().',
    tag: 'js',
    image: 'images/project-cards.svg',
    link: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map',
  },
  {
    title: 'Async contact form',
    text: 'Form validation in JavaScript with real email delivery via fetch().',
    tag: 'js',
    image: 'images/project-form.svg',
    link: 'https://formspree.io/',
  },
];

const list = document.querySelector('.cards');
const count = document.querySelector('#project-count');
const buttons = document.querySelectorAll('.filters button');
const sortBtn = document.querySelector('#sort-az');

const validTags = ['all', 'html', 'css', 'js'];
const savedTag = localStorage.getItem('activeTag');
let currentTag = validTags.includes(savedTag) ? savedTag : 'all';
let sortAsc = false;

function showProjects(items) {
  count.textContent = `Showing ${items.length} of ${projects.length} projects`;

  if (items.length === 0) {
    list.innerHTML = '<p class="empty">No projects here yet.</p>';
    return;
  }

  list.innerHTML = items.map(p => `
    <article class="card">
      <img class="card-image" src="${p.image}" alt="${p.title}">
      <div class="card-body">
        <div class="card-top">
          <h3>${p.title}</h3>
          <span class="tag">${p.tag}</span>
        </div>
        <p>${p.text}</p>
        <a class="card-link" href="${p.link}" target="_blank" rel="noopener noreferrer">
          View project &rarr;
        </a>
      </div>
    </article>`).join('');
}

function updateProjects() {
  buttons.forEach(b => {
    b.classList.toggle('active', b.dataset.tag === currentTag);
  });

  const filtered = currentTag === 'all'
    ? projects
    : projects.filter(p => p.tag === currentTag);

  // Use [...] copy so .sort() does not mutate the original projects array
  const result = sortAsc
    ? [...filtered].sort((a, b) => a.title.localeCompare(b.title))
    : filtered;

  showProjects(result);
}

buttons.forEach(button => {
  button.addEventListener('click', () => {
    currentTag = button.dataset.tag;
    localStorage.setItem('activeTag', currentTag);
    updateProjects();
  });
});

sortBtn.addEventListener('click', () => {
  sortAsc = !sortAsc;
  sortBtn.classList.toggle('active', sortAsc);
  updateProjects();
});

updateProjects();

// ===== Contact form (Tasks 6–8 + Character counter) =====
const form = document.querySelector('#contact-form');
const note = document.querySelector('#form-note');
const charCount = document.querySelector('#char-count');

form.message.addEventListener('input', () => {
  charCount.textContent = `${form.message.value.length} / 500`;
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  note.className = '';

  const text = form.message.value.trim();
  if (text.length < 10) {
    note.textContent = 'Please write at least 10 characters.';
    note.classList.add('error');
    return;
  }

  note.textContent = 'Sending…';

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      note.textContent = 'Thanks! I will reply soon.';
      note.classList.add('success');
      form.reset();
      charCount.textContent = '0 / 500';
    } else {
      note.textContent = 'Something went wrong. Try again.';
      note.classList.add('error');
    }
  } catch {
    note.textContent = 'Network error. Please try again.';
    note.classList.add('error');
  }
});
