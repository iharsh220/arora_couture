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
  light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  dark: '<path d="M21 13.2A9 9 0 0 1 10.8 3 9 9 0 1 0 21 13.2Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  heart: '<path d="M12 21 4 13C-2 7 6 1 12 7c6-6 14 0 8 6z"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  dress: '<path d="M10 2h4m-4 0c1 4-4 4-3 8l3 3-4 9h12l-4-9 3-3c1-4-4-4-3-8m-4 11h4"/>',
  fabric: '<path d="m2 12 10-7 10 7-10 7zm1 4 9 6 9-6M7 9l10 7"/>',
  scissors: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16 19 3M16 16 5 3"/>',
  gem: '<path d="M2 9 6 4h12l4 5-10 12zM2 9h20M8 9l4 12 4-12-4-5z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>',
  chat: '<path d="M22 11a10 9 0 0 1-14 8l-5 2 1.5-5A10 9 0 1 1 22 11Z"/><path d="M8 11h.1m4 0h.1m4 0h.1"/>',
  pen: '<path d="m3 21 1-5L17 3l4 4L8 20zm12-16 4 4M4 16l4 4m3 1h10"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.1"/>',
  video: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
  phone: '<path d="m7 3 3 5-2 2c1 3 3 5 6 6l2-2 5 3-1 4C11 23 1 13 3 4z"/>',
  mail: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
};

document.querySelectorAll('[data-icon]').forEach((icon) => {
  icon.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[icon.dataset.icon]}</svg>`;
});

const themePicker = document.querySelector('.theme-picker');
const themeSummary = themePicker.querySelector('summary');
const themeChoices = [...themePicker.querySelectorAll('[data-theme-choice]')];
const themeColor = document.querySelector('meta[name="theme-color"]');
const deviceTheme = matchMedia('(prefers-color-scheme: dark)');
const themeStorageKey = 'arora-couture-theme';

function syncThemeColor() {
  themeColor.content = getComputedStyle(document.documentElement).backgroundColor;
}

function syncThemePicker() {
  const activeMode = document.documentElement.dataset.theme || 'system';
  const activeChoice = themeChoices.find((choice) => choice.dataset.themeChoice === activeMode);
  themeChoices.forEach((choice) => choice.setAttribute('aria-pressed', String(choice === activeChoice)));
  const label = activeChoice.getAttribute('aria-label');
  themeSummary.replaceChildren(activeChoice.firstElementChild.cloneNode(true));
  themeSummary.setAttribute('aria-label', `Change color theme. Current: ${label}`);
  themeSummary.title = label;
  syncThemeColor();
}

themeChoices.forEach((choice) => {
  choice.addEventListener('click', () => {
    const mode = choice.dataset.themeChoice;
    if (mode === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = mode;

    try {
      if (mode === 'system') localStorage.removeItem(themeStorageKey);
      else localStorage.setItem(themeStorageKey, mode);
    } catch {
      // The selected theme still applies to the current page.
    }
    syncThemePicker();
    themePicker.open = false;
    themeSummary.focus();
  });
});
document.addEventListener('click', (event) => {
  if (!themePicker.contains(event.target)) themePicker.open = false;
});
themePicker.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !themePicker.open) return;
  themePicker.open = false;
  themeSummary.focus();
});
deviceTheme.addEventListener('change', syncThemeColor);
syncThemePicker();

const details = {
  bridal: ['lehenga.jpg', 'Hand-embellished silhouettes for the wedding ceremony.'],
  mehendi: ['haldi.jpg', 'Golden mirror work and gota borders for festive daytime celebrations.'],
  reception: ['reception.jpg', 'Beadwork, sculpted silhouettes and layered tulle for the reception.'],
  contemporary: ['cocktail.jpg', 'Modern draping and embroidered details for cocktail evenings.'],
  bespoke: ['sangeet.jpg', 'A made-to-measure ensemble developed with you from first sketch to final fitting.'],
};
const cards = [...document.querySelectorAll('[data-look]')].map((card) => ({
  id: card.dataset.look,
  name: card.querySelector('span').firstChild.textContent.trim(),
}));
const panel = document.querySelector('#panel');
const panelTitle = panel.querySelector('h2');
const panelBody = panel.querySelector('.panel-body');
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const savedKey = 'arora-couture-saved';
let saved = new Set();

try {
  saved = new Set(JSON.parse(localStorage.getItem(savedKey) || '[]'));
} catch {
  // Saving still works for this session when browser storage is unavailable.
}

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !panel.open && navigation.classList.contains('is-open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 900px)').addEventListener('change', () => setMenu(false));

document.querySelectorAll('.social-grid a').forEach((link) => {
  const shortcut = document.createElement('a');
  shortcut.href = link.href;
  shortcut.setAttribute('aria-label', link.querySelector('small').previousSibling.textContent.trim());
  shortcut.append(link.firstElementChild.cloneNode(true));
  document.querySelector('.footer-social').append(shortcut);
});

function showPanel(title, view) {
  panelTitle.textContent = title;
  panelBody.replaceChildren();
  if (view) panelBody.append(document.querySelector('#' + view).content.cloneNode(true));
  if (!panel.open) panel.showModal();
}

function showLook(card) {
  const [image, description] = details[card.id];
  showPanel(card.name);
  const preview = document.createElement('div');
  preview.className = 'look-preview';
  preview.innerHTML = `<img src="assets/${image}" alt="${card.name}">
    <div><p>${description}</p><button class="button outline" type="button"></button>
    <button class="button gold" type="button" data-open="enquiry">Enquire Now</button></div>`;
  const saveButton = preview.querySelector('.outline');
  const updateSaveButton = () => {
    const isSaved = saved.has(card.id);
    saveButton.textContent = isSaved ? 'Saved' : 'Save collection';
    saveButton.setAttribute('aria-pressed', String(isSaved));
  };
  updateSaveButton();
  saveButton.addEventListener('click', () => {
    if (saved.has(card.id)) saved.delete(card.id);
    else saved.add(card.id);
    try {
      localStorage.setItem(savedKey, JSON.stringify([...saved]));
    } catch {
      // The current session retains the selection.
    }
    updateSaveButton();
  });
  panelBody.append(preview);
  saveButton.focus();
}

function renderResults(container, matches, emptyMessage) {
  container.replaceChildren();
  if (!matches.length) container.textContent = emptyMessage;
  matches.forEach((card) => {
    const result = document.createElement('button');
    result.className = 'result';
    result.textContent = card.name;
    result.addEventListener('click', () => showLook(card));
    container.append(result);
  });
}

document.addEventListener('click', (event) => {
  const look = event.target.closest('[data-look]');
  if (look) {
    event.preventDefault();
    showLook(cards.find((card) => card.id === look.dataset.look));
    return;
  }

  const action = event.target.closest('[data-open]')?.dataset.open;
  if (action === 'enquiry') {
    showPanel('Enquire Now', 'enquiry');
    panelBody.querySelector('input').focus();
  }
  if (action === 'saved') {
    showPanel('Saved Collections');
    const results = document.createElement('div');
    results.className = 'results';
    panelBody.append(results);
    renderResults(results, cards.filter((card) => saved.has(card.id)), 'Save a collection to find it here.');
  }
  if (action === 'search') {
    showPanel('Search Collections', 'search');
    const input = panelBody.querySelector('input');
    const results = panelBody.querySelector('.results');
    const update = () => renderResults(
      results,
      cards.filter((card) => card.name.toLowerCase().includes(input.value.trim().toLowerCase())),
      'No matching collections.',
    );
    input.addEventListener('input', update);
    update();
    input.focus();
  }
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
  if (fields.get('details')) message.push(`Details: ${fields.get('details')}`);
  window.location.href = 'https://wa.me/919099201402?text=' + encodeURIComponent(message.join('\n'));
});
