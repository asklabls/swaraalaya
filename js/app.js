'use strict';

// ── Script definitions ────────────────────────────────────────────────────────
const SCRIPTS = [
  { id: 'devanagari', label: 'देवनागरी', name: 'Devanagari' },
  { id: 'tamil',      label: 'தமிழ்',    name: 'Tamil'      },
  { id: 'telugu',     label: 'తెలుగు',   name: 'Telugu'     },
  { id: 'kannada',    label: 'ಕನ್ನಡ',    name: 'Kannada'    },
  { id: 'malayalam',  label: 'മലയാളം',   name: 'Malayalam'  },
  { id: 'bengali',    label: 'বাংলা',    name: 'Bengali'    },
  { id: 'gujarati',   label: 'ગુજરાતી',  name: 'Gujarati'   },
  { id: 'gurmukhi',   label: 'ਪੰਜਾਬੀ',  name: 'Gurmukhi'   },
  { id: 'oriya',      label: 'ଓଡ଼ିଆ',    name: 'Odia'       },
  { id: 'iast',       label: 'IAST',     name: 'IAST'       },
  { id: 'itrans',     label: 'ITRANS',   name: 'ITRANS'     },
];
const SCRIPT_DEFAULT = 'devanagari';
const SETTINGS_KEY   = 'swaralaya-script';
const THEME_KEY      = 'swaralaya-theme';
const PIN_KEY        = 'swaralaya-nav-pinned';

// ── Themes ────────────────────────────────────────────────────────────────────
const THEMES = [
  { id: 'sandstone', label: 'Sandstone', bg: '#fdf8f0', accent: '#62b2ba', bar: '#1e2d3d' },
  { id: 'slate',     label: 'Slate',     bg: '#f7f8fc', accent: '#3b82f6', bar: '#1e3a5f' },
  { id: 'forest',    label: 'Forest',    bg: '#f2f8f0', accent: '#2d9c58', bar: '#1a3d2a' },
  { id: 'saffron',   label: 'Saffron',   bg: '#fffbf0', accent: '#d97706', bar: '#7c2d12' },
  { id: 'night',     label: 'Night',     bg: '#1e1e2e', accent: '#89b4fa', bar: '#11111b' },
];

// ── Book catalogue ────────────────────────────────────────────────────────────
const BOOKS = [
  { id: 'svara',  devName: 'स्वर',  engName: 'Svara',  type: 'placeholder', icon: 'स्व', placeholderIcon: '𝄞' },
  { id: 'raga',   devName: 'राग',   engName: 'Rāga',   type: 'placeholder', icon: 'राग', placeholderIcon: '🎵' },
  { id: 'tala',   devName: 'ताल',   engName: 'Tāḷa',   type: 'placeholder', icon: 'ता',  placeholderIcon: '🥁' },
  { id: 'kriti',  devName: 'कृति',  engName: 'Kṛti',   type: 'placeholder', icon: 'कृ',  placeholderIcon: '📜' },
  { id: 'about',  devName: 'About', engName: 'About',  type: 'about-menu',  icon: 'Ab',
    sections: [
      { id: 'about',   engName: 'About'   },
      { id: 'contact', engName: 'Contact' },
      { id: 'support', engName: 'Support' },
    ]
  },
];

// ── Private/data base URLs ────────────────────────────────────────────────────
const isLocal = ['localhost', '127.0.0.1', ''].includes(location.hostname)
             || /^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(location.hostname);
const PRIVATE_BASE = isLocal ? 'private' : null; // set to R2 URL when deploying

// ── State ─────────────────────────────────────────────────────────────────────
let currentScript  = localStorage.getItem(SETTINGS_KEY) || SCRIPT_DEFAULT;
let currentPanel   = 'welcome';
let activeDrawer   = null;
let hoverOpened    = false;
let pinnedNav      = localStorage.getItem(PIN_KEY) === '1';

// ── DOM refs ──────────────────────────────────────────────────────────────────
const $app             = document.getElementById('app');
const $panelWelcome    = document.getElementById('panel-welcome');
const $panelPlaceholder= document.getElementById('panel-placeholder');
const $panelAbout      = document.getElementById('panel-about');
const $panelTranslit   = document.getElementById('panel-translit');
const $drawerBackdrop  = document.getElementById('drawer-backdrop');

// ── Transliteration ───────────────────────────────────────────────────────────
const VEDIC_MARKS_RE = /[\u0951-\u0954\u1CD0-\u1CFF\uA8E0-\uA8F7]/g;

function translit(text) {
  if (!text || typeof text !== 'string') return text || '';
  if (currentScript === 'devanagari') return text;
  text = text.replace(VEDIC_MARKS_RE, '');
  try { return Sanscript.t(text, 'devanagari', currentScript); }
  catch (_) { return text; }
}

function translitMixed(text) {
  if (!text) return '';
  if (currentScript === 'devanagari') return text;
  return text.replace(/[\u0900-\u097F\u1CD0-\u1CFF\uA8E0-\uA8F7]+/g, m => translit(m));
}

function retranslit() {
  document.querySelectorAll('.dev-text').forEach(el => {
    if (el._devText !== undefined) el.textContent = translit(el._devText);
  });
}

// ── Themes ────────────────────────────────────────────────────────────────────
function applyTheme(id) {
  const theme = THEMES.find(t => t.id === id) || THEMES[0];
  if (theme.id === 'sandstone') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme.id;
  localStorage.setItem(THEME_KEY, theme.id);
  document.querySelectorAll('.theme-swatch').forEach(sw => {
    sw.classList.toggle('active', sw.dataset.theme === theme.id);
  });
}

function buildThemePicker() {
  const menu = document.getElementById('theme-menu');
  THEMES.forEach(t => {
    const sw = document.createElement('div');
    sw.className = 'theme-swatch';
    sw.title = t.label;
    sw.dataset.theme = t.id;
    // Split circle: left = bg colour, right = accent
    sw.style.background = `linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%)`;
    sw.style.border = `2px solid ${t.bar}`;
    sw.addEventListener('click', () => { applyTheme(t.id); closeMenus(); });
    menu.appendChild(sw);
  });
  document.getElementById('btn-theme').addEventListener('click', e => {
    e.stopPropagation();
    document.getElementById('theme-picker').classList.toggle('open');
    document.getElementById('script-dropdown').classList.remove('open');
  });
}

// ── Script switching ──────────────────────────────────────────────────────────
function setScript(id) {
  currentScript = id;
  localStorage.setItem(SETTINGS_KEY, id);
  const sc = SCRIPTS.find(s => s.id === id);
  const btn = document.getElementById('btn-script');
  if (btn && sc) { btn._devText = sc.label; btn.textContent = sc.label; }
  document.querySelectorAll('.script-menu-item').forEach(el => {
    el.classList.toggle('active', el.dataset.script === id);
  });
  retranslit();
}

function buildScriptDropdown() {
  const menu = document.getElementById('script-menu');
  SCRIPTS.forEach(sc => {
    const btn = document.createElement('button');
    btn.className = 'script-menu-item';
    btn.dataset.script = sc.id;
    btn.textContent = sc.label;
    btn.addEventListener('click', () => { setScript(sc.id); closeMenus(); });
    menu.appendChild(btn);
  });
  document.getElementById('btn-script').addEventListener('click', e => {
    e.stopPropagation();
    document.getElementById('script-dropdown').classList.toggle('open');
    document.getElementById('theme-picker').classList.remove('open');
  });
}

function buildScriptPills() {
  const container = document.getElementById('script-pills');
  if (!container) return;
  SCRIPTS.forEach(sc => {
    const pill = document.createElement('span');
    pill.className = 'script-pill';
    pill.textContent = sc.label;
    pill.title = sc.name;
    pill.addEventListener('click', () => setScript(sc.id));
    container.appendChild(pill);
  });
}

function closeMenus() {
  document.getElementById('theme-picker').classList.remove('open');
  document.getElementById('script-dropdown').classList.remove('open');
}

// ── Drawer system ─────────────────────────────────────────────────────────────
function openDrawer(id) {
  if (id === 'nav' && pinnedNav) return;
  if (activeDrawer === id) { closeDrawer(); return; }
  if (activeDrawer) closeDrawer();
  activeDrawer = id;
  const drawer = document.getElementById(`drawer-${id}`);
  if (drawer) drawer.classList.add('open');
  $drawerBackdrop.classList.add('visible');
  document.querySelectorAll('.bar-btn[data-drawer]').forEach(b => {
    b.classList.toggle('active', b.dataset.drawer === id);
  });
}

function closeDrawer() {
  if (!activeDrawer) return;
  if (activeDrawer === 'nav' && pinnedNav) return;
  const drawer = document.getElementById(`drawer-${activeDrawer}`);
  if (drawer) drawer.classList.remove('open');
  $drawerBackdrop.classList.remove('visible');
  document.querySelectorAll('.bar-btn[data-drawer]').forEach(b => b.classList.remove('active'));
  activeDrawer = null;
}

// ── Nav pin ───────────────────────────────────────────────────────────────────
function applyPinState() {
  document.body.classList.toggle('nav-pinned', pinnedNav);
  const btn = document.getElementById('btn-pin-nav');
  if (btn) { btn.classList.toggle('pinned', pinnedNav); btn.title = pinnedNav ? 'Unpin navigation' : 'Pin navigation open'; }
  const drawerNav = document.getElementById('drawer-nav');
  if (pinnedNav) {
    drawerNav.classList.add('open');
    $drawerBackdrop.classList.remove('visible');
    if (activeDrawer === 'nav') activeDrawer = null;
  } else {
    drawerNav.classList.remove('open');
  }
}

// ── Panel switcher ────────────────────────────────────────────────────────────
const PANELS = ['welcome', 'placeholder', 'raga', 'tala', 'kriti', 'svara', 'about', 'translit'];

function showPanel(name) {
  currentPanel = name;
  PANELS.forEach(id => {
    const el = document.getElementById(`panel-${id}`);
    if (el) el.style.display = id === name ? '' : 'none';
  });
  $app.scrollTop = 0;
}

// ── Nav tree ──────────────────────────────────────────────────────────────────
function buildNavTree() {
  const tree = document.getElementById('nav-tree');
  BOOKS.forEach(book => {
    const item = document.createElement('div');
    item.className = 'nav-book';

    if (book.type === 'placeholder') {
      const btn = document.createElement('button');
      btn.className = 'nav-book-btn nav-book-leaf dev-text';
      btn._devText = book.devName;
      btn.textContent = translit(book.devName);
      btn.addEventListener('click', () => {
        closeDrawer();
        showPlaceholder(book);
      });
      item.appendChild(btn);

    } else if (book.type === 'about-menu') {
      const btn = document.createElement('button');
      btn.className = 'nav-book-btn nav-book-leaf';
      btn.textContent = book.engName;
      btn.addEventListener('click', () => { closeDrawer(); showAbout(); });
      item.appendChild(btn);

      if (book.sections?.length) {
        const sections = document.createElement('div');
        sections.className = 'nav-sections';
        book.sections.forEach(sec => {
          const s = document.createElement('button');
          s.className = 'nav-section-btn';
          s.textContent = sec.engName;
          s.addEventListener('click', () => { closeDrawer(); showAbout(sec.id); });
          sections.appendChild(s);
        });
        btn.addEventListener('click', () => sections.classList.toggle('open'));
        item.appendChild(sections);
      }
    }

    tree.appendChild(item);
  });
}

// ── Icon bar ──────────────────────────────────────────────────────────────────
function buildIconBar() {
  const bar = document.getElementById('icon-bar');
  BOOKS.forEach(book => {
    const btn = document.createElement('button');
    btn.className = 'icon-bar-btn';
    btn.title = book.engName;
    const ch = document.createElement('span');
    ch.className = 'icon-bar-char dev-text';
    ch._devText = book.icon;
    ch.textContent = translit(book.icon);
    btn.appendChild(ch);
    btn.addEventListener('click', () => {
      openDrawer('nav');
    });
    bar.appendChild(btn);
  });
}

// ── Placeholder panel ─────────────────────────────────────────────────────────
function showPlaceholder(book) {
  const iconEl  = document.getElementById('placeholder-icon');
  const titleEl = document.getElementById('placeholder-title');
  if (iconEl) iconEl.textContent = book.placeholderIcon || '♪';
  if (titleEl) {
    titleEl._devText = book.devName;
    titleEl.textContent = translit(book.devName);
  }
  showPanel('placeholder');
}

// ── About panel ───────────────────────────────────────────────────────────────
const ABOUT_SECTIONS = [
  { id: 'about',   label: 'About',   content: `<div class="about-title">Swaralaya</div><p class="about-intro">स्वरालय — Abode of Svaras. A digital reference for Carnatic music.</p><p>This site is currently under development. Content for rāgas, tāḷas, compositions, and svara references is being prepared.</p>` },
  { id: 'contact', label: 'Contact', content: `<div class="about-title">Contact</div><p class="about-intro">Get in touch via the Paniniyam contact form.</p>` },
  { id: 'support', label: 'Support', content: `<div class="about-title">Support</div><p class="about-intro">If you find this useful, consider supporting on <a href="https://ko-fi.com/paniniyam" target="_blank" rel="noopener">Ko-fi ♥</a></p>` },
];

function showAbout(sectionId) {
  showPanel('about');
  const navEl     = document.getElementById('about-panel-nav');
  const contentEl = document.getElementById('about-panel-content');
  navEl.innerHTML = '';
  const target = sectionId || ABOUT_SECTIONS[0].id;
  ABOUT_SECTIONS.forEach(sec => {
    const btn = document.createElement('button');
    btn.className = 'about-panel-tab' + (sec.id === target ? ' active' : '');
    btn.textContent = sec.label;
    btn.addEventListener('click', () => {
      navEl.querySelectorAll('.about-panel-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      contentEl.innerHTML = sec.content;
    });
    navEl.appendChild(btn);
  });
  const active = ABOUT_SECTIONS.find(s => s.id === target) || ABOUT_SECTIONS[0];
  contentEl.innerHTML = active.content;
}

// ── Transliterator panel ──────────────────────────────────────────────────────
const TL_SCHEMES = [
  { id: 'devanagari', label: 'Devanagari' }, { id: 'iast',      label: 'IAST'      },
  { id: 'itrans',     label: 'ITRANS'     }, { id: 'slp1',      label: 'SLP1'      },
  { id: 'hk',        label: 'Harvard-Kyoto' }, { id: 'velthuis', label: 'Velthuis'  },
  { id: 'tamil',     label: 'Tamil'      }, { id: 'telugu',    label: 'Telugu'     },
  { id: 'kannada',   label: 'Kannada'    }, { id: 'malayalam', label: 'Malayalam'  },
  { id: 'bengali',   label: 'Bengali'    }, { id: 'gujarati',  label: 'Gujarati'   },
  { id: 'gurmukhi',  label: 'Gurmukhi'   }, { id: 'oriya',     label: 'Odia'       },
];

function initTranslit() {
  const fromSel = document.getElementById('tl-from');
  const toSel   = document.getElementById('tl-to');
  if (!fromSel) return;

  TL_SCHEMES.forEach(s => {
    const o1 = document.createElement('option'); o1.value = s.id; o1.textContent = s.label; fromSel.appendChild(o1);
    const o2 = document.createElement('option'); o2.value = s.id; o2.textContent = s.label; toSel.appendChild(o2);
  });
  fromSel.value = 'devanagari';
  toSel.value   = 'iast';

  function doTranslit() {
    const inp = document.getElementById('tl-input').value;
    if (!inp.trim()) { document.getElementById('tl-output').value = ''; return; }
    try {
      document.getElementById('tl-output').value = Sanscript.t(inp, fromSel.value, toSel.value);
    } catch (_) { document.getElementById('tl-output').value = '(error)'; }
  }

  document.getElementById('tl-input').addEventListener('input', doTranslit);
  fromSel.addEventListener('change', doTranslit);
  toSel.addEventListener('change', doTranslit);

  document.getElementById('tl-swap-btn').addEventListener('click', () => {
    const tmp = fromSel.value; fromSel.value = toSel.value; toSel.value = tmp;
    const inp = document.getElementById('tl-input');
    const out = document.getElementById('tl-output');
    inp.value = out.value; doTranslit();
  });

  document.getElementById('tl-reverse').addEventListener('click', () => {
    const tmp = fromSel.value; fromSel.value = toSel.value; toSel.value = tmp;
    doTranslit();
  });

  document.getElementById('tl-clear').addEventListener('click', () => {
    document.getElementById('tl-input').value = '';
    document.getElementById('tl-output').value = '';
  });

  document.getElementById('tl-copy').addEventListener('click', () => {
    const out = document.getElementById('tl-output').value;
    if (!out) return;
    navigator.clipboard.writeText(out).then(() => {
      const ok = document.getElementById('tl-copy-ok');
      ok.textContent = 'Copied!'; setTimeout(() => { ok.textContent = ''; }, 1500);
    });
  });
}

// ── Welcome panel ─────────────────────────────────────────────────────────────
function renderWelcome() {
  const titleEl = document.getElementById('welcome-title');
  if (titleEl) { titleEl._devText = 'स्वरालयम्'; titleEl.textContent = translit('स्वरालयम्'); }

  const subEl = document.getElementById('welcome-sub');
  if (subEl) subEl.innerHTML = 'A digital reference for <strong>Carnatic music</strong> — rāgas, tāḷas, compositions, and svara knowledge.';
}

// ── Welcome footer links ──────────────────────────────────────────────────────
function wireWelcomeLinks() {
  document.querySelectorAll('.welcome-legal-link[data-section]').forEach(a => {
    a.addEventListener('click', e => { e.preventDefault(); showAbout(a.dataset.section); });
  });
}

// ── Event wiring ──────────────────────────────────────────────────────────────
function wireEvents() {
  // Nav buttons
  document.getElementById('btn-nav').addEventListener('click', () => openDrawer('nav'));
  document.getElementById('btn-search').addEventListener('click', () => openDrawer('search'));
  document.getElementById('btn-translit').addEventListener('click', () => {
    showPanel('translit'); closeDrawer();
  });

  // Drawer close buttons
  document.querySelectorAll('.drawer-close').forEach(btn => {
    const id = btn.dataset.drawer;
    if (id) btn.addEventListener('click', () => closeDrawer());
  });

  // Backdrop closes drawer
  $drawerBackdrop.addEventListener('click', closeDrawer);

  // Pin
  document.getElementById('btn-pin-nav').addEventListener('click', () => {
    pinnedNav = !pinnedNav;
    localStorage.setItem(PIN_KEY, pinnedNav ? '1' : '0');
    applyPinState();
  });

  // Nav drawer title → home
  document.querySelector('#drawer-nav .drawer-title')?.addEventListener('click', () => {
    closeDrawer(); showPanel('welcome');
  });

  // Close menus on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('#theme-picker'))    document.getElementById('theme-picker').classList.remove('open');
    if (!e.target.closest('#script-dropdown')) document.getElementById('script-dropdown').classList.remove('open');
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeDrawer(); closeMenus(); }
  });
}

// ── Init ──────────────────────────────────────────────────────────────────────
function init() {
  buildThemePicker();
  buildScriptDropdown();
  buildScriptPills();
  buildNavTree();
  buildIconBar();
  wireEvents();
  wireWelcomeLinks();
  initTranslit();
  renderWelcome();

  // Restore saved theme
  const savedTheme = localStorage.getItem(THEME_KEY) || 'sandstone';
  applyTheme(savedTheme);

  // Restore saved script
  setScript(currentScript);

  // Restore pin state
  applyPinState();

  showPanel('welcome');
}

init();
