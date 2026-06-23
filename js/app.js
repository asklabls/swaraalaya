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
const SETTINGS_KEY   = 'swaraalaya-script';
const THEME_KEY      = 'swaraalaya-theme';
const PIN_KEY        = 'swaraalaya-nav-pinned';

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
  { id: 'melakarta',    devName: 'मेलकर्ता',  engName: 'Melakarta',    type: 'melakarta', icon: 'मे',
    sections: [
      { id: 'shuddha', devName: 'शुद्धमध्यम', engName: 'Śuddha Madhyama' },
      { id: 'prati',   devName: 'प्रतिमध्यम', engName: 'Prati Madhyama'  },
    ]
  },
  { id: 'raga',         devName: 'राग',       engName: 'Rāga',          type: 'raga',        icon: 'रा' },
  { id: 'ragalakshana', devName: 'रागलक्षण',  engName: 'Rāgalakṣaṇa',  type: 'placeholder', icon: 'ल',  placeholderIcon: '♩' },
  { id: 'books',        devName: 'Books',     engName: 'Books',         type: 'placeholder', icon: 'Bk', placeholderIcon: '📚' },
  { id: 'composers',    devName: 'Composers', engName: 'Composers',     type: 'placeholder', icon: 'Co', placeholderIcon: '🎵',
    sections: [
      { id: 'tyagaraja',    devName: 'त्यागराज',     engName: 'Tyāgarāja'    },
      { id: 'shyamasastry', devName: 'श्यामशास्त्रि', engName: 'Śyāma Śāstri' },
      { id: 'dikshitar',    devName: 'दीक्षितार',    engName: 'Dīkṣitar'     },
    ]
  },
  { id: 'theory',       devName: 'Theory',    engName: 'Theory',        type: 'placeholder', icon: 'Th', placeholderIcon: '📖' },
  { id: 'about',        devName: 'About',     engName: 'About',         type: 'about-menu',  icon: 'Ab',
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
const PANELS = ['welcome', 'placeholder', 'melakarta', 'raga', 'ragalakshana', 'books', 'composers', 'theory', 'about', 'translit'];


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

    if (book.type === 'melakarta') {
      const btn = document.createElement('button');
      btn.className = 'nav-book-btn dev-text';
      btn._devText = book.devName;
      btn.textContent = translit(book.devName);
      item.appendChild(btn);

      const sections = document.createElement('div');
      sections.className = 'nav-sections';
      book.sections.forEach(sec => {
        const s = document.createElement('button');
        s.className = 'nav-section-btn dev-text';
        s._devText = sec.devName;
        s.textContent = translit(sec.devName);
        s.addEventListener('click', () => { closeDrawer(); showMelakartsPanel(sec.id); });
        sections.appendChild(s);
      });
      btn.addEventListener('click', () => {
        sections.classList.toggle('open');
        showMelakartsPanel();
        closeDrawer();
      });
      item.appendChild(sections);

    } else if (book.type === 'raga') {
      const btn = document.createElement('button');
      btn.className = 'nav-book-btn nav-book-leaf dev-text';
      btn._devText = book.devName;
      btn.textContent = translit(book.devName);
      btn.addEventListener('click', () => { closeDrawer(); showRagaPanel(); });
      item.appendChild(btn);

    } else if (book.type === 'placeholder') {
      const btn = document.createElement('button');
      btn.className = 'nav-book-btn dev-text' + (book.sections?.length ? '' : ' nav-book-leaf');
      btn._devText = book.devName;
      btn.textContent = translit(book.devName);
      item.appendChild(btn);
      if (book.sections?.length) {
        const sections = document.createElement('div');
        sections.className = 'nav-sections';
        book.sections.forEach(sec => {
          const s = document.createElement('button');
          s.className = 'nav-section-btn';
          s.textContent = sec.engName;
          s.addEventListener('click', () => { closeDrawer(); showPlaceholder({ ...book, devName: sec.engName, engName: sec.engName }); });
          sections.appendChild(s);
        });
        btn.addEventListener('click', () => sections.classList.toggle('open'));
        item.appendChild(sections);
      } else {
        btn.addEventListener('click', () => { closeDrawer(); showPlaceholder(book); });
      }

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
      if      (book.type === 'melakarta')  { showMelakartsPanel(); }
      else if (book.type === 'raga')       { showRagaPanel(); }
      else if (book.type === 'about-menu') { showAbout(); }
      else                                 { showPlaceholder(book); }
    });
    bar.appendChild(btn);
  });
}

// ── Melakarta wheel ───────────────────────────────────────────────────────────
const CHAKRA_COLORS = [
  '#e8836e', '#f0a24e', '#d4c44a', '#7ab856', '#4aad8a', '#3b9db0',  // M1: warm
  '#5a8fd4', '#7b6fc8', '#a866c0', '#d05a8e', '#c0685c', '#8a9ab0',  // M2: cool
];

function applyMelaFilter(panel, filter) {
  panel.querySelectorAll('[data-chakra]').forEach(el => {
    const n = +el.dataset.chakra;
    el.style.opacity = !filter ? '1'
      : filter === 'shuddha' ? (n <= 6  ? '1' : '0.25')
      :                        (n > 6   ? '1' : '0.25');
  });
}

async function showMelakartsPanel(filter) {
  const panel = document.getElementById('panel-melakarta');
  showPanel('melakarta');

  if (!panel._built) {
    panel._built = true;
    panel.innerHTML = '<div class="raga-loading">Loading…</div>';
    let melaMap;
    try { melaMap = await loadRagaData(); }
    catch (e) { panel.innerHTML = '<div class="raga-loading">Failed to load data.</div>'; return; }
    panel.innerHTML = '';
    buildMelakartsPanel(panel, melaMap);
  }

  applyMelaFilter(panel, filter);
}

function buildMelakartsPanel(panel, melaMap) {
  // 30% bigger: R 228→296, inner hole bigger: R_INNER 88→130
  // Placeholder circles touch outer edge: center at R−IMG_R, radius IMG_R
  const SIZE = 650, CX = 325, CY = 325, R = 296, R_INNER = 130, IMG_R = 56;
  const IMG_CX_R = R - IMG_R; // distance from wheel center to image circle center

  const wheelWrap = document.createElement('div');
  wheelWrap.className = 'mela-wheel-wrap';
  panel.appendChild(wheelWrap);

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
  svg.style.cssText = 'width:100%;max-width:624px;display:block;margin:0 auto;';
  wheelWrap.appendChild(svg);

  // Interactive popup — hover sector to show, move into popup to click
  const popup = document.createElement('div');
  popup.className = 'mela-popup';
  popup.style.display = 'none';
  document.body.appendChild(popup);
  panel._popup = popup;

  let activePathEl = null;
  let _hideTimer = null;

  function scheduleHide() {
    _hideTimer = setTimeout(() => {
      popup.style.display = 'none';
      if (activePathEl) { activePathEl.removeAttribute('fill-opacity'); activePathEl = null; }
    }, 180);
  }
  function cancelHide() { clearTimeout(_hideTimer); }

  popup.addEventListener('mouseenter', cancelHide);
  popup.addEventListener('mouseleave', scheduleHide);

  const detail = document.createElement('div');
  detail.className = 'mela-chakra-detail';
  panel.appendChild(detail);

  function deg2rad(d) { return d * Math.PI / 180; }

  for (let i = 0; i < 12; i++) {
    const chakraNo = i + 1;
    const color = CHAKRA_COLORS[i];
    const melaStart = i * 6 + 1;

    const s1 = deg2rad(-90 + i * 30);
    const s2 = deg2rad(-90 + (i + 1) * 30);
    const sm = deg2rad(-90 + i * 30 + 15);

    const ox1 = CX + R * Math.cos(s1), oy1 = CY + R * Math.sin(s1);
    const ox2 = CX + R * Math.cos(s2), oy2 = CY + R * Math.sin(s2);
    const ix1 = CX + R_INNER * Math.cos(s1), iy1 = CY + R_INNER * Math.sin(s1);
    const ix2 = CX + R_INNER * Math.cos(s2), iy2 = CY + R_INNER * Math.sin(s2);

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', `M ${ix1} ${iy1} L ${ox1} ${oy1} A ${R} ${R} 0 0 1 ${ox2} ${oy2} L ${ix2} ${iy2} A ${R_INNER} ${R_INNER} 0 0 0 ${ix1} ${iy1} Z`);
    path.setAttribute('fill', color);
    path.setAttribute('stroke', '#fff');
    path.setAttribute('stroke-width', '2.5');
    path.setAttribute('data-chakra', chakraNo);
    path.style.cursor = 'pointer';
    path.style.transition = 'fill-opacity .12s';
    svg.appendChild(path);

    // Placeholder circle — center touches outer edge (IMG_CX_R from wheel center)
    const imgX = CX + IMG_CX_R * Math.cos(sm);
    const imgY = CY + IMG_CX_R * Math.sin(sm);

    const circ = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circ.setAttribute('cx', imgX); circ.setAttribute('cy', imgY); circ.setAttribute('r', IMG_R);
    circ.setAttribute('fill', 'rgba(255,255,255,0.30)');
    circ.setAttribute('pointer-events', 'none');
    svg.appendChild(circ);

    // Chakra number
    const numT = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    numT.setAttribute('x', imgX); numT.setAttribute('y', imgY - 7);
    numT.setAttribute('text-anchor', 'middle'); numT.setAttribute('dominant-baseline', 'middle');
    numT.setAttribute('font-size', '18'); numT.setAttribute('font-weight', '700');
    numT.setAttribute('fill', 'rgba(0,0,0,0.65)'); numT.setAttribute('pointer-events', 'none');
    numT.textContent = chakraNo;
    svg.appendChild(numT);

    // Chakra name
    const nameT = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    nameT.setAttribute('x', imgX); nameT.setAttribute('y', imgY + 13);
    nameT.setAttribute('text-anchor', 'middle'); nameT.setAttribute('dominant-baseline', 'middle');
    nameT.setAttribute('font-size', '9.5'); nameT.setAttribute('fill', 'rgba(0,0,0,0.55)');
    nameT.setAttribute('pointer-events', 'none');
    nameT.textContent = CHAKRA_NAMES[i];
    svg.appendChild(nameT);

    const melaNumbers = Array.from({length: 6}, (_, j) => melaStart + j);

    path.addEventListener('mouseenter', e => {
      cancelHide();
      if (activePathEl && activePathEl !== path) activePathEl.removeAttribute('fill-opacity');
      activePathEl = path;
      path.setAttribute('fill-opacity', '0.75');

      // Build popup
      popup.innerHTML = `<div class="mela-popup-title" style="border-left:3px solid ${color}; padding-left:10px">
        ${CHAKRA_NAMES[i]} Chakra <span class="mela-tt-range">${melaStart}–${melaStart + 5}</span>
      </div>`;
      const list = document.createElement('div');
      list.className = 'mela-popup-list';
      melaNumbers.forEach(no => {
        const m = melaMap.get(no);
        const btn = document.createElement('button');
        btn.className = 'mela-popup-item';
        const numSpan = document.createElement('span');
        numSpan.className = 'mela-popup-no';
        numSpan.textContent = no;
        const nameSpan = document.createElement('span');
        nameSpan.className = 'dev-text';
        nameSpan._devText = m ? m.devName : '—';
        nameSpan.textContent = m ? translit(m.devName) : '—';
        btn.appendChild(numSpan);
        btn.appendChild(nameSpan);
        if (m) btn.addEventListener('click', () => { popup.style.display = 'none'; showRagaPanel(no); });
        list.appendChild(btn);
      });
      popup.appendChild(list);

      // Position near cursor, stay on screen
      popup.style.display = '';
      const pw = popup.offsetWidth || 215, ph = popup.offsetHeight || 230;
      let l = e.clientX + 14, t = e.clientY - 20;
      if (l + pw > window.innerWidth - 8)  l = e.clientX - pw - 14;
      if (t + ph > window.innerHeight - 8) t = window.innerHeight - ph - 8;
      if (t < 8) t = 8;
      popup.style.left = l + 'px'; popup.style.top = t + 'px';
    });
    path.addEventListener('mouseleave', () => {
      path.removeAttribute('fill-opacity');
      scheduleHide();
    });
  }

  // Center hole
  const hole = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  hole.setAttribute('cx', CX); hole.setAttribute('cy', CY); hole.setAttribute('r', R_INNER - 2);
  hole.setAttribute('fill', 'var(--bg)');
  svg.appendChild(hole);

  const cNum = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  cNum.setAttribute('x', CX); cNum.setAttribute('y', CY - 10);
  cNum.setAttribute('text-anchor', 'middle'); cNum.setAttribute('dominant-baseline', 'middle');
  cNum.setAttribute('font-size', '28'); cNum.setAttribute('font-weight', '700');
  cNum.setAttribute('fill', 'var(--muted)'); cNum.textContent = '72';
  svg.appendChild(cNum);

  const cSub = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  cSub.setAttribute('x', CX); cSub.setAttribute('y', CY + 16);
  cSub.setAttribute('text-anchor', 'middle'); cSub.setAttribute('dominant-baseline', 'middle');
  cSub.setAttribute('font-size', '11'); cSub.setAttribute('fill', 'var(--muted)');
  cSub.textContent = 'melakartas';
  svg.appendChild(cSub);
}

function showChakraDetail(container, chakraIdx, melaNumbers, melaMap, color) {
  container.innerHTML = '';

  const hdr = document.createElement('div');
  hdr.className = 'mela-detail-header';
  hdr.style.cssText = `border-left: 4px solid ${color}; padding-left: 10px;`;
  hdr.textContent = `${CHAKRA_NAMES[chakraIdx]} Chakra — Melakartas ${melaNumbers[0]}–${melaNumbers[5]}`;
  container.appendChild(hdr);

  const tiles = document.createElement('div');
  tiles.className = 'mela-detail-tiles';

  melaNumbers.forEach(no => {
    const mela = melaMap.get(no);
    const tile = document.createElement('button');
    tile.className = 'mela-detail-tile';
    tile.style.borderTop = `3px solid ${color}`;

    const numEl = document.createElement('span');
    numEl.className = 'mela-detail-no';
    numEl.textContent = `Mela ${no}`;
    tile.appendChild(numEl);

    const nameEl = document.createElement('div');
    nameEl.className = 'mela-detail-name dev-text';
    nameEl._devText = mela ? mela.devName : '—';
    nameEl.textContent = mela ? translit(mela.devName) : '—';
    tile.appendChild(nameEl);

    if (mela) {
      const countEl = document.createElement('div');
      countEl.className = 'mela-detail-count';
      countEl.textContent = `${mela.ragas.length} janya rāgas`;
      tile.appendChild(countEl);

      tile.addEventListener('click', () => { showRagaPanel(no); });
    }

    tiles.appendChild(tile);
  });

  container.appendChild(tiles);
  container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── Rāga panel ────────────────────────────────────────────────────────────────
const CHAKRA_NAMES = [
  'Indu','Netra','Agni','Veda','Bāṇa','Ṛtu',
  'Ṛṣi','Vasu','Brahma','Disi','Rudra','Āditya'
];

// 12 chromatic positions with the svara tokens that map to each
const SVARA_POSITIONS = [
  { tokens: ['S'],       label: 'S'  },
  { tokens: ['R1'],      label: 'R₁' },
  { tokens: ['R2','G1'], label: 'R₂' },  // enharmonic: Chatushruti R = Shuddha G
  { tokens: ['R3','G2'], label: 'G₂' },  // enharmonic: Shatshruti R = Sadharana G
  { tokens: ['G3'],      label: 'G₃' },
  { tokens: ['M1'],      label: 'M₁' },
  { tokens: ['M2'],      label: 'M₂' },
  { tokens: ['P'],       label: 'P'  },
  { tokens: ['D1'],      label: 'D₁' },
  { tokens: ['D2','N1'], label: 'N₁' },  // enharmonic: Chatushruti D = Shuddha N
  { tokens: ['D3','N2'], label: 'N₂' },  // enharmonic: Shatshruti D = Kaisika N
  { tokens: ['N3'],      label: 'N₃' },
];

let _ragaData = null;
let _pendingMelaNo = null;

async function loadRagaData() {
  if (_ragaData) return _ragaData;
  const res = await fetch('data/ragas_janya.json');
  const raw = await res.json();
  const map = new Map();
  for (const [name, v] of Object.entries(raw)) {
    const no = v.parent_melakarta_no;
    if (!map.has(no)) {
      const cleanName = v.parent_melakarta_name.replace(/^\d+\s+/, '');
      map.set(no, {
        no,
        name: cleanName,
        devName: Sanscript.t(cleanName, 'iast', 'devanagari'),
        ragas: [],
      });
    }
    map.get(no).ragas.push({
      name,
      aro: v.aro,
      ava: v.ava,
      aroT: new Set(v.aro_ascii.split(/\s+/).filter(Boolean)),
      avaT: new Set(v.ava_ascii.split(/\s+/).filter(Boolean)),
    });
  }
  for (const m of map.values()) m.ragas.sort((a, b) => a.name.localeCompare(b.name));
  _ragaData = map;
  return _ragaData;
}

function buildSvaraChart(aroT, avaT) {
  const wrap = document.createElement('div');
  wrap.className = 'svara-chart';
  SVARA_POSITIONS.forEach(pos => {
    const inA = pos.tokens.some(t => aroT.has(t));
    const inV = pos.tokens.some(t => avaT.has(t));
    const box = document.createElement('div');
    box.className = 'svara-box ' + (inA && inV ? 'svara-both' : inA ? 'svara-aro' : inV ? 'svara-ava' : 'svara-absent');
    box.textContent = pos.label;
    wrap.appendChild(box);
  });
  return wrap;
}

function renderRagaDetail(raga, mela, container) {
  container.innerHTML = '';

  const nameEl = document.createElement('div');
  nameEl.className = 'raga-detail-name';
  nameEl.textContent = raga.name;
  container.appendChild(nameEl);

  const parentEl = document.createElement('div');
  parentEl.className = 'raga-detail-parent';
  parentEl.textContent = `Melakarta ${mela.no} — ${mela.name}`;
  container.appendChild(parentEl);

  const scales = document.createElement('div');
  scales.className = 'raga-scales';
  [['↑ Ārohana', 'scale-aro', raga.aro], ['↓ Avarohana', 'scale-ava', raga.ava]].forEach(([lbl, cls, text]) => {
    const row = document.createElement('div');
    row.className = 'raga-scale-row';
    const labelEl = document.createElement('span');
    labelEl.className = `scale-label ${cls}`;
    labelEl.textContent = lbl;
    const textEl = document.createElement('span');
    textEl.className = 'scale-text';
    textEl.textContent = text;
    row.appendChild(labelEl);
    row.appendChild(textEl);
    scales.appendChild(row);
  });
  container.appendChild(scales);

  const legend = document.createElement('div');
  legend.className = 'svara-legend';
  legend.innerHTML = '<span class="svara-leg svara-aro">↑</span> Ārohana &nbsp;<span class="svara-leg svara-ava">↓</span> Avarohana &nbsp;<span class="svara-leg svara-both">↕</span> Both';
  container.appendChild(legend);

  container.appendChild(buildSvaraChart(raga.aroT, raga.avaT));
}

async function showRagaPanel(melaNo) {
  if (melaNo) _pendingMelaNo = melaNo;
  const panel = document.getElementById('panel-raga');
  showPanel('raga');
  if (panel._built) {
    if (_pendingMelaNo) {
      panel.querySelector(`[data-mela="${_pendingMelaNo}"]`)?.click();
      _pendingMelaNo = null;
    }
    return;
  }
  panel._built = true;

  // Show panel structure immediately, load data async
  panel.innerHTML = '';

  const searchBar = document.createElement('div');
  searchBar.className = 'raga-search-bar';
  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.className = 'raga-search-input';
  searchInput.placeholder = 'Search rāga name…';
  searchInput.autocomplete = 'off';
  searchInput.spellcheck = false;
  searchBar.appendChild(searchInput);
  panel.appendChild(searchBar);

  const body = document.createElement('div');
  body.className = 'raga-body';
  panel.appendChild(body);

  const left = document.createElement('div');
  left.className = 'raga-left';
  body.appendChild(left);

  const right = document.createElement('div');
  right.className = 'raga-right';
  body.appendChild(right);

  const prompt = document.createElement('div');
  prompt.className = 'raga-prompt';
  prompt.textContent = 'Loading rāga data…';
  right.appendChild(prompt);

  const janyaWrap = document.createElement('div');
  janyaWrap.className = 'janya-wrap';
  janyaWrap.style.display = 'none';
  right.appendChild(janyaWrap);

  const detailWrap = document.createElement('div');
  detailWrap.className = 'raga-detail-wrap';
  detailWrap.style.display = 'none';
  right.appendChild(detailWrap);

  let melaMap;
  try {
    melaMap = await loadRagaData();
  } catch (e) {
    prompt.textContent = 'Failed to load rāga data.';
    return;
  }
  prompt.textContent = 'Select a melakarta to browse its janya rāgas';

  let activeMelaTile = null;

  function openMela(mela, tile) {
    if (activeMelaTile) activeMelaTile.classList.remove('active');
    activeMelaTile = tile;
    tile.classList.add('active');

    prompt.style.display = 'none';
    janyaWrap.style.display = '';
    detailWrap.style.display = 'none';
    janyaWrap.innerHTML = '';

    const hdr = document.createElement('div');
    hdr.className = 'janya-header';
    hdr.textContent = `${mela.name} — ${mela.ragas.length} janya rāga${mela.ragas.length === 1 ? '' : 's'}`;
    janyaWrap.appendChild(hdr);

    const pills = document.createElement('div');
    pills.className = 'janya-pills';
    mela.ragas.forEach(raga => {
      const btn = document.createElement('button');
      btn.className = 'janya-pill';
      btn.textContent = raga.name;
      btn.addEventListener('click', () => {
        pills.querySelectorAll('.janya-pill').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        detailWrap.style.display = '';
        renderRagaDetail(raga, mela, detailWrap);
        detailWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      pills.appendChild(btn);
    });
    janyaWrap.appendChild(pills);
  }

  // Build melakarta grid (12 chakras × 6)
  for (let chakra = 0; chakra < 12; chakra++) {
    const chakraDiv = document.createElement('div');
    chakraDiv.className = 'mela-chakra';

    const chakraLabel = document.createElement('span');
    chakraLabel.className = 'chakra-label';
    chakraLabel.textContent = CHAKRA_NAMES[chakra];
    chakraDiv.appendChild(chakraLabel);

    const tilesRow = document.createElement('div');
    tilesRow.className = 'chakra-tiles';

    for (let i = 1; i <= 6; i++) {
      const no = chakra * 6 + i;
      const mela = melaMap.get(no);
      const tile = document.createElement('button');
      tile.className = 'mela-tile';
      tile.dataset.mela = no;
      if (mela) tile.title = `${mela.name} (${mela.ragas.length} janyas)`;

      const numEl = document.createElement('span');
      numEl.className = 'mela-num';
      numEl.textContent = no;
      tile.appendChild(numEl);

      const nameEl = document.createElement('span');
      nameEl.className = 'mela-name';
      nameEl.textContent = mela ? mela.name : '';
      tile.appendChild(nameEl);

      if (mela) {
        tile.addEventListener('click', () => openMela(mela, tile));
      } else {
        tile.disabled = true;
        tile.classList.add('mela-tile-empty');
      }
      tilesRow.appendChild(tile);
    }

    chakraDiv.appendChild(tilesRow);
    left.appendChild(chakraDiv);
  }

  // Search
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      left.style.display = '';
      if (!activeMelaTile) {
        prompt.style.display = '';
        janyaWrap.style.display = 'none';
      }
      return;
    }

    left.style.display = 'none';
    prompt.style.display = 'none';
    detailWrap.style.display = 'none';
    janyaWrap.style.display = '';
    janyaWrap.innerHTML = '';

    const results = [];
    melaMap.forEach(mela => mela.ragas.forEach(r => {
      if (r.name.toLowerCase().includes(q)) results.push({ raga: r, mela });
    }));

    const hdr = document.createElement('div');
    hdr.className = 'janya-header';
    hdr.textContent = results.length ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'No rāgas found';
    janyaWrap.appendChild(hdr);

    if (results.length) {
      const pills = document.createElement('div');
      pills.className = 'janya-pills';
      results.forEach(({ raga, mela }) => {
        const btn = document.createElement('button');
        btn.className = 'janya-pill';
        btn.innerHTML = `${raga.name} <span class="janya-mela-tag">${mela.no}</span>`;
        btn.addEventListener('click', () => {
          pills.querySelectorAll('.janya-pill').forEach(p => p.classList.remove('active'));
          btn.classList.add('active');
          detailWrap.style.display = '';
          renderRagaDetail(raga, mela, detailWrap);
          detailWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
        pills.appendChild(btn);
      });
      janyaWrap.appendChild(pills);
    }
  });

  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Escape') { searchInput.value = ''; searchInput.dispatchEvent(new Event('input')); }
  });

  // Pre-select if navigated from wheel
  if (_pendingMelaNo) {
    left.querySelector(`[data-mela="${_pendingMelaNo}"]`)?.click();
    _pendingMelaNo = null;
  }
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
  { id: 'about',   label: 'About',   content: `<div class="about-title">Swaraalaya</div><p class="about-intro">स्वरालय — Abode of Svaras. A digital reference for Carnatic music.</p><p>This site is currently under development. Content for rāgas, tāḷas, compositions, and svara references is being prepared.</p>` },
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
