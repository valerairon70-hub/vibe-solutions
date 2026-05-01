const params = new URLSearchParams(location.search);
const id = parseInt(params.get('id'));
const sol = SOLUTIONS.find(s => s.id === id);

if (!sol) {
  document.getElementById('solutionContent').innerHTML = '<p>Решение не найдено.</p>';
  throw new Error('not found');
}

document.title = `#${sol.id} ${sol.title} — ВайбКодер`;

function catBadge(s) {
  const col = CAT_COLORS[s.cat];
  return `<span class="card-badge" style="background:${col.bg};color:${col.text};border-color:${col.border}">${s.catEmoji} ${s.catName}</span>`;
}

function renderSection(sec) {
  switch (sec.type) {
    case 'text':
      return `<p class="s-text">${sec.text}</p>`;

    case 'prompt':
      return `
        <div class="s-prompt">
          <div class="s-prompt-head">
            <span>Промпт</span>
            <button class="copy-btn" onclick="copyPrompt(this)">Копировать</button>
          </div>
          <pre>${escHtml(sec.text)}</pre>
        </div>`;

    case 'olist':
      return `<ol class="s-olist">${sec.items.map(i => `<li>${i}</li>`).join('')}</ol>`;

    case 'tip':
      return `<div class="s-tip">${sec.text}</div>`;

    case 'warning':
      return `<div class="s-warning">${sec.text}</div>`;

    case 'note':
      return `<div class="s-note">${sec.text}</div>`;

    case 'exercise':
      return `<div class="s-exercise">${sec.text}</div>`;

    case 'table':
      return `<div class="s-table-wrap">${renderTable(sec.headers, sec.rows)}</div>`;

    case 'example':
      return `
        <div class="s-example">
          <div class="s-example-title">${sec.title}</div>
          <div class="s-table-wrap">${renderTable(sec.table.headers, sec.table.rows)}</div>
        </div>`;

    case 'options':
      return `
        <div class="s-options">
          ${sec.items.map(opt => `
            <div class="s-option">
              <div class="s-option-title">${opt.title}</div>
              <ol>${opt.steps.map(st => `<li>${st}</li>`).join('')}</ol>
            </div>`).join('')}
        </div>`;

    case 'list':
      return `
        <div class="s-list">
          <div class="s-list-title">${sec.title}</div>
          <ul>${sec.items.map(i => `<li>${i}</li>`).join('')}</ul>
        </div>`;

    default:
      return '';
  }
}

function renderTable(headers, rows) {
  return `
    <table class="s-table">
      <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function copyPrompt(btn) {
  const pre = btn.closest('.s-prompt').querySelector('pre');
  navigator.clipboard.writeText(pre.textContent).then(() => {
    btn.textContent = 'Скопировано!';
    btn.classList.add('copied');
    setTimeout(() => { btn.textContent = 'Копировать'; btn.classList.remove('copied'); }, 2000);
  });
}

function renderDetail(d) {
  return `
    <div class="sol-need">
      <h3>Что понадобится</h3>
      <ul>${d.whatYouNeed.map(i => `<li>${i}</li>`).join('')}</ul>
      ${d.noNeed ? `<p class="sol-noneed">${d.noNeed}</p>` : ''}
    </div>

    <div class="sol-analogy">
      <strong style="font-size:13px;color:var(--primary-dark);display:block;margin-bottom:6px">Аналогия</strong>
      <p>${d.analogy}</p>
    </div>

    <div class="steps">
      ${d.steps.map(step => `
        <div class="step">
          <div class="step-header">
            <div class="step-num">${step.num}</div>
            <div class="step-title">Шаг ${step.num}: ${step.title}</div>
          </div>
          <div class="step-body">
            ${step.sections.map(renderSection).join('')}
            ${step.result ? `<div class="step-result">${step.result}</div>` : ''}
          </div>
        </div>`).join('')}
    </div>

    ${d.nextSteps && d.nextSteps.length ? `
      <div class="sol-next">
        <h2>Что дальше</h2>
        <div class="next-grid">
          ${d.nextSteps.map((ns, i) => `
            <div class="next-card">
              <h4>${i + 1}. ${ns.title}</h4>
              <p>${ns.text}</p>
            </div>`).join('')}
        </div>
      </div>` : ''}

    ${d.conclusion ? `
      <div class="sol-conclusion">
        <p>${d.conclusion}</p>
      </div>` : ''}
  `;
}

function renderEmpty() {
  return `
    <div class="sol-empty">
      <p style="font-size:40px;margin-bottom:16px">🔒</p>
      <p><strong>Методология будет добавлена</strong></p>
      <p>Откройте файл <code>data.js</code> и заполните поле <code>detail</code> для этого решения.</p>
      <p style="margin-top:12px">Посмотрите решение <strong>#5</strong> как пример структуры.</p>
    </div>`;
}

function navBtn(targetId, label, dir) {
  if (!targetId) return `<div class="sol-nav-btn disabled">${dir === 'prev' ? '← Предыдущее' : 'Следующее →'}</div>`;
  const t = SOLUTIONS.find(s => s.id === targetId);
  return `<div class="sol-nav-btn" onclick="location.href='solution.html?id=${targetId}'">
    <small>${dir === 'prev' ? '← Предыдущее' : 'Следующее →'}</small>
    ${t.title}
  </div>`;
}

const prevId = id > 1   ? id - 1 : null;
const nextId = id < 100 ? id + 1 : null;

const col = CAT_COLORS[sol.cat];

document.getElementById('solutionContent').innerHTML = `
  <div class="sol-head">
    <div class="sol-meta">
      <span class="sol-num">#${sol.id}</span>
      ${catBadge(sol)}
      ${sol.detail ? `<span class="sol-read">📖 ${sol.detail.readTime} чтения</span>` : ''}
      <span class="sol-time">⏱ ${sol.time}</span>
      ${sol.detail ? `<span class="sol-time" style="background:#EDE9FE;border-color:#8B5CF6;color:#5B21B6">🔧 ${sol.detail.tool}</span>` : ''}
    </div>
    <h1 class="sol-title">${sol.title}</h1>
    <p class="sol-target">${sol.target}</p>
    <div class="sol-kpi">
      <div class="kpi-box kpi-problem">
        <div class="kpi-label">Проблема</div>
        <div class="kpi-text">${sol.problem}</div>
      </div>
      <div class="kpi-box kpi-result">
        <div class="kpi-label">Результат</div>
        <div class="kpi-text">${sol.result}</div>
      </div>
    </div>
  </div>

  ${sol.detail ? `<p class="sol-intro">${sol.detail.intro}</p>` : ''}

  ${sol.detail ? renderDetail(sol.detail) : renderEmpty()}

  <div class="sol-nav">
    ${navBtn(prevId, '', 'prev')}
    ${navBtn(nextId, '', 'next')}
  </div>
`;
