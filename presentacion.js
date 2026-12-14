const line = document.querySelector('.type-line');
const phrase = line.querySelector('.phrase');
const pause = line.querySelector('.pause');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const phrases = [
  phrase.textContent,
  'Diseño bases de datos.',
  'Creo aplicaciones web.',
  'Programo en Java.',
  'Desarrollo apps Android.',
  'Creo juegos en Unity.'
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
