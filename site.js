// Paper, surface, primary, accent, text, link, landscape.
const palettes = {
  Clay:    ['#F7F1E8','#FFFCF7','#C2410C','#2F6E5E','#1E1A16','#B53D0C','#214C41'],
  Tide:    ['#EEF5F7','#FFFFFF','#1F5BD8','#2EC4B6','#0D1B2A','#1F5BD8','#144968'],
  Fern:    ['#EDF6EF','#FBFEFB','#0B7A52','#93E9C0','#0D1F16','#096B48','#164C3D'],
  Saffron: ['#FFF8E5','#FFFDF7','#ECA400','#2B3990','#221B0E','#2B3990','#273665'],
  Bloom:   ['#FFF1F6','#FFFFFF','#D92A75','#FF9B42','#2B0F1E','#B5195C','#6E344D'],
  Ember:   ['#140E0B','#221813','#FF6A1A','#FFC46B','#FBF1E8','#FF843E','#FFBD89'],
  Moss:    ['#0F1511','#1A231C','#A3E35F','#F2D366','#EEF4EA','#A3E35F','#BBDAAF'],
  Cherry:  ['#170B0F','#27141B','#FF3355','#FFB3BF','#FFF0F3','#FF637D','#FDB1BD'],
  Abyss:   ['#06111B','#0E1D2B','#22C7EE','#FF8A78','#E7F7FB','#22C7EE','#A1D8E6'],
  Dusk:    ['#16112A','#231B3F','#9277FF','#FF7EB8','#F4EFFF','#B4A1FF','#C7B3FF']
};

const picker = document.querySelector('.palette select');
for (const name of Object.keys(palettes)) picker.add(new Option(name, name));
function setPalette(name) {
  if (!Object.hasOwn(palettes, name)) name = 'Clay';
  const colors = palettes[name];
  const style = document.documentElement.style;
  ['paper','surface','primary','accent','ink','link','pine'].forEach((key, i) => {
    style.setProperty('--' + key, colors[i]);
  });
  style.colorScheme = colors[0].startsWith('#F') || colors[0].startsWith('#E') ? 'light' : 'dark';
  picker.value = name;
  document.querySelector('#theme-name').textContent = name;
}
let saved;
try { saved = localStorage.getItem('palette'); } catch {}
setPalette(saved);
picker.parentElement.hidden = false;
picker.addEventListener('change', () => {
  setPalette(picker.value);
  try { localStorage.setItem('palette', picker.value); } catch {}
});

const nav = [...document.querySelectorAll('nav a')];
const sections = nav.map(link => document.querySelector(link.hash));
function updateNav() {
  const last = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = last ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= Math.max(innerHeight * .32, 110));
  nav.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNav, { passive: true });
new ResizeObserver(updateNav).observe(document.body);
updateNav();

// A tap on the lake sends the sailboat toward the ripple.
const scene = document.querySelector('.landscape svg');
const boat = scene.querySelector('.boat');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
function lakePoint(event) {
  const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(scene.getScreenCTM().inverse());
  if (x > 225 && x < 658 && y > 483 && y < 609 && motion.matches) return { x, y };
}
scene.addEventListener('pointermove', event => {
  scene.style.cursor = lakePoint(event) ? 'pointer' : '';
});
scene.addEventListener('click', event => {
  const point = lakePoint(event);
  if (!point) return;
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
  ring.setAttribute('cx', point.x);
  ring.setAttribute('cy', point.y);
  ring.setAttribute('rx', 42);
  ring.setAttribute('ry', 6);
  ring.setAttribute('fill', 'none');
  ring.setAttribute('stroke', 'currentColor');
  ring.style.transformOrigin = point.x + 'px ' + point.y + 'px';
  scene.querySelector('.ripples').append(ring);
  ring.animate([{ transform: 'scale(.1)', opacity: .9 }, { transform: 'scale(1.7)', opacity: 0 }],
    { duration: 1300, easing: 'ease-out' }).onfinish = () => ring.remove();
  boat.style.transform = `translate(${point.x - 478}px, ${Math.max(-42, point.y - 542)}px)`;
});
