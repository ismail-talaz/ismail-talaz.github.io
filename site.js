const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const toggle = document.querySelector('.theme-toggle');
let dark = document.documentElement.dataset.theme === 'dark';

function renderTheme() {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  toggle.setAttribute('aria-pressed', String(dark));
  toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
}

renderTheme();
toggle.hidden = false;
toggle.addEventListener('click', () => {
  dark = !dark;
  try { localStorage.setItem('palette', dark ? 'Ember' : 'Clay'); } catch {}
  if (motion.matches && document.startViewTransition) {
    const transition = document.startViewTransition(renderTheme);
    // Rapid clicks can supersede a pending transition.
    transition.ready.catch(error => {
      if (error.name !== 'AbortError') console.warn(error);
    });
  } else {
    renderTheme();
  }
});

const menu = document.querySelector('nav');
const nav = [...menu.querySelectorAll('a')];
const sections = nav.map(link => document.querySelector(link.hash));
let current;
let scrollingTo;
let scrollTimer;

function positionLine() {
  menu.style.setProperty('--line', `translateX(${current.offsetLeft}px) scaleX(${current.offsetWidth / 100})`);
}
function highlight(link) {
  if (!link || link === current) return;
  current?.removeAttribute('aria-current');
  current = link;
  current.setAttribute('aria-current', 'location');
  positionLine();
}

// Keep the chosen destination highlighted while passing intermediate sections.
function finishScroll() {
  clearTimeout(scrollTimer);
  scrollingTo = null;
  updateNav();
}
menu.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || !motion.matches || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  scrollingTo = link;
  updateNav();
});
function updateNav() {
  if (scrollingTo) {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(finishScroll, 150);
    highlight(scrollingTo);
    return;
  }
  const last = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  // Two short sections can share the last scroll position.
  const target = sections.findIndex(section => '#' + section.id === location.hash);
  const atTarget = last && target >= 0 &&
    sections[target].getBoundingClientRect().top >= document.querySelector('header').offsetHeight - 1;
  const active = last ? (atTarget ? target : sections.length - 1) :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= Math.max(innerHeight * .32, 110));
  highlight(nav[Math.max(0, active)]);
}
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('hashchange', updateNav);
new ResizeObserver(updateNav).observe(document.body);
updateNav();
new ResizeObserver(positionLine).observe(menu);

for (const entry of document.querySelectorAll('.bibtex pre')) {
  const copy = document.createElement('button');
  copy.className = 'copy';
  copy.type = 'button';
  copy.textContent = 'Copy BibTeX';
  copy.setAttribute('aria-live', 'polite');
  entry.after(copy);
  let reset;
  copy.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(entry.textContent);
      copy.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(entry);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = 'Text selected. Copy it manually.';
    }
    reset = setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 3000);
  });
}

const viewer = document.querySelector('#figure-viewer');
if (viewer.showModal) {
  const image = viewer.querySelector('img');
  for (const link of document.querySelectorAll('.teaser a')) {
    const thumbnail = link.querySelector('img');
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-label', 'Enlarge figure: ' + thumbnail.alt);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.alt = thumbnail.alt;
      image.onerror = () => {
        image.onerror = null;
        image.src = thumbnail.src;
      };
      image.src = link.href;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}
