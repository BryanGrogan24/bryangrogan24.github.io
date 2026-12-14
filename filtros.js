const controls = document.querySelector('#controles');
const search = document.querySelector('#buscar');
const filters = [...controls.querySelectorAll('[data-filter]')];
const carousel = document.querySelector('#carrusel');
const cards = [...carousel.querySelectorAll('.card')];
const count = document.querySelector('#resultados');
const empty = document.querySelector('#vacio');
const navigation = document.querySelector('#carrusel-controles');
const position = document.querySelector('#posicion');
const previous = document.querySelector('#anterior');
const next = document.querySelector('#siguiente');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const normalize = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const catalogue = cards.map(card => [card, normalize(card.textContent)]);
let visible = cards;
let active = 0;
let drag;
let suppressClick = false;
let offset = 0;
let frame;
let wheelTimer;

function wrap(value) {
  return ((value % visible.length) + visible.length) % visible.length;
}

function render() {
  const size = visible.length;
  if (!size) return;
  active = wrap(Math.round(offset));
  const label = `${active + 1} / ${size}`;
  if (position.textContent !== label) position.textContent = label;

  visible.forEach((card, index) => {
    // Use the shortest distance around the ring, including across the last card.
    const delta = wrap(index - offset + size / 2) - size / 2;
    const depth = Math.abs(delta);
    const current = index === active;
    card.classList.toggle('is-current', current);
    card.setAttribute('aria-hidden', String(!current));
    for (const link of card.querySelectorAll('a')) link.tabIndex = current ? 0 : -1;
    card.style.visibility = depth >= 2.9 ? 'hidden' : 'visible';
    if (depth >= 2.9) return;

    const side = Math.sign(delta);
    const turn = Math.min(depth, 1);
    const x = side * (turn * 67 + Math.max(0, depth - 1) * 38);
    const tilt = reducedMotion.matches ? 0 : -side * turn * 24;
    card.style.transform = `translateX(${x}%) perspective(1100px) rotateY(${tilt}deg) scale(${1 - depth * .13})`;
    card.style.zIndex = String(300 - Math.round(depth * 100));
    card.style.filter = `brightness(${1 - depth * .22})`;
    card.style.opacity = Math.min(1, 2.9 - depth);
  });
}

function select(index, animate = true) {
  if (!visible.length) return;
  clearTimeout(wheelTimer);
  cancelAnimationFrame(frame);
  const start = offset;
  const duration = animate && !reducedMotion.matches ? 430 : 0;
  const began = performance.now();
  function advance(now) {
    const progress = duration ? Math.min(1, Math.max(0, (now - began) / duration)) : 1;
    offset = start + (index - start) * (1 - (1 - progress) ** 3);
    if (progress === 1) offset = wrap(index);
    render();
    if (progress < 1) frame = requestAnimationFrame(advance);
  }
  advance(began);
}

function filterProjects() {
  const category = filters.find(button => button.getAttribute('aria-pressed') === 'true').dataset.filter;
  const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  visible = catalogue.filter(([card, text]) => {
    const matches = (category === 'Todos' || card.dataset.category === category) &&
      terms.every(term => text.includes(term));
    card.hidden = !matches;
    return matches;
  }).map(([card]) => card);
  count.textContent = `${visible.length} ${visible.length === 1 ? 'proyecto' : 'proyectos'}`;
  empty.hidden = Boolean(visible.length);
  carousel.hidden = !visible.length;
  navigation.hidden = !visible.length;
  previous.disabled = next.disabled = visible.length < 2;
  select(0, false);

}

for (const button of filters) {
  button.addEventListener('click', () => {
    for (const option of filters) option.setAttribute('aria-pressed', String(option === button));
    filterProjects();
  });
}

function move(step) {
  select(Math.round(offset) + step);
}

previous.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
search.addEventListener('input', filterProjects);
carousel.addEventListener('keydown', event => {
  if (event.target !== carousel) return;
  const actions = { ArrowLeft: () => move(-1), ArrowRight: () => move(1),
    Home: () => select(0), End: () => select(visible.length - 1) };
  if (!Object.hasOwn(actions, event.key)) return;
  event.preventDefault();
  actions[event.key]();
});

carousel.addEventListener('pointerdown', event => {
  suppressClick = false;
  if (!event.isPrimary || event.button !== 0 || visible.length < 2) return;
  drag = { id: event.pointerId, origin: event.clientX, start: offset,
    step: visible[active].offsetWidth * .63 };
  event.target.setPointerCapture(event.pointerId);
});

carousel.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const delta = event.clientX - drag.origin;
  if (!suppressClick && Math.abs(delta) < 6) return;
  if (!suppressClick) {
    cancelAnimationFrame(frame);
    clearTimeout(wheelTimer);
    carousel.setPointerCapture(event.pointerId);
    carousel.classList.add('is-dragging');
    suppressClick = true;
  }
  offset = drag.start - delta / drag.step;
  render();
});

function finishDrag(event) {
  if (!drag || drag.id !== event.pointerId) return;
  const distance = offset - drag.start;
  drag = undefined;
  carousel.classList.remove('is-dragging');
  if (suppressClick) {
    const nudge = Math.abs(distance) > .18 ? Math.sign(distance) * .32 : 0;
    select(Math.round(offset + nudge));
  }
}

window.addEventListener('pointerup', finishDrag);
window.addEventListener('pointercancel', finishDrag);
carousel.addEventListener('dragstart', event => event.preventDefault());
carousel.addEventListener('click', event => {
  const index = visible.indexOf(event.target.closest('.card'));
  if (suppressClick && event.detail) {
    event.preventDefault();
  } else if (index >= 0 && index !== active) {
    event.preventDefault();
    const size = visible.length;
    select(offset + wrap(index - offset + size / 2) - size / 2);
  }
  suppressClick = false;
}, true);

carousel.addEventListener('wheel', event => {
  if (visible.length < 2 || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
  event.preventDefault();
  cancelAnimationFrame(frame);
  offset += event.deltaX / (visible[active].offsetWidth * .7);
  render();
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => select(Math.round(offset)), 100);
}, { passive: false });

for (const link of document.querySelectorAll('a[href="#home-staging"]')) {
  link.addEventListener('click', () => {
    const featured = document.querySelector('#home-staging');
    if (featured.hidden) {
      search.value = '';
      filters.find(button => button.dataset.filter === 'Todos').click();
    }
    select(visible.indexOf(featured));
  });
}

carousel.classList.add('flow');
controls.hidden = false;
filterProjects();
