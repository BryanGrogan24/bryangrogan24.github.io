const controls = document.querySelector('#controles');
const search = document.querySelector('#buscar');
const buttons = [...controls.querySelectorAll('button[data-filter]')];
const cards = [...document.querySelectorAll('.card')];
const count = document.querySelector('#resultados');
const empty = document.querySelector('#vacio');

function normalize(text) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

const catalogue = cards.map((card) => ({ card, text: normalize(card.textContent) }));
let category = 'Todos';

function filterProjects() {
  const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  let visible = 0;

  for (const { card, text } of catalogue) {
    const matchesCategory = category === 'Todos' || card.dataset.category === category;
    card.hidden = !matchesCategory || !terms.every((term) => text.includes(term));
    visible += Number(!card.hidden);
  }

  count.textContent = `${visible} ${visible === 1 ? 'proyecto' : 'proyectos'}`;
  empty.hidden = visible !== 0;
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    category = button.dataset.filter;
    for (const option of buttons) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    filterProjects();
  });
}

search.addEventListener('input', filterProjects);
controls.hidden = false;
filterProjects();
