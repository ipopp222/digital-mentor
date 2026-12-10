/* ============================================================
   Конструктор мероприятий — модуль «Мастерской»
   Выбор направления → 6 этапов → паспорт + ИИ-панель Искорика.
   Автосохранение, смета с автосуммой, отправка наставнику,
   экспорт Word/PDF/сценарий.
   ============================================================ */
(function () {
  'use strict';

  const DIRECTIONS = [
    { id: 'patriotic', title: 'Патриотическое', desc: 'Историческая память, гражданская ответственность, патриотические акции.', icon: 'flag', tone: '#8b45e9' },
    { id: 'volunteer', title: 'Добровольческое', desc: 'Волонтёрские акции, социальная помощь, экологические инициативы.', icon: 'users', tone: '#00bfc5' },
    { id: 'cultural', title: 'Культурно-досуговое', desc: 'Фестивали, праздники, молодёжные встречи.', icon: 'spark', tone: '#a45af1' },
    { id: 'creative', title: 'Творческое', desc: 'Конкурсы, мастер-классы, выставки, творческие лаборатории.', icon: 'bulb', tone: '#ff9800' },
    { id: 'sport', title: 'Спортивное', desc: 'Соревнования, турниры, спортивные фестивали.', icon: 'trophy', tone: '#0d97a1' },
    { id: 'preventive', title: 'Профилактическое', desc: 'Профилактические акции, просветительские встречи, тренинги.', icon: 'calendarCheck', tone: '#5b2ea6' }
  ];
  const FORMATS = ['Очно', 'Онлайн', 'Смешанный'];
  const STAGES = [
    { id: 'main', num: '01', title: 'Основная информация', next: 'Цель и задачи' },
    { id: 'goals', num: '02', title: 'Цель и задачи', next: 'Программа' },
    { id: 'program', num: '03', title: 'Программа и сценарий', next: 'Организация' },
    { id: 'org', num: '04', title: 'Организация', next: 'Смета' },
    { id: 'budget', num: '05', title: 'Смета', next: 'Результаты' },
    { id: 'results', num: '06', title: 'Результаты', next: null }
  ];
  const STATUS_LABEL = { draft: 'Черновик', dev: 'В разработке', review: 'На проверке', rework: 'Требует доработки', accepted: 'Принят наставником' };
  const STAGE_HINTS = {
    main: 'Название — короткое и живое: его будут видеть в афише. Формат влияет на площадку и оборудование: онлайн — ссылка и модератор, очно — адрес и рассадка.',
    goals: 'Цель — одно измеримое изменение: кто, сколько, что получат. Задач — от двух до пяти, каждая начинается с глагола: провести, обучить, вовлечь.',
    program: 'Тайминг — скелет мероприятия. Двигайте блоки стрелками, пока логика не станет плавной: сбор → активность → перерыв → активность → итог.',
    org: 'Команда — минимум два человека: ведущий и технический организатор. Пропишите риски честно: каждый должен иметь план Б.',
    budget: 'Вписывайте реальные рыночные цены. Сумма считается сама. То, что даёт партнёр, фиксируйте как «Партнёрский вклад».',
    results: 'Результат — это изменение участника, а не «проведено мероприятие». Как поймёте, что всё получилось? Запишите способ проверки.'
  };

  let screen = 'directions';
  let currentId = null;
  let stage = 'main';
  let saveTimer = null;

  const esc = s => escapeHtml(String(s ?? ''));
  const fmtMoney = n => (Number(n) || 0).toLocaleString('ru-RU') + ' ₽';
  const fmtDate = ts => new Date(ts).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const uid = () => 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function drafts() { if (!Array.isArray(state.eventDrafts)) state.eventDrafts = []; return state.eventDrafts; }
  function current() { return drafts().find(e => e.id === currentId) || null; }
  function dirInfo(id) { return DIRECTIONS.find(d => d.id === id) || DIRECTIONS[0]; }

  function persist() {
    saveState();
    const el = document.getElementById('evSavedAt');
    if (el) el.textContent = 'Сохранено в ' + new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  }

  function blankEvent(direction) {
    return {
      id: uid(), direction,
      main: { title: '', format: 'Очно', date: '', time: '', place: '', audience: '', count: '' },
      goals: { goal: '', tasks: ['', '', ''], effect: '' },
      program: [],
      org: { team: '', duties: '', partners: '', equipment: '', venue: '', info: '', risks: '' },
      budget: { items: [] },
      results: { count: '', metrics: [{ name: '', value: '' }], quality: '', evaluation: '' },
      status: 'draft', mentorComment: '', history: [],
      createdAt: Date.now(), updatedAt: Date.now()
    };
  }

  function stageDone(ev, id) {
    if (id === 'main') return Boolean(ev.main.title.trim() && ev.main.date);
    if (id === 'goals') return Boolean(ev.goals.goal.trim() && ev.goals.tasks.some(t => t.trim()));
    if (id === 'program') return ev.program.some(b => (b.title || '').trim());
    if (id === 'org') return Boolean(ev.org.team.trim() || ev.org.equipment.trim());
    if (id === 'budget') return ev.budget.items.some(i => (i.name || '').trim() && Number(i.price) > 0);
    if (id === 'results') return Boolean(ev.results.quality.trim());
    return false;
  }
  function progress(ev) { return Math.round(STAGES.filter(s => stageDone(ev, s.id)).length / STAGES.length * 100); }

  function missingRequired(ev) {
    const missing = [];
    if (!ev.main.title.trim()) missing.push({ stage: 'main', label: 'Название мероприятия' });
    if (!ev.main.date) missing.push({ stage: 'main', label: 'Дата проведения' });
    if (!ev.main.place.trim()) missing.push({ stage: 'main', label: 'Место проведения' });
    if (!ev.goals.goal.trim()) missing.push({ stage: 'goals', label: 'Цель мероприятия' });
    if (!ev.goals.tasks.some(t => t.trim())) missing.push({ stage: 'goals', label: 'Хотя бы одна задача' });
    if (!ev.program.some(b => (b.title || '').trim())) missing.push({ stage: 'program', label: 'Хотя бы один блок программы' });
    if (!ev.org.team.trim()) missing.push({ stage: 'org', label: 'Команда организаторов' });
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
  function logHistory(ev, text) { ev.history = ev.history || []; ev.history.push({ at: Date.now(), text }); }

  function updateProgressUI(ev) {
    const pct = document.getElementById('evPercent');
    if (pct) pct.textContent = progress(ev) + '%';
    const bar = document.querySelector('#evProgressBar span');
    if (bar) bar.style.width = progress(ev) + '%';
    document.querySelectorAll('#evStepper [data-ev-stage]').forEach(btn => {
      btn.classList.toggle('done', stageDone(ev, btn.dataset.evStage));
      btn.classList.toggle('active', btn.dataset.evStage === stage);
    });
  }
  function updateBudgetUI(ev) {
    ev.budget.items.forEach((item, i) => {
      const cell = document.getElementById('evSum' + i);
      if (cell) cell.textContent = fmtMoney((Number(item.qty) || 0) * (Number(item.price) || 0));
    });
    const total = ev.budget.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
    const t = document.getElementById('evTotal'); if (t) t.textContent = fmtMoney(total);
  }

  /* ================= ЭКРАНЫ ================= */
  window.openEventStudio = function () {
    document.body.dataset.pageview = 'workshop';
    screen = 'directions';
    render();
  };
  function render() {
    if (screen === 'edit') return renderEditor();
    if (screen === 'preview') return renderPreview();
    if (screen === 'list') return renderList();
    return renderDirections();
  }

  function renderDirections() {
    const list = drafts().slice().sort((a, b) => b.updatedAt - a.updatedAt);
    const unfinished = list.find(e => ['draft', 'dev', 'rework'].includes(e.status));
    content.innerHTML = `<div class="ev-wrap">
      <button class="pj-back" data-ev-backshop>← Мастерская</button>
      <h1 class="pj-title">Конструктор мероприятий</h1>
      <p class="pj-sub">Выбери направление — и мы проведём тебя через шесть этапов подготовки.</p>
      ${unfinished ? `<button class="pj-continue" data-ev-open="${unfinished.id}"><span class="pj-continue-icon">${iconSvg('eventSolid')}</span><span class="pj-continue-main"><b>Продолжить разработку</b><small>${esc(unfinished.main.title) || 'Мероприятие без названия'} · обновлено ${fmtDate(unfinished.updatedAt)}</small></span><span class="pj-continue-progress"><i><span style="width:${progress(unfinished)}%"></span></i><b>${progress(unfinished)}%</b></span></button>` : ''}
      <div class="ev-dir-grid">${DIRECTIONS.map(d => `<button class="ev-dir" data-ev-dir="${d.id}" style="--dir-tone:${d.tone}"><span class="ev-dir-icon">${iconSvg(d.icon)}</span><b>${d.title}</b><small>${d.desc}</small></button>`).join('')}</div>
      ${list.length ? `<div class="ev-list-link"><button class="pj-btn ghost" data-ev-list>${iconSvg('book')} Мои мероприятия · ${list.length}</button></div>` : ''}
    </div>`;
  }

  function renderList() {
    const list = drafts().slice().sort((a, b) => b.updatedAt - a.updatedAt);
    content.innerHTML = `<div class="ev-wrap">
      <button class="pj-back" data-ev-dirs>← Выбор направления</button>
      <h1 class="pj-title">Мои мероприятия</h1>
      <p class="pj-sub">${list.length ? list.length + ' сохранено' : 'Здесь появятся твои мероприятия'}</p>
      <div class="pj-dev-grid">${list.map(ev => { const pct = progress(ev); const d = dirInfo(ev.direction); return `<article class="pj-dev-card"><div class="pj-dev-head"><b>${esc(ev.main.title) || 'Мероприятие без названия'}</b><i class="pj-status st-${ev.status}">${STATUS_LABEL[ev.status]}</i></div><small>${d.title} · ${ev.main.date || 'дата не назначена'} · ${fmtDate(ev.updatedAt)}</small><div class="pj-dev-progress"><i><span style="width:${pct}%"></span></i><span>${pct}%</span></div><div class="pj-dev-actions"><button class="pj-btn small primary" data-ev-open="${ev.id}">Открыть</button><button class="pj-btn small ghost" data-ev-dup="${ev.id}">Копия</button><button class="pj-btn small danger" data-ev-del="${ev.id}">Удалить</button></div></article>`; }).join('') || '<p class="pj-empty-note">Пока пусто — выбери направление и создай первое мероприятие.</p>'}</div>
    </div>`;
  }

  /* ================= РЕДАКТОР ================= */
  function renderEditor() {
    const ev = current();
    if (!ev) { screen = 'directions'; return render(); }
    const sMeta = STAGES.find(s => s.id === stage);
    const d = dirInfo(ev.direction);
    content.innerHTML = `<div class="ev-wrap ev-editor-scope">
      <div class="pj-editor-top">
        <button class="pj-back" data-ev-dirs>← Направления</button>
        <div class="pj-editor-fields">
          <div class="pj-meta-row"><span class="ev-dir-chip" style="--dir-tone:${d.tone}">${d.title}</span><span class="pj-saved" id="evSavedAt"></span><span class="pj-percent"><i id="evProgressBar"><span style="width:${progress(ev)}%"></span></i><b id="evPercent">${progress(ev)}%</b></span></div>
        </div>
      </div>
      ${ev.status === 'rework' && ev.mentorComment ? `<div class="pj-rework-banner"><b>Мероприятие возвращено на доработку.</b> Комментарий наставника: ${esc(ev.mentorComment)}</div>` : ''}
      <nav class="pj-stepper ev-stepper" id="evStepper">${STAGES.map(s => `<button class="${stageDone(ev, s.id) ? 'done' : ''} ${stage === s.id ? 'active' : ''}" data-ev-stage="${s.id}"><i>${stageDone(ev, s.id) ? '✓' : s.num}</i><span>${s.title.split(' ')[0]}</span></button>`).join('')}</nav>
      <section class="pj-stage">
        <div class="pj-stage-head"><div><h2>${sMeta.title}</h2><p>${STAGE_HINTS[stage]}</p></div><button class="ev-ai-btn" data-ev-ai>${iconSvg('spark')} Помочь с ИИ</button></div>
        ${stageBody(ev, stage)}
        <div class="pj-stage-actions">
          <button class="pj-btn ghost" data-ev-save>Сохранить черновик</button>
          ${sMeta.next ? `<button class="pj-btn primary" data-ev-next>Далее: ${sMeta.next} →</button>` : `<button class="pj-btn primary" data-ev-preview>Посмотреть мероприятие →</button>`}
        </div>
      </section>
      <aside class="ev-ai-panel" id="evAiPanel" hidden>
        <header><img src="assets/iskorik/iskorik-workshop.gif" alt="Искорик"><div><b>Искорик</b><small>ИИ-помощник мероприятия</small></div><button data-ev-ai-close aria-label="Закрыть">×</button></header>
        <div class="ev-ai-cmds">${[['ideas', 'Придумать идею'], ['goal', 'Сформулировать цель'], ['activities', 'Предложить активности'], ['scenario', 'Создать сценарий'], ['budget', 'Помочь со сметой'], ['check', 'Проверить мероприятие'], ['fun', 'Сделать интереснее']].map(([k, t]) => `<button data-ev-cmd="${k}">${t}</button>`).join('')}</div>
        <div class="ev-ai-out" id="evAiOut"><p class="ev-ai-hint">Выбери команду или напиши свой запрос. Я учту направление «${d.title}» и уже заполненные поля.</p></div>
        <form class="ev-ai-form" id="evAiForm"><input id="evAiInput" placeholder="Напиши запрос…" autocomplete="off" maxlength="500"><button type="submit" aria-label="Отправить">↑</button></form>
      </aside>
    </div>`;
    updateProgressUI(ev);
    updateBudgetUI(ev);
  }

  function fieldText(label, hint, field, value, ph) {
    return `<label class="pj-field"><span class="pj-label">${label}</span><input data-ev-field="${field}" value="${esc(value)}" placeholder="${esc(ph || '')}">${hint ? `<small>${hint}</small>` : ''}</label>`;
  }
  function fieldArea(label, hint, field, value, ph) {
    return `<label class="pj-field"><span class="pj-label">${label}</span><textarea data-ev-field="${field}" rows="4" placeholder="${esc(ph || '')}">${esc(value)}</textarea>${hint ? `<small>${hint}</small>` : ''}</label>`;
  }

  function stageBody(ev, id) {
    if (id === 'main') return `<div class="pj-grid-2">
      ${fieldText('Название мероприятия', '', 'main.title', ev.main.title, 'Например: «Молодёжь меняет двор»')}
      <label class="pj-field"><span class="pj-label">Формат проведения</span><select data-ev-field="main.format">${FORMATS.map(f => `<option ${ev.main.format === f ? 'selected' : ''}>${f}</option>`).join('')}</select></label>
      <label class="pj-field"><span class="pj-label">Дата</span><input type="date" data-ev-field="main.date" value="${esc(ev.main.date)}"></label>
      ${fieldText('Время начала', '', 'main.time', ev.main.time, 'Например: 15:00')}
      ${fieldText('Место проведения', '', 'main.place', ev.main.place, 'Адрес / площадка / ссылка')}
      ${fieldText('Целевая аудитория', 'Кто участники: возраст, интересы', 'main.audience', ev.main.audience, 'Например: молодёжь 14–25 лет')}
      ${fieldText('Планируемое количество участников', '', 'main.count', ev.main.count, 'Например: 80 человек')}
    </div>`;

    if (id === 'goals') return `<div class="pj-grid">
      ${fieldArea('Цель мероприятия', 'Одно измеримое изменение: кто, сколько, что получат.', 'goals.goal', ev.goals.goal, 'Например: вовлечь 80 молодых жителей района в…')}
      <div class="pj-field"><span class="pj-label">Основные задачи (2–5)</span>${ev.goals.tasks.map((t, i) => `<span class="pj-rowline"><input data-ev-field="goals.tasks.${i}" value="${esc(t)}" placeholder="Задача ${i + 1}: провести, обучить, вовлечь…"><button class="pj-rowdel" data-ev-delrow="goals.tasks.${i}" aria-label="Удалить задачу">×</button></span>`).join('')}<button class="pj-btn small ghost" data-ev-add="task">+ Добавить задачу</button></div>
      ${fieldArea('Ожидаемый эффект для участников', 'Что участники унесут с собой: знание, навык, знакомство, впечатление.', 'goals.effect', ev.goals.effect, 'Например: участники узнают о… и смогут…')}
    </div>`;

    if (id === 'program') return `<div class="pj-field"><span class="pj-label">Тайминг мероприятия</span>
      ${ev.program.map((b, i) => `<article class="pj-event ev-block">
        <div class="pj-event-head"><b>Блок ${i + 1}</b><span class="pj-event-tools"><button data-ev-move="program.${i}|-1" ${i === 0 ? 'disabled' : ''} aria-label="Выше">↑</button><button data-ev-move="program.${i}|1" ${i === ev.program.length - 1 ? 'disabled' : ''} aria-label="Ниже">↓</button><button class="pj-rowdel" data-ev-delrow="program.${i}" aria-label="Удалить блок">×</button></span></div>
        <div class="pj-grid-2">
          <label class="pj-field"><span class="pj-label">Начало</span><input type="time" data-ev-field="program.${i}.start" value="${esc(b.start)}"></label>
          <label class="pj-field"><span class="pj-label">Окончание</span><input type="time" data-ev-field="program.${i}.end" value="${esc(b.end)}"></label>
        </div>
        <input data-ev-field="program.${i}.title" value="${esc(b.title)}" placeholder="Название активности: сбор, квест, мастер-класс…">
        <textarea data-ev-field="program.${i}.desc" rows="2" placeholder="Что происходит в этом блоке">${esc(b.desc)}</textarea>
        <div class="pj-grid-2">
          <input data-ev-field="program.${i}.responsible" value="${esc(b.responsible)}" placeholder="Ответственный">
          <input data-ev-field="program.${i}.materials" value="${esc(b.materials)}" placeholder="Материалы: реквизит, колонка, бейджи…">
        </div>
      </article>`).join('') || '<p class="pj-empty-note">Блоков программы пока нет — добавьте первый или попросите Искорика создать сценарий.</p>'}
      <button class="pj-btn ghost" data-ev-add="block">+ Добавить блок программы</button></div>`;

    if (id === 'org') return `<div class="pj-grid">
      ${fieldArea('Команда организаторов', 'Кто в команде: роли и имена.', 'org.team', ev.org.team, 'Например: Иванова А. — координатор, Петров Д. — ведущий…')}
      ${fieldArea('Распределение обязанностей', 'Кто за что отвечает в день мероприятия.', 'org.duties', ev.org.duties, 'Регистрация — …, техника — …, фото — …')}
      ${fieldArea('Партнёры', 'Организации и люди, которые помогают.', 'org.partners', ev.org.partners, 'Например: Дом молодёжи — площадка, волонтёры МГУ — регистрация…')}
      <div class="pj-grid-2">
        ${fieldText('Оборудование', 'Что нужно из техники и реквизита.', 'org.equipment', ev.org.equipment, 'Колонка, микрофон, проектор, флипчарт…')}
        ${fieldText('Площадка', 'Особенности площадки: вход, зоны, мощность.', 'org.venue', ev.org.venue, 'Например: актовый зал на 120 мест, 2 входа…')}
      </div>
      ${fieldArea('Информационное сопровождение', 'Анонсы, афиши, соцсети, регистрация участников.', 'org.info', ev.org.info, 'Афиша с …, посты ВК, форма регистрации…')}
      ${fieldArea('Организационные риски', 'Что может пойти не так и план Б.', 'org.risks', ev.org.risks, 'Например: дождь → перенос в зал; опоздание ведущего → …')}
    </div>`;

    if (id === 'budget') {
      const total = ev.budget.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
      return `<div class="pj-field"><span class="pj-label">Смета мероприятия</span>
        <div class="pj-budget-scroll"><table class="pj-budget ev-budget"><thead><tr><th>Наименование расхода</th><th>Кол-во</th><th>Цена, ₽</th><th>Сумма, ₽</th><th></th></tr></thead>
        <tbody>${ev.budget.items.map((it, i) => `<tr>
          <td><input data-ev-field="budget.items.${i}.name" value="${esc(it.name)}" placeholder="Например: полиграфия"></td>
          <td><input type="number" min="0" data-ev-field="budget.items.${i}.qty" value="${esc(it.qty)}" placeholder="0"></td>
          <td><input type="number" min="0" step="0.01" data-ev-field="budget.items.${i}.price" value="${esc(it.price)}" placeholder="0"></td>
          <td class="pj-sum" id="evSum${i}">${fmtMoney((Number(it.qty) || 0) * (Number(it.price) || 0))}</td>
          <td><button class="pj-rowdel" data-ev-delrow="budget.items.${i}" aria-label="Удалить расход">×</button></td>
        </tr>`).join('')}</tbody></table></div>
        <button class="pj-btn ghost" data-ev-add="budget">+ Добавить расход</button>
        <div class="pj-budget-total"><div><span>Общий бюджет</span><b id="evTotal">${fmtMoney(total)}</b></div></div>
      </div>`;
    }

    return `<div class="pj-grid">
      ${fieldText('Количество участников', 'Ожидаемое или плановое число.', 'results.count', ev.results.count, 'Например: 80 человек')}
      <div class="pj-field"><span class="pj-label">Количественные показатели</span>${ev.results.metrics.map((m, i) => `<span class="pj-rowline"><input data-ev-field="results.metrics.${i}.name" value="${esc(m.name)}" placeholder="Показатель: охват, публикации…"><input data-ev-field="results.metrics.${i}.value" value="${esc(m.value)}" placeholder="Значение: 80 человек, 5 постов…"><button class="pj-rowdel" data-ev-delrow="results.metrics.${i}" aria-label="Удалить">×</button></span>`).join('')}<button class="pj-btn small ghost" data-ev-add="metric">+ Добавить показатель</button></div>
      ${fieldArea('Качественные результаты', 'Какие изменения произойдут у участников.', 'results.quality', ev.results.quality, 'Например: участники познакомятся с…, узнают о…')}
      ${fieldArea('Способы оценки эффективности', 'Как поймёте, что мероприятие удалось.', 'results.evaluation', ev.results.evaluation, 'Анкетирование, подсчёт участников, обратная связь…')}
    </div>`;
  }

  /* ================= ПАСПОРТ ================= */
  function row(label, value) { return `<div class="pj-pas-row"><span>${label}</span><b>${value ? esc(value) : '—'}</b></div>`; }

  function renderPreview() {
    const ev = current();
    if (!ev) { screen = 'directions'; return render(); }
    const d = dirInfo(ev.direction);
    const total = ev.budget.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
    const isReviewer = state.isAdmin && ['review', 'rework'].includes(ev.status);
    content.innerHTML = `<div class="ev-wrap">
      <div class="pj-preview-top"><button class="pj-back" data-ev-editstage>← Редактировать</button><span class="pj-status st-${ev.status}">${STATUS_LABEL[ev.status]}</span></div>
      <div class="pj-passport">
        <header><div><h1>${esc(ev.main.title) || 'Мероприятие без названия'}</h1><p>${d.title} · ${esc(ev.main.format)} · ${esc(ev.main.date) || 'дата не назначена'} ${esc(ev.main.time)} · ${esc(ev.main.place)}</p></div>
        <div class="pj-passport-meta"><div><span>Заполнение</span><b>${progress(ev)}%</b></div><div><span>Бюджет</span><b>${fmtMoney(total)}</b></div><div><span>Участников</span><b>${esc(ev.main.count) || '—'}</b></div></div></header>
        ${ev.status === 'rework' && ev.mentorComment ? `<div class="pj-rework-banner"><b>Комментарий наставника:</b> ${esc(ev.mentorComment)}</div>` : ''}
        <section><h2>01 · Основная информация</h2>${row('Название', ev.main.title)}${row('Направление', d.title)}${row('Формат', ev.main.format)}${row('Дата и время', `${ev.main.date} ${ev.main.time}`)}${row('Место', ev.main.place)}${row('Аудитория', ev.main.audience)}${row('Количество участников', ev.main.count)}</section>
        <section><h2>02 · Цель и задачи</h2>${row('Цель', ev.goals.goal)}${ev.goals.tasks.filter(t => t.trim()).map((t, i) => row('Задача ' + (i + 1), t)).join('')}${row('Ожидаемый эффект', ev.goals.effect)}</section>
        <section><h2>03 · Программа и сценарий</h2>${ev.program.filter(b => (b.title || '').trim()).map(b => `<div class="pj-pas-event"><b>${esc(b.start) || '?'} — ${esc(b.end) || '?'} · ${esc(b.title)}</b><small>Ответственный: ${esc(b.responsible) || '—'} · Материалы: ${esc(b.materials) || '—'}</small><p>${esc(b.desc)}</p></div>`).join('') || '<p class="pj-empty-note">Программа не заполнена.</p>'}</section>
        <section><h2>04 · Организация</h2>${row('Команда', ev.org.team)}${row('Обязанности', ev.org.duties)}${row('Партнёры', ev.org.partners)}${row('Оборудование', ev.org.equipment)}${row('Площадка', ev.org.venue)}${row('Инфосопровождение', ev.org.info)}${row('Риски', ev.org.risks)}</section>
        <section><h2>05 · Смета</h2><table class="pj-pass-budget"><thead><tr><th>Расход</th><th>Кол-во</th><th>Цена</th><th>Сумма</th></tr></thead><tbody>${ev.budget.items.map(it => `<tr><td>${esc(it.name)}</td><td>${esc(it.qty)}</td><td>${fmtMoney(it.price)}</td><td>${fmtMoney((Number(it.qty) || 0) * (Number(it.price) || 0))}</td></tr>`).join('')}</tbody></table>${row('Общий бюджет', fmtMoney(total))}</section>
        <section><h2>06 · Результаты</h2>${row('Количество участников', ev.results.count)}${ev.results.metrics.filter(m => m.name.trim()).map(m => row(m.name, m.value)).join('')}${row('Качественные результаты', ev.results.quality)}${row('Оценка эффективности', ev.results.evaluation)}</section>
        ${ev.history?.length ? `<section><h2>История</h2>${ev.history.map(h => `<div class="pj-pas-row"><span>${fmtDate(h.at)}</span><b>${esc(h.text)}</b></div>`).join('')}</section>` : ''}
      </div>
      <div class="pj-preview-actions">
        <button class="pj-btn ghost" data-ev-savedev>${iconSvg('book')} Сохранить в Мои разработки</button>
        ${!isReviewer ? `<button class="pj-btn primary" data-ev-submit>${iconSvg('mentor')} Отправить наставнику</button>` : ''}
        <button class="pj-btn ghost" data-ev-export-scenario>Скачать сценарий</button>
        <button class="pj-btn ghost" data-ev-export-doc>Скачать Word</button>
        <button class="pj-btn ghost" data-ev-export-pdf>Скачать PDF</button>
      </div>
      ${isReviewer ? `<section class="pj-review-box"><h2>Проверка мероприятия</h2><label class="pj-field"><span class="pj-label">Общий комментарий</span><textarea id="evReviewComment" rows="2" placeholder="Комментарий для автора">${esc(ev.mentorComment)}</textarea></label>
        <div class="pj-stage-actions"><button class="pj-btn danger" data-ev-review-rework>Вернуть на доработку</button><button class="pj-btn primary" data-ev-review-accept>Принять</button></div></section>` : ''}
    </div>`;
  }

  /* ================= ЭКСПОРТ ================= */
  function passportHtml(ev) {
    const d = dirInfo(ev.direction);
    const total = ev.budget.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
    const R = (l, v) => `<tr><td style="padding:6px 10px;border:1px solid #d9cdf0;color:#5f5573;width:30%">${l}</td><td style="padding:6px 10px;border:1px solid #d9cdf0;font-weight:600">${v ? escapeHtml(String(v)) : '—'}</td></tr>`;
    return `<div style="font-family:Rubik,Arial,sans-serif;color:#1d1430;max-width:820px;margin:auto">
      <h1 style="font-size:24px;margin:0 0 4px">${escapeHtml(ev.main.title) || 'Мероприятие без названия'}</h1>
      <p style="margin:0 0 14px;color:#6a5a86">${d.title} · ${escapeHtml(ev.main.format)} · ${escapeHtml(ev.main.date)} ${escapeHtml(ev.main.time)} · ${escapeHtml(ev.main.place)}</p>
      <h2 style="font-size:16px;border-bottom:2px solid #7a45c8;padding-bottom:3px">01 · Основная информация</h2><table style="border-collapse:collapse;width:100%;font-size:13px">${R('Аудитория', ev.main.audience)}${R('Участников (план)', ev.main.count)}</table>
      <h2 style="font-size:16px;border-bottom:2px solid #7a45c8;padding-bottom:3px">02 · Цель и задачи</h2><table style="border-collapse:collapse;width:100%;font-size:13px">${R('Цель', ev.goals.goal)}${ev.goals.tasks.filter(t => t.trim()).map((t, i) => R('Задача ' + (i + 1), t)).join('')}${R('Ожидаемый эффект', ev.goals.effect)}</table>
      <h2 style="font-size:16px;border-bottom:2px solid #7a45c8;padding-bottom:3px">03 · Программа</h2><table style="border-collapse:collapse;width:100%;font-size:13px">${ev.program.filter(b => (b.title || '').trim()).map(b => R(`${b.start || '?'}–${b.end || '?'} · ${b.title}`, `Ответственный: ${b.responsible || '—'}. Материалы: ${b.materials || '—'}. ${b.desc || ''}`)).join('')}</table>
      <h2 style="font-size:16px;border-bottom:2px solid #7a45c8;padding-bottom:3px">04 · Организация</h2><table style="border-collapse:collapse;width:100%;font-size:13px">${R('Команда', ev.org.team)}${R('Обязанности', ev.org.duties)}${R('Партнёры', ev.org.partners)}${R('Оборудование', ev.org.equipment)}${R('Площадка', ev.org.venue)}${R('Инфосопровождение', ev.org.info)}${R('Риски', ev.org.risks)}</table>
      <h2 style="font-size:16px;border-bottom:2px solid #7a45c8;padding-bottom:3px">05 · Смета</h2><table style="border-collapse:collapse;width:100%;font-size:13px">${ev.budget.items.map(it => R(it.name, `${it.qty} × ${fmtMoney(it.price)} = ${fmtMoney((Number(it.qty) || 0) * (Number(it.price) || 0))}`)).join('')}${R('Общий бюджет', fmtMoney(total))}</table>
      <h2 style="font-size:16px;border-bottom:2px solid #7a45c8;padding-bottom:3px">06 · Результаты</h2><table style="border-collapse:collapse;width:100%;font-size:13px">${R('Участников', ev.results.count)}${ev.results.metrics.filter(m => m.name.trim()).map(m => R(m.name, m.value)).join('')}${R('Качественные результаты', ev.results.quality)}${R('Оценка эффективности', ev.results.evaluation)}</table>
      <p style="margin-top:16px;color:#8a7fa5;font-size:12px">Подготовлено в «Цифровом наставнике» · ${new Date().toLocaleDateString('ru-RU')}</p>
    </div>`;
  }
  function scenarioHtml(ev) {
    const R = (l, v) => `<tr><td style="padding:6px 10px;border:1px solid #d9cdf0;width:22%">${l}</td><td style="padding:6px 10px;border:1px solid #d9cdf0">${v ? escapeHtml(String(v)) : '—'}</td></tr>`;
    return `<div style="font-family:Rubik,Arial,sans-serif;max-width:760px;margin:auto"><h1 style="font-size:22px">Сценарий мероприятия «${escapeHtml(ev.main.title)}»</h1>
      <p style="color:#6a5a86">${escapeHtml(ev.main.date)} ${escapeHtml(ev.main.time)} · ${escapeHtml(ev.main.place)} · ведущий: ${escapeHtml(ev.org.team || '—')}</p>
      <table style="border-collapse:collapse;width:100%;font-size:13px">${ev.program.filter(b => (b.title || '').trim()).map(b => R(`${b.start || '?'} – ${b.end || '?'}<br><b>${escapeHtml(b.title)}</b>`, `${escapeHtml(b.desc || '')}<br><i>Ответственный: ${escapeHtml(b.responsible || '—')}. Материалы: ${escapeHtml(b.materials || '—')}.</i>`)).join('')}</table>
      <p style="margin-top:14px;color:#8a7fa5;font-size:12px">Подготовлено в «Цифровом наставнике»</p></div>`;
  }
  function exportPdf() {
    const ev = current(); if (!ev) return;
    const w = window.open('', '_blank');
    if (!w) return showToast('Разрешите всплывающие окна для сохранения PDF');
    w.document.write('<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Паспорт мероприятия</title></head><body style="margin:24px">' + passportHtml(ev) + '<scr' + 'ipt>window.onload=function(){window.print()}<' + '/script></body></html>');
    w.document.close();
  }
  function exportDoc(kind) {
    const ev = current(); if (!ev) return;
    const html = kind === 'scenario' ? scenarioHtml(ev) : passportHtml(ev);
    const blob = new Blob(['<!doctype html><html lang="ru"><head><meta charset="utf-8"></head><body style="font-family:Arial">' + html + '</body></html>'], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = ((ev.main.title || 'мероприятие').replace(/[\\/:*?"<>|]/g, '_')) + (kind === 'scenario' ? '-сценарий' : '') + '.doc';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    showToast('Файл сохраняется');
  }

  /* ================= ИИ-ПОМОЩНИК ================= */
  const AI_IDEAS = {
    patriotic: [
      { name: '«Живая карта памяти»', text: 'Интерактивная экспозиция: участники отмечают на большой карте города места семейной и общей памяти, добавляя короткие истории. Финал — общая «карта поколений» и её передача в Дом молодёжи.' },
      { name: '«Письмо в 2045»', text: 'Творческая акция: молодые люди пишут письма будущим поколениям о своём городе и себе. Лучшие письма читают ветераны и депутаты молодёжного совета, капсула времени передаётся на хранение.' },
      { name: '«Маршрут одного дня»', text: 'Исторический квест по местам памяти города: команды проходят точки, выполняя мини-задания — расшифровать архивное фото, взять интервью у свидетеля, собрать таймлайн события.' }
    ],
    volunteer: [
      { name: '«Добро за час»', text: 'Серия коротких волонтёрских миссий по 60 минут: прибрать сквер, помочь приюту, разобрать библиотеку. Каждая миссия — с чек-листом и фотоотчётом, в конце дня — общий «стенд добрых дел».' },
      { name: '«Серебряное соединение»', text: 'Проект взаимопомощи: молодые волонтёры обучают пожилых людей смартфонам и видеосвязи, а те взамен делятся историями района. Финал — совместная цифровая выставка.' },
      { name: '«ЭкоДесант»', text: 'Экологическая акция с элементами квеста: команды собирают и сортируют мусор на территории, за каждую категорию получают факты об экологии города. Итог — арт-объект из переработанных материалов.' }
    ],
    cultural: [
      { name: '«Двор, который поёт»', text: 'Уличный фестиваль во дворе: живые выступления местных музыкантов, ярмарка handmade, фуд-корт от молодых предпринимателей и кинопоказ под открытым небом.' },
      { name: '«Ночь в музее. Молодёжная смена»', text: 'Вечерняя программа в музее или галерее: квест по экспозиции, лекция-спектакль, арт-станции и диджей-сет. Атмосфера «взрослого вечера» придумана специально для молодой аудитории.' },
      { name: '«Пикник идей»', text: 'Формат открытой встречи в парке: короткие выступления молодых инициатив, живые столы для обсуждения идей, спортивные зоны и волейбол. Никаких сцен и протокола — только живое общение.' }
    ],
    creative: [
      { name: '«Гаражная лаборатория»', text: 'Творческая лаборатория выходного дня: три мастерские на выбор — стрит-арт, аудиоподкаст, керамика. Каждая группа за день создаёт работу, вечером — открытая выставка и обсуждение.' },
      { name: '«Молодой голос»', text: 'Открытый конкурс молодых исполнителей и поэтов с живым жюри из местных деятелей культуры. Приз — запись трека в студии и участие в городском празднике.' },
      { name: '«48 часов истории»', text: 'Интенсив: команды за два дня создают короткий фильм, подкаст или фотопроект о своём городе. Финал — показ работ в кинозале Дома молодёжи с обсуждением.' }
    ],
    sport: [
      { name: '«Дворовая лига»', text: 'Уличный спортивный фестиваль: турниры по стритболу, волейболу и фристайлу с простыми правилами. Все желающие могут присоединиться к «открытой смене» без регистрации.' },
      { name: '«Старт вместе»', text: 'Лёгкий благотворительный забег: дистанции 2 и 5 км, участие свободное, каждый километр конвертируется в помощь детскому дому. Финиш — музыкальная сцена и ярмарка здоровья.' },
      { name: '«Битва площадок»', text: 'Серия турниров на разных спортплощадках города: каждая площадка — свой вид (баскетбол, теннис, воркаут). Очки суммируются, лучшая площадка получает обновление оборудования.' }
    ],
    preventive: [
      { name: '«Разговор без наставления»', text: 'Открытая встреча с психологом и молодыми волонтёрами-профилактиками в формате живого диалога без трибун: круглые столы по темам безопасности, вызовы и истории участников.' },
      { name: '«Кейс-кафе»', text: 'Интерактивный тренинг: команды разбирают реальные жизненные кейсы и ищут безопасные решения. Метод обсуждения делает тему живой и позволяет говорить откровенно.' },
      { name: '«Проверь себя»', text: 'Просветительская акция с интерактивными зонами: тесты, мифы и факты, беседы с врачом и юристом. Формат «города мастерских», где каждая зона — отдельная тема безопасности.' }
    ]
  };
  const AI_ACTIVITIES = {
    patriotic: ['Квиз «История рядом» с живым ведущим', 'Таймлайн-станция: собери события вместе', 'Интервью-сессия «Память семьи»', 'Фотовыставка «Город глазами молодёжи»', 'Мастерская бережной подачи историй'],
    volunteer: ['Быстрые волонтёрские миссии по 60 минут', 'Карта добрых дел города', 'Станция «Собери гуманитарный набор»', 'Обмен навыками: молодёжь и старшие', 'Эко-квиз с сортировкой на скорость'],
    cultural: ['Живой музыкальный подиум местных артистов', 'Ярмарка молодых мастеров', 'Кинопоказ под открытым небом', 'Инсталляция «Стена настроения»', 'Игровая зона: настолки и гигантские игры'],
    creative: ['Арт-станция стрит-арта на макетах', 'Подкаст-уголок: запиши эпизод за 20 минут', 'Живой аукцион идей', 'Фотозона с необычным светом', 'Скоростные мастер-классы по 30 минут'],
    sport: ['Открытая смена для всех желающих', 'Челлендж «Минимум на максимум»', 'Смешанные команды новичков и опытных', 'Спортивный квиз между играми', 'Зона разминки с тренером'],
    preventive: ['Круглые столы без трибуны', 'Кейс-разбор в малых группах', 'Зона «Мифы и факты» с тестами', 'Тихая комната с психологом', 'Викторина безопасности с призами']
  };
  const AI_FUN = ['Квиз-команда с живым ведущим вместо лекции', 'Тайный агент: задания через телефон', 'Обратная сцена: зрители задают тон', 'Мгновенные фотоотчёты с печатью на месте', 'Световая инсталляция от участников', 'Смена ролей: участники ведут блок'];
  const AI_BUDGET = {
    patriotic: ['Полиграфия: памятные листовки и ленты', 'Фотозона с символикой', 'Награды и благодарности', 'Звук: колонка и микрофон'],
    volunteer: ['Перчатки и мешки для уборки', 'Вода и перекус для волонтёров', 'Бейджи и флажки команд', 'Транспорт до точек акции'],
    cultural: ['Аренда звука и света', 'Сцена или подиум', 'Афиши и навигация', 'Фуд-корт: первые напитки'],
    creative: ['Материалы для мастерских', 'Звуковое оборудование', 'Печать работ участников', 'Призы и дипломы'],
    sport: ['Аренда площадки', 'Медицинское сопровождение', 'Вода для участников', 'Судейство и награды'],
    preventive: ['Полиграфия: памятки и буклеты', 'Работа специалистов', 'Кофе-брейк для участников', 'Награды активным']
  };

  let aiSuggestions = [];
  let aiCounter = 0;

  function aiPanelOpen() {
    const panel = document.getElementById('evAiPanel');
    if (panel) { panel.hidden = !panel.hidden; const input = document.getElementById('evAiInput'); if (!panel.hidden && input) input.focus(); }
  }
  function aiRender(out) {
    const box = document.getElementById('evAiOut');
    if (!box) return;
    box.innerHTML = out;
  }
  function aiSuggestionCard(s) {
    const id = 'ai' + (++aiCounter);
    return `<article class="ev-ai-card" id="${id}"><p>${esc(s.text)}</p><div class="ev-ai-card-actions"><button class="pj-btn small primary" data-ev-ai-apply="${id}|${s.target}">Применить</button><button class="pj-btn small ghost" data-ev-ai-apply="${id}|${s.target}|edit">Изменить</button><button class="pj-btn small danger" data-ev-ai-drop="${id}">Отклонить</button></div></article>`;
  }
  function aiRun(cmd) {
    const ev = current(); if (!ev) return;
    const d = dirInfo(ev.direction);
    const aud = ev.main.audience || 'молодые жители';
    const place = ev.main.place || 'площадка';
    if (cmd === 'ideas') {
      aiRender(`<p class="ev-ai-hint">Три концепции для направления «${d.title}»:</p>` + AI_IDEAS[ev.direction].map(x => aiSuggestionCard({ target: 'goals.effect', text: `«${x.name}» — ${x.text}` })).join(''));
    } else if (cmd === 'goal') {
      const ideas = AI_IDEAS[ev.direction].map(x => x.name.replace(/[«»]/g, ''));
      aiRender([0, 1].map(i => aiSuggestionCard({ target: 'goals.goal', text: `Вовлечь ${ev.main.count || 'не менее 60'} ${aud} в мероприятие «${ideas[i] || 'Молодёжная акция'}» (${ev.main.date || 'в ближайшие даты'}), чтобы участники получили живой опыт и знания по теме «${d.title.toLowerCase()}».` })).join(''));
    } else if (cmd === 'activities') {
      const acts = AI_ACTIVITIES[ev.direction];
      aiRender(`<p class="ev-ai-hint">Подойдут для «${d.title}» и площадки «${place}». Применение добавит два блока в программу:</p>` + acts.slice(0, 4).map(a => aiSuggestionCard({ target: 'program-add', text: a })).join(''));
    } else if (cmd === 'scenario') {
      const ideas = AI_IDEAS[ev.direction][0];
      const scenario = [
        { start: '15:00', end: '15:30', title: 'Сбор участников', desc: 'Регистрация, бейджи, фоновая музыка, интерактивная стена настроения.', responsible: 'Команда регистрации', materials: 'Бейджи, маркеры, стикеры' },
        { start: '15:30', end: '16:00', title: 'Открытие «${NAME}»', desc: 'Приветствие ведущего, короткая история идеи, правила дня.', responsible: 'Ведущий', materials: 'Микрофон, колонка' },
        { start: '16:00', end: '17:30', title: 'Основной блок', desc: 'Ключевая активность мероприятия — квест, мастерская или турнир.', responsible: 'Координатор активности', materials: 'Реквизит по сценарию' },
        { start: '17:30', end: '17:45', title: 'Перерыв', desc: 'Вода, лёгкий перекус, свободное общение.', responsible: 'Блок сопровождения', materials: 'Вода, угощения' },
        { start: '17:45', end: '18:30', title: 'Финал и награждение', desc: 'Итоги, благодарности, общее фото, обратная связь.', responsible: 'Ведущий + координатор', materials: 'Дипломы, памятные призы' }
      ];
      const text = scenario.map(b => `${b.start}–${b.end} · ${b.title.replace('${NAME}', ideas.name)} — ${b.desc} Ответственный: ${b.responsible}. Материалы: ${b.materials}.`).join('\n');
      aiRender(`<p class="ev-ai-hint">Сценарий «${ideas.name}» с таймингом (заменит текущую программу):</p>` + aiSuggestionCard({ target: 'program-replace', text }));
    } else if (cmd === 'budget') {
      const items = AI_BUDGET[ev.direction];
      aiRender(`<p class="ev-ai-hint">Типовые статьи расходов для «${d.title}». Цены подставьте сами по рынку:</p>` + items.map(x => aiSuggestionCard({ target: 'budget-add', text: x })).join(''));
    } else if (cmd === 'check') {
      const issues = [];
      if (!ev.main.title) issues.push('нет названия мероприятия');
      if (!ev.main.date) issues.push('не назначена дата');
      if (!ev.main.place) issues.push('не указано место');
      if (!ev.goals.goal.trim()) issues.push('цель не сформулирована');
      if (!ev.program.some(b => (b.title || '').trim())) issues.push('нет программы — добавьте хотя бы 3–4 блока');
      if (!ev.org.team.trim()) issues.push('не описана команда');
      if (!ev.org.risks.trim()) issues.push('нет блока рисков — добавьте план Б на дождь и технику');
      if (!ev.budget.items.length) issues.push('смета пустая — даже при нулевом бюджете стоит зафиксировать партнёрский вклад');
      if (ev.main.date && new Date(ev.main.date) < new Date(new Date().toDateString())) issues.push('дата в прошлом — проверьте год');
      aiRender(issues.length
        ? `<p class="ev-ai-hint">Нашёл, что стоит доработать:</p>` + issues.map(x => `<div class="ev-ai-card ev-ai-warn"><p>• ${x}</p></div>`).join('') + `<p class="ev-ai-hint">Исправьте пункты — и мероприятие станет заметно крепче.</p>`
        : '<p class="ev-ai-hint">Основные блоки заполнены. Обратите внимание на детали: есть ли у каждого блока программы ответственный и материалы?</p>');
    } else if (cmd === 'fun') {
      aiRender('<p class="ev-ai-hint">Нестандартные форматы, которые оживляют мероприятие (добавлют блок в программу):</p>' + AI_FUN.slice(0, 4).map(x => aiSuggestionCard({ target: 'program-add', text: x })).join(''));
    }
  }
  function aiFree(text) {
    const t = text.toLowerCase();
    if (/иде|концепт|придумать/.test(t)) return aiRun('ideas');
    if (/цель/.test(t)) return aiRun('goal');
    if (/актив|формат|чем занять/.test(t)) return aiRun('activities');
    if (/сценари|программ|тайминг|план дня/.test(t)) return aiRun('scenario');
    if (/смет|бюджет|расход|деньг/.test(t)) return aiRun('budget');
    if (/провер|недоч|ошибк|как тебе/.test(t)) return aiRun('check');
    if (/интересн|скучн|необычн|оживить/.test(t)) return aiRun('fun');
    aiRun('ideas');
  }
  function aiApply(payload) {
    const ev = current(); if (!ev) return;
    const [cardId, target, mode] = payload.split('|');
    const card = document.getElementById(cardId);
    const text = card ? card.querySelector('p').textContent : '';
    if (target === 'program-add') {
      const last = ev.program[ev.program.length - 1];
      ev.program.push({ start: last?.end || '16:00', end: '', title: text, desc: '', responsible: '', materials: '' });
    } else if (target === 'program-replace') {
      ev.program = text.split('\n').filter(l => l.trim()).map(line => {
        const m = line.match(/^(\d{2}:\d{2})[–-](\d{2}:\d{2})\s*·\s*([^—]+)—\s*(.+)$/);
        if (!m) return { start: '', end: '', title: line.slice(0, 60), desc: line, responsible: '', materials: '' };
        const rest = m[4];
        const resp = (rest.match(/Ответственный:\s*([^.]+)\./) || [])[1] || '';
        const mats = (rest.match(/Материалы:\s*([^.]+)\./) || [])[1] || '';
        return { start: m[1], end: m[2], title: m[3].trim(), desc: rest.replace(/Ответственный:.*?Материалы:.*$/s, '').trim(), responsible: resp.trim(), materials: mats.trim() };
      });
    } else if (target === 'budget-add') {
      ev.budget.items.push({ name: text, qty: 1, price: '' });
    } else {
      setPath(ev, target, text);
    }
    ev.updatedAt = Date.now();
    persist();
    if (card) card.classList.add('applied');
    showToast(mode === 'edit' ? 'Подставил — подправьте текст в поле' : 'Применено');
    if (mode === 'edit' || target.startsWith('program') || target.startsWith('budget')) {
      const panelWasOpen = !(document.getElementById('evAiPanel') || { hidden: true }).hidden;
      renderEditor();
      if (panelWasOpen) aiPanelOpen();
    }
  }

  /* ================= ДЕЙСТВИЯ ================= */
  function createEvent(direction) {
    const ev = blankEvent(direction);
    drafts().push(ev);
    logHistory(ev, 'Мероприятие создано');
    currentId = ev.id; stage = 'main'; screen = 'edit';
    persist(); render();
  }
  function addRow(kind) {
    const ev = current(); if (!ev) return;
    if (kind === 'task') ev.goals.tasks.push('');
    if (kind === 'block') { const last = ev.program[ev.program.length - 1]; ev.program.push({ start: last?.end || '', end: '', title: '', desc: '', responsible: '', materials: '' }); }
    if (kind === 'metric') ev.results.metrics.push({ name: '', value: '' });
    if (kind === 'budget') ev.budget.items.push({ name: '', qty: 1, price: '' });
    ev.updatedAt = Date.now(); persist(); renderEditor();
  }
  function delRow(path) {
    const ev = current(); if (!ev) return;
    const parts = path.split('.');
    const idx = Number(parts.pop());
    const arr = parts.reduce((o, k) => o?.[k], ev);
    if (Array.isArray(arr) && !Number.isNaN(idx)) arr.splice(idx, 1);
    ev.updatedAt = Date.now(); persist(); renderEditor();
  }
  function moveRow(payload) {
    const ev = current(); if (!ev) return;
    const [path, dirRaw] = payload.split('|');
    const parts = path.split('.');
    const idx = Number(parts.pop());
    const arr = parts.reduce((o, k) => o?.[k], ev);
    const dir = Number(dirRaw);
    if (!Array.isArray(arr)) return;
    const j = idx + dir;
    if (j < 0 || j >= arr.length) return;
    const t = arr[idx]; arr[idx] = arr[j]; arr[j] = t;
    ev.updatedAt = Date.now(); persist(); renderEditor();
  }
  function submitToMentor() {
    const ev = current(); if (!ev) return;
    const missing = missingRequired(ev);
    if (missing.length) {
      modalContent.innerHTML = `<div class="modal-body"><h2>Мероприятие пока не готово к отправке</h2><p class="modal-lead">Заполните обязательные поля:</p><div class="pj-missing">${missing.map(m => `<button class="pj-missing-item" data-ev-goto="${m.stage}">${m.label} →</button>`).join('')}</div><div class="button-row"><button class="secondary-button dark" data-action="close-modal">Закрыть</button></div></div>`;
      if (!modal.open) modal.showModal();
      return;
    }
    modalContent.innerHTML = `<div class="modal-body"><h2>Отправить наставнику</h2><p class="modal-lead">«${escapeHtml(ev.main.title) || 'Мероприятие'}» перейдёт в статус «На проверке».</p><textarea id="evSubmitComment" rows="3" placeholder="Комментарий для наставника…"></textarea><div class="button-row"><button class="primary-button" data-ev-confirm-submit>Отправить</button><button class="secondary-button dark" data-action="close-modal">Отмена</button></div></div>`;
    if (!modal.open) modal.showModal();
  }
  function confirmSubmit() {
    const ev = current(); if (!ev) return;
    const comment = document.getElementById('evSubmitComment')?.value.trim();
    ev.status = 'review';
    if (comment) ev.mentorComment = comment;
    logHistory(ev, 'Мероприятие отправлено наставнику');
    ev.updatedAt = Date.now(); persist();
    modal.close(); render();
    showToast('Мероприятие отправлено наставнику');
  }
  function reviewResult(accept) {
    const ev = current(); if (!ev) return;
    const comment = document.getElementById('evReviewComment')?.value.trim();
    ev.mentorComment = comment || '';
    ev.status = accept ? 'accepted' : 'rework';
    logHistory(ev, accept ? 'Мероприятие принято наставником' : 'Мероприятие возвращено на доработку');
    ev.updatedAt = Date.now(); persist(); render();
    showToast(accept ? 'Мероприятие принято' : 'Возвращено на доработку');
  }

  /* ================= ОБРАБОТЧИКИ ================= */
  document.addEventListener('click', function (event) {
    const legacy = event.target.closest('[data-action="event-hub"]');
    if (legacy) { event.preventDefault(); event.stopPropagation(); openEventStudio(); return; }

    const el = event.target.closest('[data-ev-dir],[data-ev-open],[data-ev-dup],[data-ev-del],[data-ev-list],[data-ev-dirs],[data-ev-backshop],[data-ev-stage],[data-ev-next],[data-ev-save],[data-ev-preview],[data-ev-editstage],[data-ev-add],[data-ev-delrow],[data-ev-move],[data-ev-ai],[data-ev-ai-close],[data-ev-cmd],[data-ev-ai-apply],[data-ev-ai-drop],[data-ev-submit],[data-ev-confirm-submit],[data-ev-goto],[data-ev-export-pdf],[data-ev-export-doc],[data-ev-export-scenario],[data-ev-savedev],[data-ev-review-accept],[data-ev-review-rework]');
    if (!el) return;
    const ev = current();

    if (el.hasAttribute('data-ev-dir')) { createEvent(el.getAttribute('data-ev-dir')); return; }
    if (el.hasAttribute('data-ev-open')) { currentId = el.getAttribute('data-ev-open'); stage = 'main'; const item = current(); screen = (item && item.status === 'review' && !state.isAdmin) ? 'preview' : 'edit'; render(); return; }
    if (el.hasAttribute('data-ev-dup')) { const src = drafts().find(x => x.id === el.getAttribute('data-ev-dup')); if (src) { const copy = JSON.parse(JSON.stringify(src)); copy.id = uid(); copy.main.title = (copy.main.title || 'Мероприятие') + ' — копия'; copy.status = 'draft'; copy.history = [{ at: Date.now(), text: 'Создана копия' }]; drafts().push(copy); saveState(); render(); showToast('Копия создана'); } return; }
    if (el.hasAttribute('data-ev-del')) { const id = el.getAttribute('data-ev-del'); const item = drafts().find(x => x.id === id); if (item && window.confirm(`Удалить мероприятие «${item.main.title || 'Без названия'}»?`)) { state.eventDrafts = drafts().filter(x => x.id !== id); saveState(); render(); showToast('Мероприятие удалено'); } return; }
    if (el.hasAttribute('data-ev-list')) { screen = 'list'; render(); return; }
    if (el.hasAttribute('data-ev-dirs')) { screen = 'directions'; render(); return; }
    if (el.hasAttribute('data-ev-backshop')) { setView('workshop'); return; }
    if (el.hasAttribute('data-ev-stage') && ev) { stage = el.getAttribute('data-ev-stage'); renderEditor(); return; }
    if (el.hasAttribute('data-ev-next') && ev) {
      const wasDone = stageDone(ev, stage);
      const idx = STAGES.findIndex(s => s.id === stage);
      if (idx < STAGES.length - 1) {
        stage = STAGES[idx + 1].id;
        renderEditor();
        if (!wasDone && stageDone(ev, STAGES[idx].id)) showToast('Этап завершён. Переходим дальше!');
      }
      return;
    }
    if (el.hasAttribute('data-ev-save') && ev) { persist(); showToast('Черновик сохранён'); return; }
    if (el.hasAttribute('data-ev-preview') && ev) { screen = 'preview'; render(); return; }
    if (el.hasAttribute('data-ev-editstage')) { screen = 'edit'; render(); return; }
    if (el.hasAttribute('data-ev-add')) { addRow(el.getAttribute('data-ev-add')); return; }
    if (el.hasAttribute('data-ev-delrow')) { delRow(el.getAttribute('data-ev-delrow')); return; }
    if (el.hasAttribute('data-ev-move')) { moveRow(el.getAttribute('data-ev-move')); return; }
    if (el.hasAttribute('data-ev-ai')) { aiPanelOpen(); return; }
    if (el.hasAttribute('data-ev-ai-close')) { const p = document.getElementById('evAiPanel'); if (p) p.hidden = true; return; }
    if (el.hasAttribute('data-ev-cmd')) { aiRun(el.getAttribute('data-ev-cmd')); return; }
    if (el.hasAttribute('data-ev-ai-apply')) { aiApply(el.getAttribute('data-ev-ai-apply')); return; }
    if (el.hasAttribute('data-ev-ai-drop')) { const card = document.getElementById(el.getAttribute('data-ev-ai-drop')); if (card) card.remove(); return; }
    if (el.hasAttribute('data-ev-submit')) { submitToMentor(); return; }
    if (el.hasAttribute('data-ev-confirm-submit')) { confirmSubmit(); return; }
    if (el.hasAttribute('data-ev-goto')) { stage = el.getAttribute('data-ev-goto'); screen = 'edit'; modal.close(); render(); return; }
    if (el.hasAttribute('data-ev-export-pdf')) { exportPdf(); return; }
    if (el.hasAttribute('data-ev-export-doc')) { exportDoc('passport'); return; }
    if (el.hasAttribute('data-ev-export-scenario')) { exportDoc('scenario'); return; }
    if (el.hasAttribute('data-ev-savedev') && ev) { persist(); showToast('Сохранено в Моих разработках'); return; }
    if (el.hasAttribute('data-ev-review-accept')) { reviewResult(true); return; }
    if (el.hasAttribute('data-ev-review-rework')) { reviewResult(false); return; }
  }, true);

  document.addEventListener('submit', function (event) {
    if (event.target.id !== 'evAiForm') return;
    event.preventDefault();
    const input = document.getElementById('evAiInput');
    const value = input?.value.trim();
    if (!value) return;
    aiRender(`<p class="ev-ai-hint">Вы: ${escapeHtml(value)}</p>`);
    aiFree(value);
    input.value = '';
  }, true);

  document.addEventListener('input', function (event) {
    const el = event.target.closest('[data-ev-field]');
    if (!el) return;
    const ev = current(); if (!ev) return;
    setPath(ev, el.getAttribute('data-ev-field'), el.value);
    ev.updatedAt = Date.now();
    if (ev.status === 'draft') ev.status = 'dev';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { persist(); updateProgressUI(ev); updateBudgetUI(ev); }, 600);
  });
})();
