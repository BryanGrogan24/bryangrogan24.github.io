const line = document.querySelector('.type-line');
const phrase = line.querySelector('.phrase');
const pause = line.querySelector('.pause');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const phrases = [
  phrase.textContent,
  'Diseño de bases de datos',
  'Desarrollo web',
  'Programación en Java',
  'Desarrollo en Android',
  'Videojuegos en Unity'
];

let index = 0;
let deleting = true;
let timer;

function typeNext() {
  const target = phrases[index];
  const length = phrase.textContent.length + (deleting ? -1 : 1);
  phrase.textContent = target.slice(0, length);
  let delay = deleting ? 42 : 85;

  if (length === 0) {
    index = (index + 1) % phrases.length;
    deleting = false;
    delay = 260;
  } else if (length === target.length) {
    deleting = true;
    delay = 2200;
  }
  timer = setTimeout(typeNext, delay);
}

function setPlaying(playing) {
  clearTimeout(timer);
  line.classList.toggle('is-playing', playing);
  pause.setAttribute('aria-label', playing ? 'Pausar animación' : 'Reanudar animación');
  pause.textContent = playing ? 'Ⅱ' : '▶';
  phrase.textContent = phrases[index];
  deleting = true;
  if (playing) timer = setTimeout(typeNext, 2200);
}

function applyMotionPreference() {
  pause.hidden = reducedMotion.matches;
  setPlaying(!reducedMotion.matches);
}

pause.addEventListener('click', () => setPlaying(!line.classList.contains('is-playing')));
reducedMotion.addEventListener('change', applyMotionPreference);
applyMotionPreference();

const header = document.querySelector('.site-header');
const toggle = header.querySelector('.menu-toggle');
const navigation = header.querySelector('#main-nav');
const mobile = matchMedia('(max-width: 49rem)');
const cv = navigation.querySelector('.nav-cv');
const cvHome = cv.parentElement;

function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false');
}

function syncNavigation() {
  closeMenu();
  toggle.hidden = !mobile.matches;
  if (mobile.matches) toggle.before(cv);
  else cvHome.append(cv);
}

toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) closeMenu();
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    toggle.focus();
  }
});
mobile.addEventListener('change', syncNavigation);
syncNavigation();