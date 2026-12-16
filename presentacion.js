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
const terminal = document.querySelector('.terminal');
const log = terminal.querySelector('.term-log');
const field = terminal.querySelector('input');
const commands = {
  whoami: ['Bryan Joseph Grogan Fuentes\nUEES · Ingeniería en Computación', 'sobre-mi'],
  stack: ['Java · Python · C++ · TypeScript\nPostgreSQL · Supabase · AWS'],
  skills: ['Lenguajes, frameworks y herramientas', 'habilidades'],
  projects: [Array.from(document.querySelectorAll('#destacados h3'), h => h.textContent).join('\n'), 'proyectos', 'Ver todos los proyectos'],
  contact: ['bryan.grogan06@gmail.com', 'contacto'],
  cv: ['Currículum de Bryan Grogan', 'cv', 'Ver CV ↗'],
  help: ['whoami · perfil\nstack · tecnologías principales\nskills · habilidades\nprojects · proyectos\ncontact · contacto\ncv · currículum\nclear · limpiar terminal']
};

function runCommand(value) {
  const name = value.trim().toLowerCase();
  if (!name) return;
  if (name === 'clear') {
    log.replaceChildren();
    return;
  }
  const [answer, target, label] = Object.hasOwn(commands, name)
    ? commands[name] : ['Comando desconocido. Prueba help.'];
  const entry = document.createElement('div');
  const prompt = document.createElement('strong');
  prompt.textContent = name;
  entry.append(prompt, answer);
  if (target) {
    const link = document.createElement('a');
    link.textContent = label || 'Ver sección ↓';
    if (target === 'cv') {
      link.href = cv.href;
      link.target = '_blank';
      link.rel = 'noopener';
    } else link.href = '#' + target;
    entry.append(link);
  }
  log.append(entry);
  if (log.childElementCount > 30) log.firstElementChild.remove();
  log.scrollTop = log.scrollHeight;
}

terminal.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  runCommand(field.value);
  field.value = '';
  field.focus();
});
terminal.querySelectorAll('.term-shortcuts button').forEach(button => {
  button.addEventListener('click', () => runCommand(button.textContent));
});
terminal.hidden = false;
runCommand('whoami');
runCommand('stack');
