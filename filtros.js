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
let frame;

function select(index, animate = true) {
  const card = visible[index];
  if (!card) return;
  carousel.scrollTo({
    left: card.offsetLeft - (carousel.clientWidth - card.offsetWidth) / 2,
    behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant',
  });
}

function updatePosition() {
  frame = undefined;
  if (!visible.length) return;
  // Layout offsets stay stable while the visual cards move and scale.
  const center = carousel.scrollLeft + carousel.clientWidth / 2;
  let distance = Infinity;
  visible.forEach((card, index) => {
    const gap = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
    if (gap < distance) {
      active = index;
      distance = gap;
    }
  });
  const label = `${active + 1} / ${visible.length}`;
  if (position.textContent !== label) position.textContent = label;
  for (const card of cards) card.classList.toggle('is-current', card === visible[active]);
  for (const card of visible) {
    const width = card.offsetWidth;
    const delta = card.offsetLeft + width / 2 - center;
    const depth = Math.min(Math.abs(delta) / width, 3);
    const shift = -Math.sign(delta) * depth * width * .44;
    card.style.setProperty('--flow-x', `${shift}px`);
    card.style.setProperty('--flow-scale', String(1.035 - depth * .13));
    card.style.setProperty('--flow-light', String(1 - depth * .14));
    card.style.zIndex = String(400 - Math.round(depth * 100));
  }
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
  updatePosition();
}

for (const button of filters) {
  button.addEventListener('click', () => {
    for (const option of filters) option.setAttribute('aria-pressed', String(option === button));
    filterProjects();
  });
}

function move(step) {
  select((active + step + visible.length) % visible.length);
}

previous.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
search.addEventListener('input', filterProjects);
carousel.addEventListener('scroll', () => {
  if (frame === undefined) frame = requestAnimationFrame(updatePosition);
}, { passive: true });
new ResizeObserver(updatePosition).observe(carousel);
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
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  drag = { id: event.pointerId, origin: event.clientX, left: carousel.scrollLeft };
});

carousel.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const delta = event.clientX - drag.origin;
  if (!suppressClick && Math.abs(delta) < 7) return;
  if (!suppressClick) {
    suppressClick = true;
    carousel.setPointerCapture(event.pointerId);
    carousel.classList.add('is-dragging');
  }
  event.preventDefault();
  carousel.scrollLeft = drag.left - delta;
});

function finishDrag() {
  if (!drag) return;
  drag = undefined;
  carousel.classList.remove('is-dragging');
  if (suppressClick) {
    updatePosition();
    select(active);
  }
}

window.addEventListener('pointerup', finishDrag);
carousel.addEventListener('pointercancel', finishDrag);
carousel.addEventListener('dragstart', event => event.preventDefault());
carousel.addEventListener('click', event => {
  if (suppressClick && event.detail) {
    event.preventDefault();
    event.stopPropagation();
  }
  suppressClick = false;
}, true);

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

controls.hidden = false;
filterProjects();
