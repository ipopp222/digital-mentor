/* ============================================================
   Конструктор проектов — модуль раздела «Мастерская»
   Главный экран → 5 этапов → паспорт → «Мои разработки».
   Автосохранение, смета с автоподсчётом, отправка наставнику,
   экспорт PDF/Word, ревью для наставника.
   ============================================================ */
(function () {
  'use strict';

  const DIRECTIONS = ['Патриотическое воспитание', 'Добровольчество', 'Культура и творчество', 'Спорт и здоровый образ жизни', 'Профилактика негативных явлений', 'Молодежное предпринимательство', 'Профессиональное развитие', 'Социальные инициативы', 'Другое'];
  const CATEGORIES = ['Оборудование и материалы', 'Аренда помещений', 'Транспортные расходы', 'Полиграфия', 'Информационное сопровождение', 'Услуги специалистов', 'Прочие расходы'];
  const SOURCES = ['Грант / субсидия', 'Софинансирование', 'Собственные средства', 'Партнёрский вклад', 'Другое'];
  const FORMATS = ['Очно', 'Онлайн', 'Смешанный'];
  const STAGES = [
    { id: 'problem', num: '01', title: 'Проблема', next: 'Цель' },
    { id: 'goal', num: '02', title: 'Цель', next: 'План' },
    { id: 'plan', num: '03', title: 'План', next: 'Смета' },
    { id: 'budget', num: '04', title: 'Смета', next: 'Результат' },
    { id: 'result', num: '05', title: 'Результат', next: null }
  ];
  const STATUS_LABEL = { draft: 'Черновик', dev: 'В разработке', review: 'На проверке', rework: 'Требует доработки', accepted: 'Принят наставником' };
  const STAGE_HINTS = {
    problem: 'Хорошая формулировка проблемы отвечает на три вопроса: что не работает, кого затрагивает и почему это важно. Пример: «Молодые жители города от 14 до 25 лет редко участвуют в благоустройстве общественных пространств, потому что не знают, как присоединиться, — в результате территории обновляются без учёта их мнения».',
    goal: 'Цель — одна, измеримая и ограниченная по времени. Плохо: «провести работу с молодёжью». Хорошо: «вовлечь не менее 150 молодых жителей в благоустройство трёх дворов до декабря 2027 года».',
    plan: 'План — это 3–7 мероприятий, которые ведут к цели. Для каждого сразу определи ответственного, дату и наблюдаемый результат — так проект не «расползётся».',
    budget: 'Опирайся на рыночные цены и сохраняй обоснование каждой позиции. Запрашивай у грантодателя только то, что нельзя закрыть своими или партнёрскими ресурсами.',
    result: 'Результат — это изменение для молодого человека, а не список проведённых мероприятий. Ответь: что участник будет знать, уметь или делать после проекта?'
  };

  let screen = 'main';
  let currentId = null;
  let stage = 'problem';
  let saveTimer = null;

  const esc = s => escapeHtml(String(s ?? ''));
  const fmtMoney = n => (Number(n) || 0).toLocaleString('ru-RU') + ' ₽';
  const fmtDate = ts => new Date(ts).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const uid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function normProject(p) {
    if (!isObj(p)) return blankProject();
    const b = blankProject();
    const out = { ...b, ...p };
    out.problem = isObj(p.problem) ? { ...b.problem, ...p.problem } : { ...b.problem };
    out.goal = isObj(p.goal) ? { ...b.goal, ...p.goal } : { ...b.goal };
    if (!Array.isArray(out.goal.tasks) || !out.goal.tasks.length) out.goal.tasks = ['', '', ''];
    out.plan = isObj(p.plan) ? { ...b.plan, ...p.plan } : { ...b.plan };
    if (!Array.isArray(out.plan.events)) out.plan.events = [];
    if (!Array.isArray(out.plan.team) || !out.plan.team.length) out.plan.team = [{ name: '', role: '' }];
    if (!Array.isArray(out.plan.partners)) out.plan.partners = [];
    if (!Array.isArray(out.plan.risks)) out.plan.risks = [];
    out.budget = isObj(p.budget) ? { ...b.budget, ...p.budget } : { ...b.budget };
    if (!Array.isArray(out.budget.items)) out.budget.items = [];
    out.result = isObj(p.result) ? { ...b.result, ...p.result } : { ...b.result };
    if (!Array.isArray(out.result.metrics) || !out.result.metrics.length) out.result.metrics = [{ name: '', value: '' }];
    if (!Array.isArray(out.history)) out.history = [];
    ['problem', 'audience', 'causes', 'evidence', 'evidenceLink', 'consequences'].forEach(k => { out.problem[k] = String(out.problem[k] ?? ''); });
    ['goal', 'audienceWho', 'audienceAge', 'audienceTerritory', 'audienceCount', 'dateStart', 'dateEnd', 'geo'].forEach(k => { out.goal[k] = String(out.goal[k] ?? ''); });
    out.goal.tasks = out.goal.tasks.map(t => String(t ?? ''));
    out.title = String(out.title ?? ''); out.direction = String(out.direction ?? ''); out.idea = String(out.idea ?? ''); out.status = out.status || 'draft'; out.mentorComment = String(out.mentorComment ?? '');
    return out;
  }
  function projects() {
    if (!Array.isArray(state.projects)) state.projects = [];
    if (!state._projectsNormalized) {
      state.projects = state.projects.map(normProject);
      state._projectsNormalized = true;
      saveState();
    }
    return state.projects;
  }
  function current() { return projects().find(p => p.id === currentId) || null; }

  function persist() {
    saveState();
    const el = document.getElementById('pjSavedAt');
    if (el) el.textContent = 'Сохранено в ' + new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  }

  function blankProject() {
    return {
      id: uid(), title: '', direction: '', idea: '',
      problem: { problem: '', audience: '', causes: '', evidence: '', evidenceLink: '', consequences: '' },
      goal: { goal: '', tasks: ['', '', ''], audienceWho: '', audienceAge: '', audienceTerritory: '', audienceCount: '', dateStart: '', dateEnd: '', geo: '' },
      plan: { events: [], team: [{ name: '', role: '' }], partners: [{ org: '', help: '' }], risks: [{ risk: '', mit: '' }] },
      budget: { items: [] },
      result: { metrics: [{ name: '', value: '' }], quality: '', effect: '', evaluation: '', after: '' },
      status: 'draft', mentorComment: '', mentorStageNotes: {}, history: [],
      createdAt: Date.now(), updatedAt: Date.now()
    };
  }

  const txt = v => String(v ?? '').trim();
  function stageDone(p, id) {
    const pr = p.problem || {}, gl = p.goal || {}, pl = p.plan || {}, bg = p.budget || {}, rs = p.result || {};
    if (id === 'problem') return Boolean(txt(pr.problem) && txt(pr.audience));
    if (id === 'goal') return Boolean(txt(gl.goal) && (Array.isArray(gl.tasks) ? gl.tasks : []).some(t => txt(t)));
    if (id === 'plan') return Boolean(Array.isArray(pl.events) && pl.events.some(e => txt(e && e.title)));
    if (id === 'budget') return Boolean(Array.isArray(bg.items) && bg.items.some(i => i && txt(i.name) && Number(i.qty) > 0 && Number(i.price) > 0));
    if (id === 'result') return Boolean(txt(rs.quality));
    return false;
  }
  function progress(p) { return Math.round(STAGES.filter(s => stageDone(p, s.id)).length / STAGES.length * 100); }

  function missingRequired(p) {
    const missing = [];
    const pr = p.problem || {}, gl = p.goal || {}, pl = p.plan || {}, rs = p.result || {};
    if (!txt(p.title)) missing.push({ stage: 'main', label: 'Название проекта' });
    if (!p.direction) missing.push({ stage: 'main', label: 'Направление проекта' });
    if (!txt(pr.problem)) missing.push({ stage: 'problem', label: '«В чём заключается проблема»' });
    if (!txt(pr.audience)) missing.push({ stage: 'problem', label: '«Кого затрагивает проблема»' });
    if (!txt(gl.goal)) missing.push({ stage: 'goal', label: '«Цель проекта»' });
    if (!(Array.isArray(gl.tasks) ? gl.tasks : []).some(t => txt(t))) missing.push({ stage: 'goal', label: 'Хотя бы одна задача' });
    if (!(Array.isArray(pl.events) ? pl.events : []).some(e => txt(e && e.title))) missing.push({ stage: 'plan', label: 'Хотя бы одно мероприятие' });
    if (!txt(rs.quality)) missing.push({ stage: 'result', label: '«Качественные результаты»' });
    return missing;
  }

  function setPath(obj, path, value) {
    const parts = path.split('.');
    let target = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const key = parts[i];
      const nextKey = parts[i + 1];
      if (target[key] === undefined || target[key] === null) target[key] = /^\d+$/.test(nextKey) ? [] : {};
      target = target[key];
    }
    target[parts[parts.length - 1]] = value;
  }

  function logHistory(p, text) { p.history = p.history || []; p.history.push({ at: Date.now(), text }); }

  function updateProgressUI(p) {
    const pct = document.getElementById('pjPercent');
    if (pct) pct.textContent = progress(p) + '%';
    const bar = document.querySelector('#pjProgressBar span');
    if (bar) bar.style.width = progress(p) + '%';
    document.querySelectorAll('#pjStepper [data-pj-stage]').forEach(btn => {
      const done = stageDone(p, btn.dataset.pjStage);
      const active = btn.dataset.pjStage === stage;
      btn.classList.toggle('done', done);
      btn.classList.toggle('active', active);
    });
  }

  function updateBudgetUI(p) {
    p.budget.items.forEach((item, i) => {
      const cell = document.getElementById('pjSum' + i);
      if (cell) cell.textContent = fmtMoney((Number(item.qty) || 0) * (Number(item.price) || 0));
    });
    const total = p.budget.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
    const grant = p.budget.items.filter(i => i.source === 'Грант / субсидия').reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
    const cofin = p.budget.items.filter(i => i.source === 'Софинансирование').reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
    const tEl = document.getElementById('pjTotal'); if (tEl) tEl.textContent = fmtMoney(total);
    const gEl = document.getElementById('pjGrant'); if (gEl) gEl.textContent = fmtMoney(grant);
    const cEl = document.getElementById('pjCofin'); if (cEl) cEl.textContent = fmtMoney(cofin);
  }

  /* ================= ГЛАВНЫЙ ЭКРАН ================= */
  window.renderProjectStudio = function () {
    document.body.dataset.pageview = 'workshop';
    if (screen === 'edit') return renderEditor();
    if (screen === 'preview') return renderPreview();
    if (screen === 'developments') return renderDevelopments();
    return renderMain();
  };

  function renderMain() {
    const list = [...projects().map(p => ({ ...p, _kind: 'project' })), ...((state.ideas || []).map(i => ({ ...i, _kind: 'idea' })))].sort((a, b) => b.updatedAt - a.updatedAt);
    const draft = list.find(p => ['draft', 'dev', 'rework'].includes(p.status));
    const reviewList = state.isAdmin ? list.filter(p => ['review', 'rework'].includes(p.status)) : [];
    content.innerHTML = `<div class="pj-wrap">
      <div class="pj-top"><div><h1 class="pj-title">Конструктор проектов</h1><p class="pj-sub">Преврати свою идею в готовый проект. Мы поможем пройти каждый этап.</p></div>
        <div class="pj-top-actions"><button class="pj-btn ghost" data-pj-dev>${iconSvg('book')} Мои разработки</button><button class="pj-btn primary" data-pj-new>${iconSvg('rocket')} Создать проект</button></div></div>
      <div class="pj-intro"><span class="pj-intro-mark">${iconSvg('spark')}</span><div><h2>Твой проект начинается здесь</h2><p>Заполни пять этапов, сохрани результат и получи готовый паспорт проекта.</p></div><button class="pj-btn primary" data-pj-new>Начать разработку</button></div>
      ${draft ? `<button class="pj-continue" data-pj-open="${draft.id}"><span class="pj-continue-icon">${iconSvg('rocket')}</span><span class="pj-continue-main"><b>Продолжить работу</b><small>${esc(draft.title) || 'Проект без названия'} · обновлён ${fmtDate(draft.updatedAt)}</small></span><span class="pj-continue-progress"><i><span style="width:${progress(draft)}%"></span></i><b>${progress(draft)}%</b></span></button>` : ''}
      ${state.isAdmin ? renderReviewPanel(reviewList) : ''}
    </div>`;
  }

  function renderReviewPanel(list) {
    if (!list.length) return '<section class="pj-review-panel"><h2>Проекты на проверке</h2><p class="pj-empty-note">Новых проектов на проверку нет.</p></section>';
    return `<section class="pj-review-panel"><h2>Проекты на проверке</h2><div class="pj-review-list">${list.map(p => `<article class="pj-review-card"><div><b>${esc(p.title) || 'Без названия'}</b><small>${esc(p.direction)} · ${fmtDate(p.updatedAt)} · ${STATUS_LABEL[p.status]}</small></div><button class="pj-btn small ghost" data-pj-open="${p.id}">Открыть</button></article>`).join('')}</div></section>`;
  }

  /* ================= РЕДАКТОР ================= */
  function renderEditor() {
    const p = current();
    if (!p) { screen = 'main'; return renderMain(); }
    const sMeta = STAGES.find(s => s.id === stage);
    content.innerHTML = `<div class="pj-wrap pj-editor">
      <div class="pj-editor-top">
        <button class="pj-back" data-pj-main>← Конструктор проектов</button>
        <div class="pj-editor-fields">
          <input class="pj-name" data-pj-field="title" value="${esc(p.title)}" placeholder="Название проекта, например «Молодёжь меняет город»" aria-label="Название проекта">
          <div class="pj-meta-row">
            <select class="pj-select" data-pj-field="direction" aria-label="Направление проекта"><option value="" ${p.direction ? '' : 'selected'}>Направление проекта</option>${DIRECTIONS.map(d => `<option value="${esc(d)}" ${p.direction === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select>
            <span class="pj-saved" id="pjSavedAt"></span>
            <span class="pj-percent"><i id="pjProgressBar"><span style="width:${progress(p)}%"></span></i><b id="pjPercent">${progress(p)}%</b></span>
          </div>
          <textarea class="pj-idea" data-pj-field="idea" rows="2" placeholder="Краткое описание идеи — расскажи в 2–3 предложениях, что хочешь изменить">${esc(p.idea)}</textarea>
        </div>
      </div>
      ${p.status === 'rework' && p.mentorComment ? `<div class="pj-rework-banner"><b>Проект возвращён на доработку.</b> Комментарий наставника: ${esc(p.mentorComment)}</div>` : ''}
      <nav class="pj-stepper" id="pjStepper">${STAGES.map(s => `<button class="${stageDone(p, s.id) ? 'done' : ''} ${stage === s.id ? 'active' : ''}" data-pj-stage="${s.id}"><i>${stageDone(p, s.id) ? '✓' : s.num}</i><span>${s.title}</span>${p.mentorStageNotes?.[s.id] ? '<em class="pj-note-dot" title="Есть замечание наставника"></em>' : ''}</button>`).join('')}</nav>
      <section class="pj-stage">
        <div class="pj-stage-head"><div><h2>${stageTitle(stage)}</h2><p>${stageLead(stage)}</p></div><details class="pj-hint"><summary>${iconSvg('bulb')}<span>Как заполнить этап</span></summary><p>${STAGE_HINTS[stage]}</p></details></div>
        ${p.mentorStageNotes?.[stage] ? `<div class="pj-stage-note"><b>Замечание наставника:</b> ${esc(p.mentorStageNotes[stage])}</div>` : ''}
        ${stageBody(p, stage)}
        <div class="pj-stage-actions">
          <button class="pj-btn ghost" data-pj-save>Сохранить черновик</button>
          ${sMeta.next ? `<button class="pj-btn primary" data-pj-next>Далее: ${sMeta.next} →</button>` : `<button class="pj-btn primary" data-pj-preview>Посмотреть готовый проект →</button>`}
        </div>
      </section>
    </div>`;
    updateProgressUI(p);
    updateBudgetUI(p);
  }

  function stageTitle(id) {
    return { problem: 'Какую проблему решает твой проект?', goal: 'Чего ты хочешь достичь?', plan: 'Как ты реализуешь проект?', budget: 'Какие ресурсы нужны для проекта?', result: 'Что изменится благодаря проекту?' }[id];
  }
  function stageLead(id) {
    return { problem: 'Опиши ситуацию, которую хочешь изменить, и объясни, почему это важно.', goal: 'Сформулируй конкретную цель и определи, для кого создаётся проект.', plan: 'Составь последовательный план действий — от подготовки до подведения итогов.', budget: 'Добавь необходимые расходы, а конструктор автоматически рассчитает бюджет.', result: 'Определи, какие результаты получишь и как поймёшь, что проект достиг цели.' }[id];
  }

  /* ---------- Тела этапов ---------- */
  function fieldText(label, hint, field, value, placeholder, required) {
    return `<label class="pj-field"><span class="pj-label">${label}${required ? '<em>*</em>' : ''}</span><input data-pj-field="${field}" value="${esc(value)}" placeholder="${esc(placeholder)}"><small>${hint}</small></label>`;
  }
  function fieldArea(label, hint, field, value, placeholder, required) {
    return `<label class="pj-field"><span class="pj-label">${label}${required ? '<em>*</em>' : ''}</span><textarea data-pj-field="${field}" rows="4" placeholder="${esc(placeholder)}">${esc(value)}</textarea><small>${hint}</small></label>`;
  }

  function stageBody(p, id) {
    if (id === 'problem') return `<div class="pj-grid">
      ${fieldArea('В чём заключается проблема?', 'Что сейчас не работает или чего не хватает?', 'problem.problem', p.problem.problem, 'Например: «Молодые люди нашего города редко участвуют в благоустройстве общественных пространств»', true)}
      ${fieldText('Кого затрагивает проблема?', 'Укажи конкретную целевую аудиторию: возраст, территорию, особенности.', 'problem.audience', p.problem.audience, 'Например: «Молодые жители города от 14 до 25 лет»', true)}
      ${fieldArea('Почему возникла проблема?', 'Назови основные причины сложившейся ситуации.', 'problem.causes', p.problem.causes, 'Например: нет информации о способах участия, не видно результатов прошлых инициатив…')}
      <div class="pj-field"><span class="pj-label">Чем подтверждается проблема?</span><textarea data-pj-field="problem.evidence" rows="3" placeholder="Исследования, опросы, статистика, обращения жителей">${esc(p.problem.evidence)}</textarea><input class="pj-link" data-pj-field="problem.evidenceLink" value="${esc(p.problem.evidenceLink)}" placeholder="Ссылка на источник (необязательно)"><small>Факты и ссылки помогут убедить партнёров и грантодателя.</small></div>
      ${fieldText('Что произойдёт, если ничего не менять?', 'Какие последствия могут возникнуть?', 'problem.consequences', p.problem.consequences, 'Например: пространства продолжат устаревать, а запрос молодёжи останется неуслышанным…')}
      <details class="pj-example"><summary>Посмотреть пример заполнения</summary><div><b>Проблема:</b> Молодые жители района от 16 до 25 лет не участвуют в работе местного совета молодёжи.<br><b>Кого затрагивает:</b> около 2 000 молодых людей района.<br><b>Причины:</b> не знают о возможностях; считают, что их мнение не влияет на решения.<br><b>Подтверждение:</b> опрос 120 жителей, протокол обращений, статистика участия.<br><b>Последствия:</b> решения принимаются без учёта интересов молодёжи, растёт отчуждение.</div></details>
    </div>`;

    if (id === 'goal') return `<div class="pj-grid">
      <div class="pj-field"><span class="pj-label">Цель проекта<em>*</em></span><textarea data-pj-field="goal.goal" rows="3" placeholder="Какое измеримое изменение должно произойти после реализации проекта? Например: «Вовлечь не менее 150 молодых жителей города в мероприятия по благоустройству общественных пространств до декабря 2027 года»">${esc(p.goal.goal)}</textarea><div class="pj-goal-check"><button class="pj-btn small ghost" data-pj-check-goal>${iconSvg('spark')} Проверить формулировку цели</button><span id="pjGoalVerdict" class="pj-goal-verdict"></span></div></div>
      <div class="pj-field"><span class="pj-label">Задачи проекта<em>*</em></span>${p.goal.tasks.map((t, i) => `<span class="pj-rowline"><input data-pj-field="goal.tasks.${i}" value="${esc(t)}" placeholder="Задача ${i + 1}: например, провести информационную кампанию"><button class="pj-rowdel" data-pj-delrow="goal.tasks.${i}" aria-label="Удалить задачу">×</button></span>`).join('')}<button class="pj-btn small ghost" data-pj-add="task">+ Добавить задачу</button><small>Задачи — шаги, которые ведут к цели: кампания, обучение, практические мероприятия.</small></div>
      <div class="pj-grid-2">
        ${fieldText('Кто будет участвовать?', 'Основная группа участников', 'goal.audienceWho', p.goal.audienceWho, 'Например: школьники старших классов, студенты, молодые работающие')}
        ${fieldText('Возраст участников', 'Диапазон или категории', 'goal.audienceAge', p.goal.audienceAge, 'Например: 14–25 лет')}
        ${fieldText('Территория реализации', 'Населённые пункты, районы', 'goal.audienceTerritory', p.goal.audienceTerritory, 'Например: г. Луганск, Луганский район')}
        ${fieldText('Планируемое количество участников', 'Число', 'goal.audienceCount', p.goal.audienceCount, 'Например: 150 человек')}
      </div>
      <div class="pj-grid-2">
        <label class="pj-field"><span class="pj-label">Дата начала</span><input type="date" data-pj-field="goal.dateStart" value="${esc(p.goal.dateStart)}"></label>
        <label class="pj-field"><span class="pj-label">Дата завершения</span><input type="date" data-pj-field="goal.dateEnd" value="${esc(p.goal.dateEnd)}"></label>
      </div>
      ${fieldText('География проекта', 'Один адрес или несколько площадок', 'goal.geo', p.goal.geo, 'Например: три двора по адресам: …')}
    </div>`;

    if (id === 'plan') return `<div class="pj-plan">
      <div class="pj-field"><span class="pj-label">Мероприятия проекта<em>*</em></span>
        ${p.plan.events.map((e, i) => `<article class="pj-event">
          <div class="pj-event-head"><b>Мероприятие ${i + 1}</b><span class="pj-event-tools"><button data-pj-move="plan.events.${i}|-1" ${i === 0 ? 'disabled' : ''} aria-label="Выше">↑</button><button data-pj-move="plan.events.${i}|1" ${i === p.plan.events.length - 1 ? 'disabled' : ''} aria-label="Ниже">↓</button><button class="pj-rowdel" data-pj-delrow="plan.events.${i}" aria-label="Удалить">×</button></span></div>
          <input data-pj-field="plan.events.${i}.title" value="${esc(e.title)}" placeholder="Название мероприятия">
          <textarea data-pj-field="plan.events.${i}.desc" rows="2" placeholder="Краткое описание — что будет происходить">${esc(e.desc)}</textarea>
          <div class="pj-grid-3">
            <label><span>Дата / период</span><input type="date" data-pj-field="plan.events.${i}.date" value="${esc(e.date)}"></label>
            <label><span>Формат</span><select data-pj-field="plan.events.${i}.format">${FORMATS.map(f => `<option ${e.format === f ? 'selected' : ''}>${f}</option>`).join('')}</select></label>
            <label><span>Место</span><input data-pj-field="plan.events.${i}.place" value="${esc(e.place)}" placeholder="Адрес / площадка"></label>
            <label><span>Участников</span><input type="number" min="0" data-pj-field="plan.events.${i}.count" value="${esc(e.count)}" placeholder="0"></label>
            <label><span>Ответственный</span><input data-pj-field="plan.events.${i}.responsible" value="${esc(e.responsible)}" placeholder="ФИО / роль"></label>
            <label><span>Ожидаемый результат</span><input data-pj-field="plan.events.${i}.result" value="${esc(e.result)}" placeholder="Что получит участник"></label>
          </div>
        </article>`).join('') || '<p class="pj-empty-note">Мероприятий пока нет — добавьте первое.</p>'}
        <button class="pj-btn ghost" data-pj-add="event">+ Добавить мероприятие</button>
      </div>
      <details class="pj-fold"><summary>Команда проекта</summary>${p.plan.team.map((m, i) => `<span class="pj-rowline"><input data-pj-field="plan.team.${i}.name" value="${esc(m.name)}" placeholder="ФИО или роль участника"><input data-pj-field="plan.team.${i}.role" value="${esc(m.role)}" placeholder="Функции в проекте"><button class="pj-rowdel" data-pj-delrow="plan.team.${i}" aria-label="Удалить">×</button></span>`).join('')}<button class="pj-btn small ghost" data-pj-add="team">+ Добавить участника</button></details>
      <details class="pj-fold"><summary>Партнёры проекта</summary>${p.plan.partners.map((m, i) => `<span class="pj-rowline"><input data-pj-field="plan.partners.${i}.org" value="${esc(m.org)}" placeholder="Наименование организации"><input data-pj-field="plan.partners.${i}.help" value="${esc(m.help)}" placeholder="Чем поможет партнёр"><button class="pj-rowdel" data-pj-delrow="plan.partners.${i}" aria-label="Удалить">×</button></span>`).join('') || '<p class="pj-empty-note">Партнёров пока нет.</p>'}<button class="pj-btn small ghost" data-pj-add="partner">+ Добавить партнёра</button></details>
      <details class="pj-fold"><summary>Риски проекта</summary>${p.plan.risks.map((m, i) => `<span class="pj-rowline"><input data-pj-field="plan.risks.${i}.risk" value="${esc(m.risk)}" placeholder="Возможный риск"><input data-pj-field="plan.risks.${i}.mit" value="${esc(m.mit)}" placeholder="Как предотвратить / минимизировать"><button class="pj-rowdel" data-pj-delrow="plan.risks.${i}" aria-label="Удалить">×</button></span>`).join('') || '<p class="pj-empty-note">Рисков пока нет — добавьте хотя бы один.</p>'}<button class="pj-btn small ghost" data-pj-add="risk">+ Добавить риск</button></details>
    </div>`;

    if (id === 'budget') {
      const total = p.budget.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
      const grant = p.budget.items.filter(i => i.source === 'Грант / субсидия').reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
      const cofin = p.budget.items.filter(i => i.source === 'Софинансирование').reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
      return `<div class="pj-field"><span class="pj-label">Смета проекта</span>
        <div class="pj-budget-scroll"><table class="pj-budget"><thead><tr><th>Наименование расхода</th><th>Категория</th><th>Кол-во</th><th>Цена за ед., ₽</th><th>Сумма, ₽</th><th>Обоснование</th><th>Источник</th><th></th></tr></thead>
        <tbody>${p.budget.items.map((it, i) => `<tr>
          <td><input data-pj-field="budget.items.${i}.name" value="${esc(it.name)}" placeholder="Например: Транспортная расклейка афиш"></td>
          <td><select data-pj-field="budget.items.${i}.category">${CATEGORIES.map(c => `<option ${it.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></td>
          <td><input type="number" min="0" step="1" data-pj-field="budget.items.${i}.qty" value="${esc(it.qty)}" placeholder="0"></td>
          <td><input type="number" min="0" step="0.01" data-pj-field="budget.items.${i}.price" value="${esc(it.price)}" placeholder="0"></td>
          <td class="pj-sum" id="pjSum${i}">${fmtMoney((Number(it.qty) || 0) * (Number(it.price) || 0))}</td>
          <td><input data-pj-field="budget.items.${i}.justification" value="${esc(it.justification)}" placeholder="Зачем нужна позиция"></td>
          <td><select data-pj-field="budget.items.${i}.source">${SOURCES.map(c => `<option ${it.source === c ? 'selected' : ''}>${c}</option>`).join('')}</select></td>
          <td><button class="pj-rowdel" data-pj-delrow="budget.items.${i}" aria-label="Удалить расход">×</button></td>
        </tr>`).join('')}</tbody></table></div>
        <button class="pj-btn ghost" data-pj-add="budget">+ Добавить расход</button>
        <div class="pj-budget-total"><div><span>Общий бюджет проекта</span><b id="pjTotal">${fmtMoney(total)}</b></div><div><span>Запрашиваемые средства</span><b id="pjGrant">${fmtMoney(grant)}</b></div><div><span>Софинансирование</span><b id="pjCofin">${fmtMoney(cofin)}</b></div></div>
      </div>`;
    }

    return `<div class="pj-grid">
      <div class="pj-field"><span class="pj-label">Количественные результаты</span>${p.result.metrics.map((m, i) => `<span class="pj-rowline"><input data-pj-field="result.metrics.${i}.name" value="${esc(m.name)}" placeholder="Показатель: например, количество участников"><input data-pj-field="result.metrics.${i}.value" value="${esc(m.value)}" placeholder="Плановое значение: 150 человек"><button class="pj-rowdel" data-pj-delrow="result.metrics.${i}" aria-label="Удалить">×</button></span>`).join('')}<button class="pj-btn small ghost" data-pj-add="metric">+ Добавить показатель</button></div>
      ${fieldArea('Качественные результаты', 'Какие изменения произойдут у участников или на территории?', 'result.quality', p.result.quality, 'Например: участники освоят навык…, появится инициативная группа…', true)}
      ${fieldArea('Социальный эффект', 'Как проект повлияет на жизнь молодёжи или местного сообщества?', 'result.effect', p.result.effect, 'Например: территория станет безопаснее и привлекательнее…')}
      ${fieldArea('Как оценить успешность проекта?', 'Анкетирование, анализ участия, обратная связь, сравнение показателей до и после.', 'result.evaluation', p.result.evaluation, 'Например: входное и итоговое анкетирование участников…')}
      ${fieldArea('Что будет после завершения проекта?', 'Можно ли продолжить или масштабировать инициативу?', 'result.after', p.result.after, 'Например: инициативная группа продолжит уход за пространством…')}
    </div>`;
  }

  /* ================= ПАСПОРТ / ПРЕДПРОСМОТР ================= */
  function row(label, value) { return `<div class="pj-pas-row"><span>${label}</span><b>${value ? esc(value) : '—'}</b></div>`; }

  function renderPreview() {
    const p = current();
    if (!p) { screen = 'main'; return renderMain(); }
    const total = p.budget.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
    const isReviewer = state.isAdmin && ['review', 'rework'].includes(p.status);
    content.innerHTML = `<div class="pj-wrap">
      <div class="pj-preview-top"><button class="pj-back" data-pj-edit>← Продолжить редактирование</button><span class="pj-status st-${p.status}">${STATUS_LABEL[p.status]}</span></div>
      <div class="pj-passport">
        <header><div><h1>${esc(p.title) || 'Проект без названия'}</h1><p>${esc(p.direction) || 'Направление не выбрано'}</p></div><div class="pj-passport-meta"><div><span>Заполнение</span><b>${progress(p)}%</b></div><div><span>Общий бюджет</span><b>${fmtMoney(total)}</b></div><div><span>Сроки</span><b>${p.goal.dateStart || '—'} — ${p.goal.dateEnd || '—'}</b></div></div></header>
        ${p.idea ? `<p class="pj-pass-idea">${esc(p.idea)}</p>` : ''}
        ${p.status === 'rework' && p.mentorComment ? `<div class="pj-rework-banner"><b>Комментарий наставника:</b> ${esc(p.mentorComment)}</div>` : ''}
        <section><h2>01 · Проблема</h2>${row('Проблема', p.problem.problem)}${row('Целевая аудитория проблемы', p.problem.audience)}${row('Причины', p.problem.causes)}${row('Подтверждение', p.problem.evidence)}${row('Последствия без изменений', p.problem.consequences)}</section>
        <section><h2>02 · Цель</h2>${row('Цель', p.goal.goal)}${p.goal.tasks.filter(t => t.trim()).map((t, i) => row('Задача ' + (i + 1), t)).join('')}${row('Участники', p.goal.audienceWho)}${row('Возраст', p.goal.audienceAge)}${row('Территория', p.goal.audienceTerritory)}${row('Количество участников', p.goal.audienceCount)}${row('География', p.goal.geo)}</section>
        <section><h2>03 · План</h2>${p.plan.events.map((e, i) => `<div class="pj-pas-event"><b>${i + 1}. ${esc(e.title) || 'Мероприятие'}</b><small>${esc(e.date) || 'дата не указана'} · ${esc(e.format)} · ${esc(e.place) || 'место не указано'} · ${esc(e.count) || 0} участников · ответственный: ${esc(e.responsible) || '—'}</small><p>${esc(e.desc)}</p><p><b>Результат:</b> ${esc(e.result) || '—'}</p></div>`).join('') || '<p class="pj-empty-note">Мероприятия не добавлены.</p>'}</section>
        <section><h2>04 · Смета</h2><table class="pj-pass-budget"><thead><tr><th>Расход</th><th>Категория</th><th>Кол-во</th><th>Цена</th><th>Сумма</th><th>Источник</th></tr></thead><tbody>${p.budget.items.map(it => `<tr><td>${esc(it.name)}</td><td>${esc(it.category)}</td><td>${esc(it.qty)}</td><td>${fmtMoney(it.price)}</td><td>${fmtMoney((Number(it.qty) || 0) * (Number(it.price) || 0))}</td><td>${esc(it.source)}</td></tr>`).join('')}</tbody></table>${row('Общий бюджет', fmtMoney(total))}</section>
        <section><h2>05 · Результат</h2>${p.result.metrics.filter(m => m.name.trim()).map(m => row(esc(m.name), m.value)).join('')}${row('Качественные результаты', p.result.quality)}${row('Социальный эффект', p.result.effect)}${row('Оценка успешности', p.result.evaluation)}${row('После завершения', p.result.after)}</section>
        ${p.history?.length ? `<section><h2>История</h2>${p.history.map(h => `<div class="pj-pas-row"><span>${fmtDate(h.at)}</span><b>${esc(h.text)}</b></div>`).join('')}</section>` : ''}
      </div>
      <div class="pj-preview-actions">
        <button class="pj-btn ghost" data-pj-save-dev>${iconSvg('book')} Сохранить в Мои разработки</button>
        ${!isReviewer ? `<button class="pj-btn primary" data-pj-submit>${iconSvg('mentor')} Отправить наставнику</button>` : ''}
        <button class="pj-btn ghost" data-pj-export-doc>Скачать Word</button>
        <button class="pj-btn ghost" data-pj-export-pdf>Скачать PDF</button>
      </div>
      ${isReviewer ? `<section class="pj-review-box"><h2>Проверка проекта</h2><label class="pj-field"><span class="pj-label">Общий комментарий</span><textarea id="pjReviewComment" rows="2" placeholder="Комментарий для автора">${esc(p.mentorComment)}</textarea></label>
        <div class="pj-grid-2">${STAGES.map(s => `<label class="pj-field"><span class="pj-label">Замечание · ${s.title}</span><textarea id="pjNote-${s.id}" rows="2" placeholder="Замечание к этапу (необязательно)">${esc(p.mentorStageNotes?.[s.id] || '')}</textarea></label>`).join('')}</div>
        <div class="pj-stage-actions"><button class="pj-btn danger" data-pj-review-rework>Вернуть на доработку</button><button class="pj-btn primary" data-pj-review-accept>Принять проект</button></div></section>` : ''}
    </div>`;
  }

  /* ================= МОИ РАЗРАБОТКИ ================= */
  let devSearch = '';
  let devFilter = 'all';
  function renderDevelopments() {
    const list = projects().slice().sort((a, b) => b.updatedAt - a.updatedAt)
      .filter(p => devFilter === 'all' || p.status === devFilter)
      .filter(p => !devSearch || (p.title || '').toLowerCase().includes(devSearch.toLowerCase()));
    content.innerHTML = `<div class="pj-wrap">
      <div class="pj-top"><div><h1 class="pj-title">Мои разработки</h1><p class="pj-sub">${projects().length ? projects().length + ' проектов сохранено' : 'Здесь появятся твои проекты'}</p></div><button class="pj-btn primary" data-pj-new>${iconSvg('rocket')} Создать проект</button></div>
      <div class="pj-dev-filter"><input id="pjDevSearch" value="${esc(devSearch)}" placeholder="Поиск по названию…"><select id="pjDevFilter"><option value="all" ${devFilter === 'all' ? 'selected' : ''}>Все статусы</option>${Object.entries(STATUS_LABEL).map(([k, v]) => `<option value="${k}" ${devFilter === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="pj-dev-grid">${list.map(p => `<article class="pj-dev-card"><div class="pj-dev-head"><b>${esc(p.title) || 'Проект без названия'}</b><span class="pj-status st-${p.status}">${STATUS_LABEL[p.status]}</span></div><small>${esc(p.direction) || 'Направление не выбрано'} · обновлён ${fmtDate(p.updatedAt)}</small><div class="pj-dev-progress"><i><span style="width:${progress(p)}%"></span></i><span>${progress(p)}%</span></div><div class="pj-dev-actions"><button class="pj-btn small primary" data-pj-open="${p.id}">Открыть</button><button class="pj-btn small ghost" data-pj-dup="${p.id}">Копия</button><button class="pj-btn small danger" data-pj-del="${p.id}">Удалить</button></div></article>`).join('') || '<p class="pj-empty-note">Ничего не найдено. Создайте первый проект!</p>'}</div>
    </div>`;
    const search = document.getElementById('pjDevSearch');
    if (search) search.addEventListener('input', () => { devSearch = search.value; const pos = search.selectionStart; renderDevelopments(); const el = document.getElementById('pjDevSearch'); el.focus(); el.setSelectionRange(pos, pos); });
    const filter = document.getElementById('pjDevFilter');
    if (filter) filter.addEventListener('change', () => { devFilter = filter.value; renderDevelopments(); });
  }

  /* ================= ЭКСПОРТ ================= */
  function passportHtml(p) {
    const total = p.budget.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
    const R = (l, v) => `<tr><td style="padding:7px 12px;border:1px solid #d9cdf0;color:#5f5573;width:32%">${l}</td><td style="padding:7px 12px;border:1px solid #d9cdf0;font-weight:600">${v ? escapeHtml(String(v)) : '—'}</td></tr>`;
    return `<div style="font-family:Rubik,Arial,sans-serif;color:#1d1430;max-width:820px;margin:auto">
      <h1 style="font-size:26px;margin:0 0 4px">${escapeHtml(p.title) || 'Проект без названия'}</h1>
      <p style="margin:0 0 6px;color:#6a5a86">${escapeHtml(p.direction)} · ${STATUS_LABEL[p.status]}</p>
      <p style="margin:0 0 16px">${escapeHtml(p.idea)}</p>
      <h2 style="font-size:17px;border-bottom:2px solid #7a45c8;padding-bottom:4px">01 · Проблема</h2><table style="border-collapse:collapse;width:100%;font-size:13px">${R('Проблема', p.problem.problem)}${R('Кого затрагивает', p.problem.audience)}${R('Причины', p.problem.causes)}${R('Подтверждение', p.problem.evidence)}${R('Последствия', p.problem.consequences)}</table>
      <h2 style="font-size:17px;border-bottom:2px solid #7a45c8;padding-bottom:4px">02 · Цель</h2><table style="border-collapse:collapse;width:100%;font-size:13px">${R('Цель', p.goal.goal)}${p.goal.tasks.filter(t => t.trim()).map((t, i) => R('Задача ' + (i + 1), t)).join('')}${R('Участники', p.goal.audienceWho)}${R('Возраст', p.goal.audienceAge)}${R('Территория', p.goal.audienceTerritory)}${R('Количество участников', p.goal.audienceCount)}${R('Начало', p.goal.dateStart)}${R('Завершение', p.goal.dateEnd)}${R('География', p.goal.geo)}</table>
      <h2 style="font-size:17px;border-bottom:2px solid #7a45c8;padding-bottom:4px">03 · План</h2><table style="border-collapse:collapse;width:100%;font-size:13px">${p.plan.events.map((e, i) => R('Мероприятие ' + (i + 1), `${e.title} — ${e.date}, ${e.format}, ${e.place}, ${e.count} уч. Ответственный: ${e.responsible || '—'}. Результат: ${e.result || '—'}. ${e.desc || ''}`)).join('')}</table>
      <h2 style="font-size:17px;border-bottom:2px solid #7a45c8;padding-bottom:4px">04 · Смета</h2><table style="border-collapse:collapse;width:100%;font-size:13px">${p.budget.items.map(it => R(it.name, `${it.category} · ${it.qty} × ${fmtMoney(it.price)} = ${fmtMoney((Number(it.qty) || 0) * (Number(it.price) || 0))} · ${it.source}`)).join('')}${R('Общий бюджет', fmtMoney(total))}</table>
      <h2 style="font-size:17px;border-bottom:2px solid #7a45c8;padding-bottom:4px">05 · Результат</h2><table style="border-collapse:collapse;width:100%;font-size:13px">${p.result.metrics.filter(m => m.name.trim()).map(m => R(m.name, m.value)).join('')}${R('Качественные результаты', p.result.quality)}${R('Социальный эффект', p.result.effect)}${R('Оценка успешности', p.result.evaluation)}${R('После завершения', p.result.after)}</table>
      <p style="margin-top:18px;color:#8a7fa5;font-size:12px">Подготовлено в «Цифровом наставнике» · ${new Date().toLocaleDateString('ru-RU')}</p>
    </div>`;
  }

  function exportPdf() {
    const p = current(); if (!p) return;
    const w = window.open('', '_blank');
    if (!w) return showToast('Разрешите всплывающие окна для сохранения PDF');
    w.document.write('<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Паспорт проекта</title></head><body style="margin:24px">' + passportHtml(p) + '<scr' + 'ipt>window.onload=function(){window.print()}<' + '/script></body></html>');
    w.document.close();
  }
  function exportDoc() {
    const p = current(); if (!p) return;
    const blob = new Blob(['<!doctype html><html lang="ru"><head><meta charset="utf-8"></head><body style="font-family:Arial">' + passportHtml(p) + '</body></html>'], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = ((p.title || 'проект').replace(/[\\/:*?"<>|]/g, '_')) + '.doc';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    showToast('Файл Word сохраняется');
  }

  /* ================= ДЕЙСТВИЯ ================= */
  function createProject() {
    const p = blankProject();
    projects().push(p);
    logHistory(p, 'Проект создан');
    currentId = p.id; stage = 'problem'; screen = 'edit';
    persist(); renderProjectStudio();
  }
  function addRow(kind) {
    const p = current(); if (!p) return;
    if (kind === 'task') p.goal.tasks.push('');
    if (kind === 'event') p.plan.events.push({ title: '', desc: '', date: '', format: 'Очно', place: '', count: '', responsible: '', result: '' });
    if (kind === 'team') p.plan.team.push({ name: '', role: '' });
    if (kind === 'partner') p.plan.partners.push({ org: '', help: '' });
    if (kind === 'risk') p.plan.risks.push({ risk: '', mit: '' });
    if (kind === 'metric') p.result.metrics.push({ name: '', value: '' });
    if (kind === 'budget') p.budget.items.push({ name: '', category: CATEGORIES[0], qty: '', price: '', justification: '', source: SOURCES[0] });
    p.updatedAt = Date.now(); persist(); renderEditor();
  }
  function delRow(path) {
    const p = current(); if (!p) return;
    const parts = path.split('.');
    const idx = Number(parts.pop());
    const arr = parts.reduce((o, k) => o?.[k], p);
    if (Array.isArray(arr) && !Number.isNaN(idx)) arr.splice(idx, 1);
    p.updatedAt = Date.now(); persist(); renderEditor();
  }
  function moveRow(pathAndDir) {
    const p = current(); if (!p) return;
    const [path, dirRaw] = pathAndDir.split('|');
    const parts = path.split('.');
    const idx = Number(parts.pop());
    const arr = parts.reduce((o, k) => o?.[k], p);
    const dir = Number(dirRaw);
    if (!Array.isArray(arr)) return;
    const j = idx + dir;
    if (j < 0 || j >= arr.length) return;
    const t = arr[idx]; arr[idx] = arr[j]; arr[j] = t;
    p.updatedAt = Date.now(); persist(); renderEditor();
  }
  function checkGoal() {
    const p = current(); if (!p) return;
    const text = p.goal.goal.trim();
    const verdict = document.getElementById('pjGoalVerdict');
    if (!verdict) return;
    const hasNumber = /\d/.test(text);
    const hasTime = /(до |в течение|к концу|20\d\d|январ|феврал|март|апрел|май|июн|июл|август|сентябр|октябр|ноябр|декабр)/i.test(text);
    if (!text) { verdict.textContent = 'Сначала сформулируй цель.'; verdict.className = 'pj-goal-verdict warn'; return; }
    if (hasNumber && hasTime) { verdict.textContent = 'Отлично: цель содержит измеримый результат и срок.'; verdict.className = 'pj-goal-verdict ok'; }
    else if (hasNumber) { verdict.textContent = 'Есть число — добавь срок: «до … года».'; verdict.className = 'pj-goal-verdict warn'; }
    else { verdict.textContent = 'Добавь измеримый результат (сколько человек, что именно) и срок.'; verdict.className = 'pj-goal-verdict warn'; }
  }
  function submitToMentor() {
    const p = current(); if (!p) return;
    const missing = missingRequired(p);
    if (missing.length) {
      modalContent.innerHTML = `<div class="modal-body"><h2>Проект пока не готов к отправке</h2><p class="modal-lead">Заполните обязательные поля:</p><div class="pj-missing">${missing.map(m => `<button class="pj-missing-item" data-pj-goto="${m.stage}">${m.label} →</button>`).join('')}</div><div class="button-row"><button class="secondary-button dark" data-action="close-modal">Закрыть</button></div></div>`;
      if (!modal.open) modal.showModal();
      return;
    }
    modalContent.innerHTML = `<div class="modal-body"><h2>Отправить проект наставнику</h2><p class="modal-lead">«${escapeHtml(p.title) || 'Проект'}» перейдёт в статус «На проверке». Можно добавить комментарий.</p><textarea id="pjSubmitComment" rows="3" placeholder="Комментарий для наставника…"></textarea><div class="button-row"><button class="primary-button" data-pj-confirm-submit>Отправить</button><button class="secondary-button dark" data-action="close-modal">Отмена</button></div></div>`;
    if (!modal.open) modal.showModal();
  }
  function confirmSubmit() {
    const p = current(); if (!p) return;
    const comment = document.getElementById('pjSubmitComment')?.value.trim();
    p.status = 'review';
    if (comment) p.mentorComment = comment;
    logHistory(p, 'Проект отправлен наставнику');
    p.updatedAt = Date.now(); persist();
    modal.close(); renderProjectStudio();
    showToast('Проект отправлен наставнику');
  }
  function reviewResult(accept) {
    const p = current(); if (!p) return;
    const comment = document.getElementById('pjReviewComment')?.value.trim();
    const notes = {};
    STAGES.forEach(s => { const v = document.getElementById('pjNote-' + s.id)?.value.trim(); if (v) notes[s.id] = v; });
    p.mentorComment = comment || '';
    p.mentorStageNotes = notes;
    if (accept) { p.status = 'accepted'; logHistory(p, 'Проект принят наставником'); }
    else { p.status = 'rework'; logHistory(p, 'Проект возвращён на доработку'); }
    p.updatedAt = Date.now(); persist(); renderProjectStudio();
    showToast(accept ? 'Проект принят' : 'Проект возвращён на доработку');
  }

  /* ================= ОБРАБОТЧИКИ ================= */
  document.addEventListener('click', function (event) {
    const legacy = event.target.closest('[data-workshop-tool="project"]');
    if (legacy) {
      event.preventDefault(); event.stopPropagation();
      screen = 'main'; currentId = null;
      renderProjectStudio();
      return;
    }
    const el = event.target.closest('[data-pj-new],[data-pj-dev],[data-pj-main],[data-pj-open],[data-pj-dup],[data-pj-del],[data-pj-stage],[data-pj-next],[data-pj-save],[data-pj-preview],[data-pj-edit],[data-pj-add],[data-pj-delrow],[data-pj-move],[data-pj-check-goal],[data-pj-submit],[data-pj-export-pdf],[data-pj-export-doc],[data-pj-save-dev],[data-pj-confirm-submit],[data-pj-goto],[data-pj-review-accept],[data-pj-review-rework]');
    if (!el) return;
    const p = current();
    if (el.hasAttribute('data-pj-new')) { createProject(); return; }
    if (el.hasAttribute('data-pj-dev')) { screen = 'developments'; renderProjectStudio(); return; }
    if (el.hasAttribute('data-pj-main')) { screen = 'main'; renderProjectStudio(); return; }
    if (el.hasAttribute('data-pj-open')) { currentId = el.getAttribute('data-pj-open'); stage = 'problem'; screen = ['review'].includes(current()?.status) && !state.isAdmin ? 'preview' : 'edit'; renderProjectStudio(); return; }
    if (el.hasAttribute('data-pj-dup')) { const src = projects().find(x => x.id === el.getAttribute('data-pj-dup')); if (src) { const copy = JSON.parse(JSON.stringify(src)); copy.id = uid(); copy.title = (copy.title || 'Проект') + ' — копия'; copy.status = 'draft'; copy.history = [{ at: Date.now(), text: 'Создана копия проекта' }]; projects().push(copy); saveState(); renderDevelopments(); showToast('Копия создана'); } return; }
    if (el.hasAttribute('data-pj-del')) { const id = el.getAttribute('data-pj-del'); const item = projects().find(x => x.id === id); if (item && window.confirm(`Удалить проект «${item.title || 'Без названия'}»? Действие нельзя отменить.`)) { state.projects = projects().filter(x => x.id !== id); saveState(); renderDevelopments(); showToast('Проект удалён'); } return; }
    if (el.hasAttribute('data-pj-stage') && p) { stage = el.getAttribute('data-pj-stage'); renderEditor(); return; }
    if (el.hasAttribute('data-pj-next') && p) {
      const wasDone = stageDone(p, stage);
      const idx = STAGES.findIndex(s => s.id === stage);
      if (idx < STAGES.length - 1) {
        stage = STAGES[idx + 1].id;
        renderEditor();
        if (!wasDone && stageDone(p, STAGES[idx].id)) showToast('Этап завершён. Переходим дальше!');
      }
      return;
    }
    if (el.hasAttribute('data-pj-save') && p) { persist(); showToast('Черновик сохранён'); return; }
    if (el.hasAttribute('data-pj-preview') && p) { screen = 'preview'; renderProjectStudio(); return; }
    if (el.hasAttribute('data-pj-edit')) { screen = 'edit'; renderProjectStudio(); return; }
    if (el.hasAttribute('data-pj-add')) { addRow(el.getAttribute('data-pj-add')); return; }
    if (el.hasAttribute('data-pj-delrow')) { delRow(el.getAttribute('data-pj-delrow')); return; }
    if (el.hasAttribute('data-pj-move')) { moveRow(el.getAttribute('data-pj-move')); return; }
    if (el.hasAttribute('data-pj-check-goal')) { checkGoal(); return; }
    if (el.hasAttribute('data-pj-submit')) { submitToMentor(); return; }
    if (el.hasAttribute('data-pj-confirm-submit')) { confirmSubmit(); return; }
    if (el.hasAttribute('data-pj-goto')) { const st = el.getAttribute('data-pj-goto'); modal.close(); if (st === 'main') { screen = 'edit'; } else { stage = st; screen = 'edit'; } renderProjectStudio(); return; }
    if (el.hasAttribute('data-pj-export-pdf')) { exportPdf(); return; }
    if (el.hasAttribute('data-pj-export-doc')) { exportDoc(); return; }
    if (el.hasAttribute('data-pj-save-dev') && p) { persist(); showToast('Проект сохранён в Моих разработках'); return; }
    if (el.hasAttribute('data-pj-review-accept')) { reviewResult(true); return; }
    if (el.hasAttribute('data-pj-review-rework')) { reviewResult(false); return; }
  }, true);

  document.addEventListener('input', function (event) {
    const el = event.target.closest('[data-pj-field]');
    if (!el) return;
    const p = current(); if (!p) return;
    setPath(p, el.getAttribute('data-pj-field'), el.value);
    p.updatedAt = Date.now();
    if (p.status === 'draft') p.status = 'dev';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { persist(); updateProgressUI(p); updateBudgetUI(p); }, 600);
  });

  /* ================= БЛОК «МОИ РАЗРАБОТКИ» НА СТРАНИЦЕ МАСТЕРСКОЙ ================= */
  window.openStudioProject = function (id) {
    const p = projects().find(x => x.id === id);
    currentId = id; stage = 'problem';
    screen = (p && p.status === 'review' && !state.isAdmin) ? 'preview' : 'edit';
    renderProjectStudio();
  };
  window.openStudioDevelopments = function () { screen = 'developments'; renderProjectStudio(); };

  function wsMiniCard(p) {
    const pct = p._kind === 'idea' ? (window.ideaProgress ? window.ideaProgress(p) : 0) : progress(p);
    const label = (p._kind === 'idea' && window.IDEA_STATUS_LABEL && window.IDEA_STATUS_LABEL[p.status]) || STATUS_LABEL[p.status] || p.status;
    return `<button class="wsd-card" data-wsd-open="${p.id}" data-wsd-kind="${p._kind || 'project'}">
      <span class="wsd-card-top"><i class="wsd-kind">${p._kind === 'idea' ? 'Идея' : 'Проект'}</i><b>${esc(p.title) || (p._kind === 'idea' ? 'Идея без названия' : 'Проект без названия')}</b><i class="pj-status st-${p.status}">${label}</i></span>
      <small>${esc(p.direction) || (p._kind === 'idea' ? 'Направление не выбрано' : '')} · ${fmtDate(p.updatedAt)}</small>
      <span class="wsd-progress"><i><span style="width:${pct}%"></span></i><em>${pct}%</em></span>
    </button>`;
  }

  function buildWorkshopBlock() {
    const list = projects().slice().sort((a, b) => b.updatedAt - a.updatedAt);
    const section = document.createElement('section');
    section.className = 'ws-dev-block';
    if (!list.length) {
      section.innerHTML = `<header><h2>${iconSvg('book')} Мои разработки</h2><span class="wsd-count">0 проектов</span></header>
        <div class="wsd-empty"><p>Пока здесь пусто — собери первый проект в конструкторе.</p><button class="pj-btn primary" data-pj-new>${iconSvg('rocket')} Создать проект</button></div>`;
      return section;
    }
    const drafts = list.filter(p => ['draft', 'dev', 'rework'].includes(p.status));
    const sent = list.filter(p => p.status === 'review' || p.status === 'moderation');
    const done = list.filter(p => ['accepted', 'published'].includes(p.status));
    const col = (title, items, emptyText) => `<div class="wsd-col"><h3>${title} <span>${items.length}</span></h3>${items.length ? items.map(wsMiniCard).join('') : `<p class="wsd-none">${emptyText}</p>`}</div>`;
    section.innerHTML = `<header><h2>${iconSvg('book')} Мои разработки</h2><span class="wsd-count">${list.length} ${plural(list.length)}</span><button class="pj-btn small ghost" data-wsd-all>Все разработки →</button></header>
      <div class="wsd-grid">
        ${col('Черновики', drafts, 'Незавершённых проектов нет')}
        ${col('Направлены наставнику', sent, 'Ничего не отправлено')}
        ${col('Готовые', done, 'Принятых проектов пока нет')}
      </div>`;
    return section;
  }

  function plural(n) { const m = n % 10, h = n % 100; if (m === 1 && h !== 11) return 'проект'; if (m >= 2 && m <= 4 && (h < 12 || h > 14)) return 'проекта'; return 'проектов'; }

  const wsObserver = new MutationObserver(() => {
    const grid = document.querySelector('#appContent .constructor-grid');
    if (!grid || document.querySelector('.ws-dev-block')) return;
    grid.after(buildWorkshopBlock());
  });
  wsObserver.observe(document.getElementById('appContent'), { childList: true, subtree: false });

  document.addEventListener('click', function (event) {
    const open = event.target.closest('[data-wsd-open]');
    if (open) { const kind = open.getAttribute('data-wsd-kind'); const id = open.getAttribute('data-wsd-open'); if (kind === 'idea' && window.openIdeaStudio) window.openIdeaStudio(id); else window.openStudioProject(id); return; }
    const all = event.target.closest('[data-wsd-all]');
    if (all) { window.openStudioDevelopments(); }
  });
})();
