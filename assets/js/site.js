'use strict';

const root = document.documentElement;
const themeButton = document.getElementById('theme');
const preferred = window.matchMedia('(prefers-color-scheme: dark)');
function themeName() {
  return root.dataset.theme || (preferred.matches ? 'dark' : 'light');
}
function labelTheme() {
  const label = 'Use ' + (themeName() === 'light' ? 'dark' : 'light') + ' mode';
  themeButton.title = label;
  themeButton.setAttribute('aria-label', label);
}
labelTheme();
preferred.addEventListener('change', labelTheme);
themeButton.addEventListener('click', () => {
  root.dataset.theme = themeName() === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('appearance', root.dataset.theme); } catch {}
  labelTheme();
});

const finder = document.getElementById('finder');
const query = document.getElementById('query');
const items = Array.from(document.querySelectorAll('#matches li'));
const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-–:]/g,' ');
const searchKeys = items.map(item => normalize(item.innerText + ' ' + item.textContent + ' ' + (item.dataset.terms || '')));
function filterSearch() {
  const terms = normalize(query.value).trim().split(/\s+/);
  let count = 0;
  items.forEach((item,i) => {
    item.hidden = !terms.every(t => searchKeys[i].includes(t));
    if (!item.hidden) count++;
  });
  document.getElementById('count').textContent = count ? count + (count === 1 ? ' result' : ' results') : 'No matches. Try another title, author, or course.';
}
function search() {
  finder.showModal();
  query.value = '';
  filterSearch();
  query.focus();
}
document.getElementById('search').addEventListener('click', search);
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    finder.open ? finder.close() : search();
  }
});
query.addEventListener('input', filterSearch);
query.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    finder.querySelector('li:not([hidden]) a')?.click();
  }
});
finder.addEventListener('click', e => {
  if (e.target.closest('a')) {
    finder.close();
    showAll();
  } else if (e.target === finder) {
    const r = finder.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) finder.close();
  }
});

const filters = document.querySelectorAll('[data-topic]');
function selectTopic(selected) {
  filters.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
  const topic = selected.dataset.topic;
  let count = 0;
  document.querySelectorAll('.paper').forEach(paper => {
    paper.hidden = Boolean(topic) && !paper.dataset.topics.split('|').includes(topic);
    if (!paper.hidden) count++;
  });
  document.querySelectorAll('.group').forEach(group => {
    group.hidden = !group.querySelector('.paper:not([hidden])');
  });
  document.getElementById('filter-result').textContent = 'Showing ' + count + ' papers';
}
function showAll() {
  if (filters.length) selectTopic(filters[0]);
}
filters.forEach(button => button.addEventListener('click', () => selectTopic(button)));
window.addEventListener('hashchange', () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.hidden) { showAll(); target.scrollIntoView(); }
});
document.querySelectorAll('.paper-links details').forEach(panel => {
  panel.addEventListener('toggle', () => {
    if (panel.open) panel.parentElement.querySelectorAll('details').forEach(other => {
      if (other !== panel) other.open = false;
    });
  });
});
document.querySelectorAll('.copy').forEach(button => {
  button.addEventListener('click', async () => {
    const text = button.previousElementSibling;
    try {
      await navigator.clipboard.writeText(text.textContent);
      button.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(text);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Selected for copying';
    }
    setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 2000);
  });
});
