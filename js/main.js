const opening = document.documentElement;
if (opening.classList.contains('opening')) {
  const closeOpening = () => {
    if (!opening.classList.contains('opening')) return;
    opening.classList.replace('opening', 'opening-reveal');
    document.removeEventListener('focusin', closeOpening);
  };
  const heroPhotos = [...document.querySelectorAll('link[rel="preload"][as="image"]')];
  const photosReady = Promise.allSettled(heroPhotos.map((link) => {
    const image = new Image();
    image.src = link.href;
    return image.decode();
  }));
  const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
  document.addEventListener('focusin', closeOpening, { once: true });
  Promise.race([Promise.all([photosReady, wait(980)]), wait(1450)]).then(closeOpening);
}

const icons = {
  system: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  light: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2.4m0 16.2v2.4M1.5 12h2.4m16.2 0h2.4M4.6 4.6l1.7 1.7m11.4 11.4 1.7 1.7M4.6 19.4l1.7-1.7m11.4-11.4 1.7-1.7"/>',
  dark: '<path d="M21 13.2A9 9 0 0 1 10.8 3 9 9 0 1 0 21 13.2Z"/>',
  search: '<circle cx="10.6" cy="10.6" r="7.7"/><path d="m16.25 16.25 5.25 5.25"/>',
  heart: '<path d="M12 21 3.9 12.8C-1.8 6.7 6.5-1 12 6c5.5-7 13.8.7 8.1 6.8Z"/>',
  menu: '<path d="M2 6h20M2 12h20M2 18h20"/>',
  close: '<path d="M4 4l16 16M4 20 20 4"/>',
  chevron: '<path d="m5 9 7 7 7-7"/>',
  arrow: '<path d="M-5 12h34m-7-7 7 7-7 7"/>',
  down: '<path d="M12 2v20m-7-7 7 7 7-7"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  reel: '<rect x="2.5" y="2.5" width="19" height="19" rx="5"/><path d="M3 8.5h18M8 3l3 5m3-5 3 5"/><path d="m10 12 5 2.75-5 2.75z" fill="currentColor" stroke-width="1"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.75" r=".4"/>',
  phone: '<path d="m7 3 3 5-2 2c1 3 3 5 6 6l2-2 5 3-1 4C11 23 1 13 3 4z"/>',
  mail: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
  whatsapp: '<path d="M3.7 16.7 2 22l5.5-1.5A9.6 9.6 0 1 0 3.7 16.7Z"/><path d="M8 7c-3 3 5 11 8 10l1-2-3-1.5-1 1c-1.7-.8-2.5-1.8-3.4-3.6l1-1L9 7Z" stroke-width="1.2"/>',
};

function icon(name) {
  const box = name === 'arrow' ? '-6 0 37 24' : '0 0 24 24';
  return `<svg viewBox="${box}" aria-hidden="true">${icons[name]}</svg>`;
}

function renderIcons(container) {
  container.querySelectorAll('[data-icon]').forEach((item) => {
    item.innerHTML = icon(item.dataset.icon);
  });
}
renderIcons(document);
document.querySelectorAll('template').forEach((template) => renderIcons(template.content));

const themePicker = document.querySelector('.theme-picker');
const themeSummary = themePicker.querySelector('summary');
const themeChoices = [...themePicker.querySelectorAll('[data-theme-choice]')];

function syncTheme() {
  const mode = document.documentElement.dataset.theme;
  themeChoices.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.themeChoice === mode));
  });
  themeSummary.innerHTML = `<i>${icon(mode)}</i>`;
  themeSummary.setAttribute('aria-label', `Change theme, currently ${mode}`);
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).backgroundColor;
}

themeChoices.forEach((button) => {
  button.addEventListener('click', () => {
    const mode = button.dataset.themeChoice;
    document.documentElement.dataset.theme = mode;
    try {
      localStorage.setItem('arora-couture-theme', mode);
    } catch {
      // Keep the selected theme for this visit.
    }
    syncTheme();
    themePicker.open = false;
    themeSummary.focus();
  });
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncTheme);
syncTheme();

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const collectionNav = document.querySelector('.collection-nav');
const categories = document.querySelector('#categories');
const categoryButton = collectionNav.querySelector('button');

function setCategories(open) {
  categories.hidden = !open;
  categoryButton.setAttribute('aria-expanded', String(open));
}

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('i').innerHTML = icon(open ? 'close' : 'menu');
  setCategories(false);
}

menu.addEventListener('click', (event) => {
  event.stopPropagation();
  themePicker.open = false;
  setMenu(!navigation.classList.contains('is-open'));
});
categoryButton.addEventListener('click', () => setCategories(categories.hidden));
matchMedia('(max-width: 920px)').addEventListener('change', () => setMenu(false));
function dismissOutside(target) {
  if (!themePicker.contains(target)) themePicker.open = false;
  if (!collectionNav.contains(target)) setCategories(false);
  if (navigation.classList.contains('is-open') && !navigation.contains(target) && !menu.contains(target)) setMenu(false);
}
document.addEventListener('focusin', (event) => dismissOutside(event.target));
document.addEventListener('click', (event) => {
  dismissOutside(event.target);
  if (event.target.closest('#navigation a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (themePicker.open) {
    themePicker.open = false;
    themeSummary.focus();
  } else if (!categories.hidden) {
    setCategories(false);
    categoryButton.focus();
  } else if (navigation.classList.contains('is-open')) {
    setMenu(false);
    menu.focus();
  }
});

// Track the section under the sticky navigation, including the last short section.
const navLinks = [...navigation.querySelectorAll('.nav-link')];
const sections = navLinks.map((link) => document.querySelector(link.hash));
function highlightSection() {
  const threshold = Math.max(110, window.innerHeight * .28);
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let active = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= threshold) active = i;
  });
  if (atEnd) active = sections.length - 1;
  if (navLinks[active].hasAttribute('aria-current')) return;
  navLinks.forEach((link) => link.removeAttribute('aria-current'));
  navLinks[active].setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);

const looks = [...document.querySelectorAll('.look')].map((card) => {
  const name = card.querySelector('.look-name').textContent;
  const image = card.querySelector('img');
  const link = card.querySelector('a');
  const terms = [name, card.dataset.category, card.dataset.tags, image.alt].join(' ').toLowerCase();
  link.insertAdjacentHTML('beforeend', '<span class="sr-only"> on Instagram (opens in a new tab)</span>');
  card.querySelector('.photo').insertAdjacentHTML('beforeend',
    `<span class="photo-action"><i>${icon('reel')}</i><span>Watch reel</span></span>`);
  card.querySelector('.look-name').insertAdjacentHTML('beforeend', `<i>${icon('external')}</i>`);
  return { id: card.id, card, name, link, image, terms };
});

const moreButton = document.querySelector('.more');
const filters = [...document.querySelectorAll('.filters button')];
const tablet = matchMedia('(min-width: 741px) and (max-width: 1040px)');
let filter = 'all';
let expanded = false;

function filterLooks() {
  const matches = looks.filter(({ card }) => filter === 'all' || filter === card.dataset.category);
  const startCount = tablet.matches ? 6 : 8;
  const visible = expanded ? matches : matches.slice(0, startCount);
  looks.forEach((look) => look.card.hidden = !visible.includes(look));
  filters.forEach((button) => button.setAttribute('aria-pressed', String(filter === button.dataset.filter)));
  moreButton.hidden = matches.length <= startCount;
  moreButton.setAttribute('aria-expanded', String(expanded));
  moreButton.querySelector('span').textContent = expanded ? 'Show fewer looks' : `View all ${matches.length} looks`;
  document.querySelector('#collection-status').textContent = `Showing ${visible.length} of ${matches.length} looks`;
  highlightSection();
}

document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    expanded = false;
    filterLooks();
  });
});
moreButton.addEventListener('click', () => {
  expanded = !expanded;
  filterLooks();
  if (!expanded) document.querySelector('#collection').scrollIntoView();
  else looks[tablet.matches ? 6 : 8].link.focus({ preventScroll: true });
});
tablet.addEventListener('change', filterLooks);
filterLooks();

// Gallery links stay native so Instagram can handle the URL on supported devices.
const savedKey = 'arora-couture-saved-looks';
const savedButton = document.querySelector('[data-open="saved"]');
let saved = new Set();
try {
  const ids = JSON.parse(localStorage.getItem(savedKey) || '[]');
  saved = new Set(looks.filter(({ id }) => ids.includes(id)).map(({ id }) => id));
} catch {
  // A private window may block persistent storage.
}

function saveButton(look) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'icon-button save';
  button.dataset.save = look.id;
  button.setAttribute('aria-label', `Save ${look.name}`);
  button.setAttribute('aria-pressed', String(saved.has(look.id)));
  button.innerHTML = `<i>${icon('heart')}</i>`;
  return button;
}

function updateSavedIndicator() {
  savedButton.classList.toggle('has-looks', saved.size > 0);
  savedButton.setAttribute('aria-label', `Saved looks (${saved.size})`);
}

looks.forEach((look) => look.card.append(saveButton(look)));
updateSavedIndicator();

const panel = document.querySelector('#panel');
const panelBody = panel.querySelector('.panel-body');
const titles = { search: 'Search the collection', saved: 'Saved looks', enquiry: 'Your enquiry' };

function renderResults(matches, empty) {
  const results = panel.querySelector('.results');
  results.replaceChildren();
  if (!matches.length) results.textContent = empty;
  matches.forEach((look) => {
    const row = document.createElement('div');
    row.className = 'result';
    const link = look.link.cloneNode(false);
    const image = look.image.cloneNode();
    image.removeAttribute('srcset');
    const caption = document.createElement('span');
    caption.textContent = look.name;
    const hint = document.createElement('small');
    hint.innerHTML = 'Watch reel <span aria-hidden="true">↗</span><span class="sr-only"> on Instagram (opens in a new tab)</span>';
    caption.append(hint);
    link.append(image, caption);
    row.append(link, saveButton(look));
    results.append(row);
  });
}

function renderSaved() {
  renderResults(looks.filter(({ id }) => saved.has(id)), 'Tap the heart on a look to save it here.');
  panel.querySelector('[data-open="enquiry"]').hidden = !saved.size;
}

function toggleSaved(button) {
  const id = button.dataset.save;
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  try {
    localStorage.setItem(savedKey, JSON.stringify([...saved]));
  } catch {
    // Retain the changes in memory for this visit.
  }
  updateSavedIndicator();
  document.querySelectorAll(`[data-save="${id}"]`).forEach((item) => {
    item.setAttribute('aria-pressed', String(saved.has(id)));
  });
  if (panel.open && panel.dataset.view === 'saved') {
    const index = [...panel.querySelectorAll('[data-save]')].indexOf(button);
    renderSaved();
    const remaining = panel.querySelectorAll('[data-save]');
    (remaining[index] || remaining[remaining.length - 1] || panel.querySelector('.close')).focus();
  }
}

function showPanel(view) {
  panel.dataset.view = view;
  panel.querySelector('h2').textContent = titles[view];
  panelBody.replaceChildren(document.querySelector('#' + view).content.cloneNode(true));
  if (view === 'search') {
    const input = panel.querySelector('input');
    const update = () => {
      const words = input.value.toLowerCase().trim().split(/\s+/);
      renderResults(looks.filter(({ terms }) => words.every((word) => terms.includes(word))),
        'No matching looks. Try another colour, occasion or style.');
    };
    input.addEventListener('input', update);
    update();
  }
  if (view === 'saved') renderSaved();
  if (view === 'enquiry') {
    const include = panel.querySelector('.include-saved');
    include.hidden = !saved.size;
    include.querySelector('input').checked = saved.size > 0;
    include.querySelector('span').textContent = `Include ${saved.size} saved look${saved.size === 1 ? '' : 's'}`;
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    panel.querySelector('[type="date"]').min = now.toISOString().slice(0, 10);
  }
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  panelBody.querySelector('input')?.focus();
}

document.addEventListener('click', (event) => {
  const save = event.target.closest('[data-save]');
  const action = event.target.closest('[data-open]');
  if (save) toggleSaved(save);
  if (action) showPanel(action.dataset.open);
});
panel.querySelector('.close').addEventListener('click', () => panel.close());
panel.addEventListener('click', (event) => {
  if (event.target !== panel) return;
  const bounds = panel.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) panel.close();
});
panel.addEventListener('close', () => panelBody.replaceChildren());
panel.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(event.target);
  const message = [
    'Hello Arora Couture, I’d like to enquire about a custom ensemble.',
    `Name: ${fields.get('name')}`,
    `Phone: ${fields.get('phone')}`,
    `Occasion: ${fields.get('occasion')}`,
  ];
  if (fields.get('date')) message.push(`Event date: ${fields.get('date')}`);
  if (fields.has('saved')) {
    const names = looks.filter(({ id }) => saved.has(id)).map(({ name }) => name);
    message.push(`Saved looks: ${names.join(', ')}`);
  }
  if (fields.get('details')) message.push(`Details: ${fields.get('details')}`);
  window.open('https://wa.me/919099201402?text=' + encodeURIComponent(message.join('\n')), '_blank', 'noopener,noreferrer');
});

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal');
      reveal.unobserve(entry.target);
    }
  }, { threshold: .1 });
  document.querySelectorAll('[data-reveal]').forEach((element) => reveal.observe(element));
}
