/* ============================================================
   TASK MODAL (v1) — широкая карточка задания по референсу
   Переопределяет openTask. Переиспользуемые секции:
   TaskHeader, TaskHero, TaskInstructions, TaskResultForm,
   TaskMascotTip, TaskActions. Логика отправки и файлов —
   существующая (submitTask, renderFilesArea, taskNotes,
   taskAnswers, taskReviews).
   ============================================================ */
(function () {
  const esc = s => escapeHtml(String(s ?? ''));
  let tmDirty = false;
  let tmCurrentId = null;

  /* ---------- SVG-иллюстрации ---------- */
  function laptopIllu() {
    return `<svg class="tm-laptop" viewBox="0 0 300 190" aria-hidden="true">
      <defs>
        <linearGradient id="tmBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5cff"/><stop offset="1" stop-color="#6824d5"/></linearGradient>
        <linearGradient id="tmScr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ede4ff"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
        <linearGradient id="tmOk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#37d3c9"/><stop offset="1" stop-color="#00a98f"/></linearGradient>
      </defs>
      <g stroke="#a37bff" stroke-width="5" stroke-linecap="round"><path d="M22 38 L6 30 M28 24 L20 8 M44 18 L44 4"/></g>
      <g transform="translate(18,12) rotate(-3 120 90)">
        <rect x="22" y="0" width="200" height="138" rx="16" fill="url(#tmBody)"/>
        <rect x="30" y="9" width="184" height="120" rx="10" fill="#f6f2ff"/>
        <rect x="30" y="9" width="184" height="34" rx="10" fill="#7b3ff2"/>
        <rect x="42" y="18" width="22" height="16" rx="4" fill="#fff"/>
        <rect x="74" y="19" width="80" height="7" rx="3.5" fill="#d9c6ff"/>
        <rect x="74" y="29" width="52" height="5" rx="2.5" fill="#c4a8ff"/>
        <rect x="42" y="54" width="44" height="48" rx="10" fill="#e2d3ff"/>
        <circle cx="64" cy="70" r="9" fill="#7b3ff2"/>
        <path d="M49 96 c3-10 9-14 15-14 s12 4 15 14 Z" fill="#7b3ff2"/>
        <rect x="96" y="58" width="104" height="8" rx="4" fill="#d9c8f8"/>
        <rect x="96" y="74" width="82" height="8" rx="4" fill="#e6dcfb"/>
        <rect x="96" y="90" width="92" height="8" rx="4" fill="#d9c8f8"/>
        <rect x="10" y="138" width="224" height="14" rx="7" fill="#5a28c8"/>
        <rect x="94" y="140" width="56" height="6" rx="3" fill="#8a55d6"/>
      </g>
      <g transform="translate(182,96)">
        <circle r="34" fill="url(#tmOk)"/>
        <circle r="34" fill="none" stroke="#eafff9" stroke-width="4"/>
        <path d="m-13 0 9 9 18 -18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g stroke="#a37bff" stroke-width="5" stroke-linecap="round"><path d="M262 60 l14 -8 M266 76 l16 -2"/></g>
    </svg>`;
  }

  function docIllu() {
    return `<svg class="tm-doc" viewBox="0 0 150 150" aria-hidden="true">
      <g transform="translate(18,8) rotate(5 60 70)">
        <rect x="10" y="0" width="96" height="124" rx="14" fill="#fff" stroke="#cbb6f7" stroke-width="3"/>
        <rect x="24" y="14" width="30" height="26" rx="8" fill="#a37bff"/>
        <circle cx="39" cy="24" r="6" fill="#fff"/>
        <path d="M30 36 c2-6 6-8 9-8 s7 2 9 8 Z" fill="#fff"/>
        <rect x="62" y="18" width="32" height="5" rx="2.5" fill="#d9c8f8"/>
        <rect x="62" y="28" width="24" height="5" rx="2.5" fill="#e6dcfb"/>
        <rect x="24" y="52" width="70" height="6" rx="3" fill="#d9c8f8"/>
        <rect x="24" y="66" width="70" height="6" rx="3" fill="#e6dcfb"/>
        <rect x="24" y="80" width="48" height="6" rx="3" fill="#d9c8f8"/>
      </g>
      <g transform="translate(76,86) rotate(-14)"><path d="M0 0 L14 44 L22 30 L36 26 Z" fill="#7b3ff2" stroke="#fff" stroke-width="2.5"/></g>
      <g stroke="#a37bff" stroke-width="4" stroke-linecap="round"><path d="M120 18 l10 -8 M126 32 l14 -4"/></g>
    </svg>`;
  }

  function heroDecor() {
    return `<svg class="tm-hero-decor" viewBox="0 0 900 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d="M0 150 C 140 108 280 150 430 128 C 590 106 740 140 900 108 L 900 210 L 0 210 Z" fill="#e6d9fc" opacity=".8"/>
      <path d="M520 146 C 620 116 780 118 900 132 L 900 210 L 520 210 Z" fill="#dccbf9" opacity=".7"/>
      <g fill="#b49aea" opacity=".85"><path d="M760 128 v-13 h10 v-5 h7 v5 h10 v13 Z M794 128 v-22 h6 v22 Z M809 128 v-16 h14 v16 Z M832 128 l4.5-28 4.5 28 Z M850 128 v-11 h16 v11 Z"/></g>
    </svg>`;
  }

  /* ---------- данные статуса ---------- */
  function tmStatus(task) {
    if (!isTaskUnlocked(task.id)) return 'locked';
    const st = state.taskReviews?.[task.id]?.status || 'draft';
    if (st === 'accepted') return 'done';
    if (st === 'submitted') return 'review';
    if (st === 'rejected') return 'rework';
    const hasDraft = Boolean((state.taskNotes?.[task.id] || '').trim() || Object.keys(state.taskAnswers?.[task.id] || {}).length || state.taskEvidence?.[task.id]);
    return hasDraft ? 'progress' : 'todo';
  }
  const TM_STATUS = {
    done: ['✓', 'Выполнено', 'done'],
    progress: ['●', 'В процессе', 'progress'],
    todo: ['○', 'Не начато', 'todo'],
    review: ['◷', 'На проверке', 'review'],
    rework: ['!', 'На доработке', 'rework'],
    locked: ['⌁', 'Недоступно', 'locked']
  };

  const isFgais = task => task.id === 'myrosmol-registration';
  function getConfirmed(task) { return Boolean(state.taskAnswers?.[task.id]?.confirmed); }

  /* ---------- секции ---------- */
  function tmHeader(task, week, status) {
    const [icon, label, cls] = TM_STATUS[status];
    return `<header class="tm-topbar">
      <span class="tm-week-pill">Неделя ${task.week + 1} · Задание ${week.tasks.findIndex(t => t.id === task.id) + 1}</span>
      <div class="tm-top-right">
        ${saveButton({ id: 'task:' + task.id, type: 'Задание', title: task.title, text: task.text, target: 'task:' + task.id })}
        <span class="tm-status ${cls}" data-tm-status><i>${icon}</i>${label}</span>
        <button class="tm-close" data-tm-close aria-label="Закрыть карточку задания">✕</button>
      </div>
    </header>`;
  }

  function tmHero(task) {
    const desc = isFgais(task)
      ? 'Создай личный кабинет на федеральной платформе молодёжных возможностей. Если у тебя уже есть аккаунт, повторная регистрация не требуется.'
      : task.text;
    return `<section class="tm-hero">
      ${heroDecor()}
      <div class="tm-hero-illu">${laptopIllu()}</div>
      <div class="tm-hero-text"><h2>${esc(task.title.replace(/^.*?—\s*/, ''))}</h2><p>${esc(desc)}</p></div>
    </section>`;
  }

  function tmInstructions(task) {
    const steps = isFgais(task)
      ? ['Перейди на официальный сайт ФГАИС «Молодёжь России».', 'Зарегистрируйся или войди в существующий личный кабинет.', 'Найди свой ID пользователя.', 'Укажи ID в поле результата.']
      : task.steps;
    const extLink = isFgais(task)
      ? `<a class="tm-ext" href="https://myrosmol.ru/" target="_blank" rel="noopener noreferrer">Перейти во ФГАИС «Молодёжь России» ↗</a>`
      : task.url ? `<a class="tm-ext" href="${esc(task.url)}" target="_blank" rel="noopener noreferrer">Открыть официальный ресурс ↗</a>` : '';
    return `<section class="tm-card tm-instructions">
      <div class="tm-card-head"><h3>Что нужно сделать</h3>${isFgais(task) ? docIllu() : ''}</div>
      <ol class="tm-steps">${steps.map((s, i) => `<li><span class="tm-step-num">${i + 1}</span><p>${esc(s)}</p></li>`).join('')}</ol>
      ${extLink}
    </section>`;
  }

  function tmResultForm(task, reviewStatus, editable) {
    const dis = editable ? '' : 'disabled';
    const note = state.taskNotes?.[task.id] || '';
    const confirmed = getConfirmed(task);
    let fields = '';
    if (isFgais(task)) {
      fields = `
        <label class="tm-label">ID пользователя во ФГАИС «Молодёжь России»
          <div class="tm-input-wrap"><span class="tm-user-ico">♙</span><input id="tmFgaisId" type="text" value="${esc(note)}" placeholder="Введи свой ID пользователя" ${dis}></div>
        </label>
        <label class="tm-check">
          <input id="tmConfirmed" type="checkbox" ${confirmed ? 'checked' : ''} ${dis}>
          <span class="tm-box">${confirmed ? '✓' : ''}</span>
          <span>Я зарегистрирован на платформе «Молодёжь России»</span>
        </label>`;
    } else if (task.type === 'quiz') {
      const sel = state.taskAnswers?.[task.id];
      fields = `<div class="tm-situation"><b>Ситуация</b><p>${esc(task.question)}</p></div><div class="tm-quiz">${task.options.map((opt, i) => `<label><input type="radio" name="tm-quiz" value="${i}" data-tm-quiz="${i}" ${Number(sel) === i ? 'checked' : ''} ${dis}><span>${esc(opt)}</span></label>`).join('')}</div>`;
    } else {
      fields = `<label class="tm-label">${esc(task.noteLabel || 'Пояснение к результату')}
        <textarea id="tmNote" rows="4" placeholder="${esc(task.notePlaceholder || 'Кратко опишите результат выполнения')}" ${dis}>${esc(note)}</textarea>
      </label>`;
    }
    return `<section class="tm-card tm-result">
      <h3>Результат задания</h3>
      ${fields}
      ${task.type === 'quiz' ? '' : `<div class="tm-files">
        <div class="tm-attach-head"><span class="tm-clip">⌘</span><div><b>${isFgais(task) ? 'Прикрепить скриншот личного кабинета' : 'Прикрепить файл с результатом'}</b><small>${task.evidence === 'note' ? 'По желанию' : 'Обязательно для проверки'}</small></div></div>
        <div id="filesArea"></div>
      </div>`}
    </section>`;
  }

  function tmMascotTip(task) {
    const tips = {
      'myrosmol-registration': 'Уже есть личный кабинет? Отлично! Просто укажи свой ID!',
      quiz: 'Выбери один вариант ответа и отправь работу наставнику.',
      file: 'Собери результат в один документ и прикрепи его — наставник всё проверит.'
    };
    const tip = isFgais(task) ? tips['myrosmol-registration'] : (task.type === 'quiz' ? tips.quiz : tips.file);
    return `<div class="tm-mascot-tip">
      <div class="tm-mascot"><img src="assets/iskorik/iskorik-knowledge-transparent.webp" alt="Искорик"></div>
      <div class="tm-tip-body">
        <span class="tm-tip-pill">Подсказка Искорика</span>
        <div class="tm-bubble">${esc(tip)}</div>
      </div>
    </div>`;
  }

  function tmActions(task, reviewStatus, editable) {
    if (reviewStatus === 'accepted') return `<div class="tm-actions"><div class="tm-accepted">✓ Задание принято наставником</div><button class="tm-btn ghost" data-tm-close>Закрыть</button></div>`;
    const submitBtn = reviewStatus === 'submitted'
      ? `<button class="tm-btn main" disabled>Результат отправлен — ждём проверку</button>`
      : `<button class="tm-btn main" data-tm-submit>Отправить результат ✈</button>`;
    const reviseBtn = reviewStatus === 'rejected' ? `<button class="tm-btn ghost" data-revise-task="${esc(task.id)}">Доработать</button>` : '';
    return `<div class="tm-actions">
      <button class="tm-btn ghost" data-tm-save ${editable ? '' : 'disabled'}>💾 Сохранить черновик</button>
      ${reviseBtn}${submitBtn}
    </div>`;
  }

  /* ---------- главный рендер ---------- */
  function renderTaskModal(task) {
    const week = taskWeeks[task.week];
    const status = tmStatus(task);
    const reviewStatus = state.taskReviews?.[task.id]?.status || 'draft';
    const editable = reviewStatus === 'draft' && isTaskUnlocked(task.id);
    modalContent.innerHTML = `
      <div class="tm-shell" role="document">
        ${tmHeader(task, week, status)}
        ${tmHero(task)}
        <div class="tm-workspace">
          ${tmInstructions(task)}
          ${tmResultForm(task, reviewStatus, editable)}
        </div>
        <div class="tm-bottom">
          ${tmMascotTip(task)}
          ${tmActions(task, reviewStatus, editable)}
        </div>
      </div>`;
    modal.classList.add('tm-open');
    if (!modal.open) modal.showModal();
    if (task.type !== 'quiz') renderFilesArea(taskFileSectionKey(task.id), editable, isFgais(task) ? 'Скриншот личного кабинета' : 'Файл с выполненным заданием', isFgais(task) ? 'Прикрепить скриншот (PNG, JPG, WebP)' : 'Прикрепить файл', 'Файл по желанию', 'Файлы заблокированы до решения наставника.');
    modal.querySelector('[data-tm-close]')?.focus();
  }

  /* ---------- сохранение и отправка ---------- */
  function collectForm(task) {
    const noteEl = document.getElementById(isFgais(task) ? 'tmFgaisId' : 'tmNote');
    if (noteEl) state.taskNotes[task.id] = noteEl.value.trim();
    if (isFgais(task)) {
      state.taskAnswers[task.id] = { ...(state.taskAnswers[task.id] || {}), confirmed: Boolean(document.getElementById('tmConfirmed')?.checked) };
    }
    if (task.type === 'quiz') {
      const sel = document.querySelector('[data-tm-quiz]:checked');
      if (sel) state.taskAnswers[task.id] = Number(sel.value);
    }
    saveState();
    tmDirty = false;
  }

  window.openTask = function (id) {
    const task = tasks.find(item => item.id === id);
    if (!task) return;
    tmCurrentId = id;
    tmDirty = false;
    renderTaskModal(task);
  };

  modal.addEventListener('close', () => { modal.classList.remove('tm-open'); tmCurrentId = null; });

  document.addEventListener('input', event => { if (event.target.closest('.tm-shell')) tmDirty = true; });
  document.addEventListener('change', event => {
    if (event.target.id === 'tmConfirmed') {
      const box = event.target.closest('.tm-check')?.querySelector('.tm-box');
      if (box) box.textContent = event.target.checked ? '✓' : '';
      tmDirty = true;
    }
  });

  document.addEventListener('click', async event => {
    const close = event.target.closest('[data-tm-close]');
    if (close) {
      if (tmDirty && !window.confirm('Есть несохранённые изменения. Закрыть без сохранения?')) return;
      modal.close();
      return;
    }
    const task = tmCurrentId ? tasks.find(t => t.id === tmCurrentId) : null;
    if (!task) return;

    if (event.target.closest('[data-tm-save]')) {
      collectForm(task);
      const stEl = document.querySelector('[data-tm-status]');
      if (stEl) { const st = tmStatus(task); stEl.className = 'tm-status ' + TM_STATUS[st][2]; stEl.innerHTML = `<i>${TM_STATUS[st][0]}</i>${TM_STATUS[st][1]}`; }
      showToast('Черновик сохранён');
      return;
    }

    if (event.target.closest('[data-tm-submit]')) {
      collectForm(task);
      if (isFgais(task)) {
        if (!state.taskNotes[task.id]?.trim()) { showToast('Введи свой ID пользователя'); document.getElementById('tmFgaisId')?.focus(); return; }
        if (!getConfirmed(task)) { showToast('Отметь подтверждение регистрации'); return; }
      } else if (task.type === 'quiz') {
        if (!Number.isInteger(state.taskAnswers?.[task.id])) { showToast('Выбери один вариант ответа'); return; }
      }
      await submitTask(task.id);
      if (state.taskReviews?.[task.id]?.status === 'submitted') {
        showToast('Результат отправлен на проверку');
        modal.close();
      } else {
        renderTaskModal(task);
      }
      return;
    }
  });
})();
