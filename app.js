let currentCat = 'all';
let searchQuery = '';

const done = new Set(JSON.parse(localStorage.getItem('vibe_done') || '[]'));

function saveDone() {
  localStorage.setItem('vibe_done', JSON.stringify([...done]));
}

function updateProgress() {
  const pct = (done.size / 100 * 100).toFixed(0);
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('progressCount').textContent = `${done.size} / 100`;
}

function renderFilters() {
  const wrap = document.getElementById('filters');
  wrap.innerHTML = CATEGORIES.map(c => `
    <button class="filter-btn ${c.key === currentCat ? 'active' : ''}"
            onclick="setFilter('${c.key}')">
      ${c.emoji ? c.emoji + ' ' : ''}${c.label}
    </button>
  `).join('');
}

function setFilter(cat) {
  currentCat = cat;
  renderFilters();
  renderCards();
}

function cardHTML(s) {
  const col = CAT_COLORS[s.cat];
  const isDone = done.has(s.id);
  return `
    <div class="card ${isDone ? 'done' : ''}" onclick="openSolution(${s.id})">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <span class="card-num">#${s.id}</span>
        <span class="card-badge" style="background:${col.bg};color:${col.text};border-color:${col.border}">
          ${s.catEmoji} ${s.catName}
        </span>
      </div>
      <div class="card-title">${s.title}</div>
      <div class="card-target">${s.target}</div>
      <div class="card-problem" title="Проблема">🔴 ${s.problem}</div>
      <div class="card-result"><strong>✅ РЕЗУЛЬТАТ</strong><br>${s.result}</div>
      <div class="card-footer">
        <span class="card-tag">Методология готова</span>
        <span class="card-time">⏱ ${s.time}</span>
      </div>
    </div>
  `;
}

function renderCards() {
  const q = searchQuery.toLowerCase();
  const list = SOLUTIONS.filter(s => {
    if (currentCat !== 'all' && s.cat !== currentCat) return false;
    if (!q) return true;
    return (s.title + s.target + s.problem + s.result).toLowerCase().includes(q);
  });
  const grid = document.getElementById('cardsGrid');
  if (list.length === 0) {
    grid.innerHTML = '<div class="no-results">Ничего не найдено. Попробуйте другой запрос.</div>';
    return;
  }
  grid.innerHTML = list.map(cardHTML).join('');
}

function openSolution(id) {
  done.add(id);
  saveDone();
  updateProgress();
  window.location.href = `solution.html?id=${id}`;
}

document.getElementById('searchInput').addEventListener('input', e => {
  searchQuery = e.target.value;
  renderCards();
});

renderFilters();
renderCards();
updateProgress();
