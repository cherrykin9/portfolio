/* Theme, menu and the four case study demos. No dependencies. */

/* Theme */
const root = document.documentElement;
const themeButton = document.querySelector('[data-theme-toggle]');
const labelTheme = () => { themeButton.textContent = root.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode'; };
labelTheme();
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private browsing: keep it for this page only */ }
  labelTheme();
});

/* Menu on small screens */
const menuButton = document.querySelector('[data-menu-toggle]');
const nav = document.getElementById('site-nav');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', open);
};
menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', (e) => { if (!e.target.closest('.site-header')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuButton.focus(); }
});

/* Glide to a section after a click or tap, but jump straight there for keyboard users */
document.addEventListener('pointerdown', () => { root.dataset.pointer = ''; });
document.addEventListener('keydown', () => { delete root.dataset.pointer; });

/* Demos. Each page has a function that turns its state into text and classes.
   In the HTML, data-text, data-class and data-pressed name the value to show,
   and data-set holds the state a button changes. */
const show = (on) => (on ? '' : 'hide');
const choices = (name, count, picked) => Object.fromEntries(
  Array.from({ length: count }, (_, i) => [
    [`${name}c${i}`, i === picked ? 'chip on' : 'chip'],
    [`${name}a${i}`, i === picked],
  ]).flat(),
);

const ANSWERS = [
  ['DS Bot', 'Beep boop. 10 to 20 rows on desktop, 5 to 10 on mobile and tablet. Past that, add pagination.', 'Source: Table, design system guideline'],
  ['SM', 'Sometimes Maybe. If it takes people somewhere, it’s a link. If it does something, like submit or save, it’s a button.', 'Source: Button vs link, design guideline'],
  ['Winston', 'No. Headers, buttons and links all use sentence case. Only proper nouns get capitals.', 'Source: Style and formatting, copy guideline'],
  ['Winston', 'Winston doesn’t have this one. Try the copy lead.', 'Not found, so nothing was made up'],
  ['SM', 'SM can’t help with that. Participant details are never stored here.', 'Refused on purpose'],
];

const demos = {
  'design-harness': ({ quick = false }) => ({
    quickBtn: quick ? 'seg on' : 'seg',
    fullBtn: quick ? 'seg' : 'seg on',
    isQuick: quick,
    isFull: !quick,
    fullClass: quick ? 'step off' : 'step',
    fullNote: quick ? 'Skipped' : 'Full path only',
    pathText: quick
      ? 'A quick look at an idea. It stops after step 2 and never gets wired into the app.'
      : 'Wired into the app, with a sign-off before the build and a check after it.',
  }),

  postbox: ({ step = 0, answer }) => {
    const done = step === 2;
    const sure = 8 + (done && answer === 'sure');
    const unsure = 3 + (done && answer === 'unsure');
    const share = (n) => `bar w${Math.round((n / (sure + unsure)) * 100)}`;
    return {
      s0: show(step === 0), notS0: show(step > 0), s1: show(step === 1), s2: show(done),
      timer: ['Clock running', 'Clock paused', 'Task finished'][step],
      total: `${sure + unsure} answers`,
      sureN: sure, unN: unsure, sureBar: share(sure), unBar: share(unsure),
      cardCls: done ? 'pc in' : 'pc',
      note: done
        ? `“${answer === 'sure' ? 'Sure' : 'Not so sure'}.” Your postcard just arrived.`
        : ['Waiting for your postcard.', 'The question is out. The clock waits for the answer.'][step],
    };
  },

  'ux-kb': ({ question = 0 }) => {
    const [who, ans, src] = ANSWERS[question];
    return {
      who, ans, src,
      sBot: show(who === 'DS Bot'), sSm: show(who === 'SM'), sWin: show(who === 'Winston'),
      ...choices('', ANSWERS.length, question),
    };
  },

  'design-system': ({ accent = 0, corner = 0 }) => ({
    skin: `skin c${accent} r${corner}`,
    said: accent || corner
      ? `${['Coral', 'Teal', 'Yellow', 'Lilac'][accent]} and ${['round', 'square'][corner]}. Three screens changed, and no team lifted a finger.`
      : 'Two tokens, three screens, nobody had to be asked.',
    ...choices('k', 4, accent),
    ...choices('r', 2, corner),
  }),
};

const demo = demos[document.body.dataset.page];
if (demo) {
  const state = {};
  let last = demo(state);
  const words = (value) => value.split(' ').filter(Boolean);
  const render = () => {
    const next = demo(state);
    document.querySelectorAll('[data-text]').forEach((el) => { el.textContent = next[el.dataset.text]; });
    document.querySelectorAll('[data-pressed]').forEach((el) => { el.setAttribute('aria-pressed', next[el.dataset.pressed]); });
    document.querySelectorAll('[data-class]').forEach((el) => {
      const key = el.dataset.class;
      el.classList.remove(...words(last[key]));
      el.classList.add(...words(next[key]));
    });
    last = next;
  };
  document.querySelectorAll('[data-set]').forEach((button) => {
    button.addEventListener('click', () => {
      Object.assign(state, JSON.parse(button.dataset.set));
      render();
      // A step can hide the button that was just pressed. Move focus on, so keyboard users keep their place.
      if (!button.offsetParent) [...document.querySelectorAll('[data-set]')].find((b) => b.offsetParent)?.focus();
    });
  });
}
