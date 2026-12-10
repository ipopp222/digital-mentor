/* ============================================================
   СТРАНИЦА ЗАДАНИЙ НЕДЕЛИ (v1)
   Единый переиспользуемый компонент для всех 13 недель.
   Открывается по клику на неделю карты маршрута (перехват
   [data-route-week]) и кнопке «Перейти к заданиям недели».
   Данные и бизнес-логика — существующие: taskWeeks, tasks,
   isTaskComplete, isTaskUnlocked, taskReviewLabel, openTask.
   ============================================================ */
(function () {
  const esc = s => escapeHtml(String(s ?? ''));
  let wpWeek = null;

  /* ---------- статусы задания ---------- */
  function taskStatus(task) {
    if (!isTaskUnlocked(task.id)) return 'locked';
    const st = state.taskReviews?.[task.id]?.status || 'draft';
    if (st === 'accepted') return 'done';
    if (st === 'submitted') return 'review';
    if (st === 'rejected') return 'rework';
    const hasDraft = Boolean(
      (state.taskNotes?.[task.id] || '').trim() ||
      Object.keys(state.taskAnswers?.[task.id] || {}).length ||
      state.taskEvidence?.[task.id]
    );
    return hasDraft ? 'progress' : 'todo';
  }
  const STATUS_META = {
    done: { cls: 'done', icon: '✓', label: 'Выполнено' },
    progress: { cls: 'progress', icon: '●', label: 'В процессе' },
    todo: { cls: 'todo', icon: '○', label: 'Не начато' },
    review: { cls: 'review', icon: '◷', label: 'На проверке' },
    rework: { cls: 'rework', icon: '!', label: 'На доработке' },
    locked: { cls: 'locked', icon: '⌁', label: 'Недоступно' }
  };
  function statusPill(status) {
    const m = STATUS_META[status];
    return `<span class="wp-status ${m.cls}"><i>${m.icon}</i>${m.label}</span>`;
  }

  /* ---------- тематические иллюстрации ---------- */
  const ILLU = {
    books: `<g transform="translate(8,6)"><rect x="6" y="52" width="66" height="16" rx="7" fill="#37cfc0"/><rect x="12" y="34" width="60" height="16" rx="7" fill="#7b3ff2"/><rect x="18" y="16" width="54" height="16" rx="7" fill="#a37bff"/><rect x="58" y="38" width="9" height="18" rx="2" fill="#ffd76a"/><ellipse cx="42" cy="76" rx="40" ry="5" fill="#e4d8ff"/></g>`,
    folder: `<g transform="translate(10,12)"><path d="M6 18 h20 l6 6 h40 a6 6 0 0 1 6 6 v30 a6 6 0 0 1 -6 6 H6 a6 6 0 0 1 -6 -6 V24 a6 6 0 0 1 6 -6 Z" fill="#8a55d6"/><path d="M0 30 h78 v30 a6 6 0 0 1 -6 6 H6 a6 6 0 0 1 -6 -6 Z" fill="#a37bff"/><rect x="22" y="42" width="34" height="4" rx="2" fill="#e9dffc"/><rect x="22" y="50" width="24" height="4" rx="2" fill="#e9dffc"/><ellipse cx="39" cy="78" rx="38" ry="5" fill="#e4d8ff"/></g>`,
    target: `<g transform="translate(6,8)"><circle cx="38" cy="38" r="30" fill="#7b3ff2"/><circle cx="38" cy="38" r="21" fill="#a37bff"/><circle cx="38" cy="38" r="12" fill="#ede4ff"/><circle cx="38" cy="38" r="5" fill="#7b3ff2"/><path d="M38 38 L62 14" stroke="#00bfc5" stroke-width="5" stroke-linecap="round"/><path d="M62 14 l10 -4 -4 10 Z" fill="#00bfc5"/><ellipse cx="38" cy="76" rx="40" ry="5" fill="#e4d8ff"/></g>`,
    flag: `<g transform="translate(14,6)"><path d="M18 8 v62" stroke="#5b2ea6" stroke-width="6" stroke-linecap="round"/><path d="M18 12 C 34 6 44 18 62 12 v22 C 44 40 34 28 18 34 Z" fill="#7b3ff2"/><path d="M18 12 C 34 6 44 18 62 12" stroke="#a37bff" stroke-width="3" fill="none"/><ellipse cx="32" cy="76" rx="38" ry="5" fill="#e4d8ff"/></g>`,
    document: `<g transform="translate(12,6)"><rect x="8" y="4" width="52" height="66" rx="8" fill="#fff" stroke="#d9cdf0" stroke-width="3"/><path d="M18 18h32M18 27h32M18 36h22" stroke="#c9b8ef" stroke-width="4" stroke-linecap="round"/><path d="M52 66 l16 -16 l7 7 l-16 16 l-9 2 Z" fill="#a37bff"/><path d="M58 60 l7 7" stroke="#7b3ff2" stroke-width="3"/><ellipse cx="36" cy="78" rx="38" ry="5" fill="#e4d8ff"/></g>`,
    calculator: `<g transform="translate(14,6)"><rect x="6" y="4" width="52" height="64" rx="9" fill="#7b3ff2"/><rect x="12" y="10" width="40" height="14" rx="4" fill="#ede4ff"/><g fill="#c9b8ef"><rect x="12" y="30" width="10" height="9" rx="2.5"/><rect x="27" y="30" width="10" height="9" rx="2.5"/><rect x="42" y="30" width="10" height="9" rx="2.5"/><rect x="12" y="43" width="10" height="9" rx="2.5"/><rect x="27" y="43" width="10" height="9" rx="2.5"/></g><rect x="42" y="43" width="10" height="19" rx="2.5" fill="#37cfc0"/><ellipse cx="32" cy="78" rx="38" ry="5" fill="#e4d8ff"/></g>`,
    chart: `<g transform="translate(8,10)"><rect x="4" y="2" width="66" height="56" rx="9" fill="#fff" stroke="#d9cdf0" stroke-width="3"/><rect x="14" y="34" width="10" height="16" rx="3" fill="#c9b8ef"/><rect x="29" y="24" width="10" height="26" rx="3" fill="#a37bff"/><rect x="44" y="14" width="10" height="36" rx="3" fill="#7b3ff2"/><path d="M14 28 28 20 42 16 56 8" stroke="#00bfc5" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 6 l8 -2 -3 8 Z" fill="#00bfc5"/><ellipse cx="37" cy="68" rx="40" ry="5" fill="#e4d8ff"/></g>`,
    people: `<g transform="translate(6,12)"><circle cx="22" cy="18" r="11" fill="#7b3ff2"/><path d="M6 52 c2-13 9-19 16-19 s14 6 16 19 Z" fill="#a37bff"/><circle cx="52" cy="20" r="9" fill="#37cfc0"/><path d="M39 50 c2-11 7-16 13-16 s11 5 13 16 Z" fill="#7fe3d8"/><ellipse cx="36" cy="66" rx="40" ry="5" fill="#e4d8ff"/></g>`,
    megaphone: `<g transform="translate(10,16)"><path d="M8 30 v12 a5 5 0 0 0 5 5 h6 v-22 h-6 a5 5 0 0 0 -5 5 Z" fill="#5b2ea6"/><path d="M19 25 L48 8 v56 L19 47 Z" fill="#7b3ff2"/><path d="M48 8 a10 10 0 0 1 0 56" fill="#a37bff"/><path d="M58 24 l8 -6 M62 36 h10 M58 48 l8 6" stroke="#ff9f1c" stroke-width="4" stroke-linecap="round"/><ellipse cx="36" cy="62" rx="38" ry="5" fill="#e4d8ff"/></g>`,
    handshake: `<g transform="translate(4,20)"><path d="M2 22 L18 10 l14 12 -10 12 a6 6 0 0 1 -9 -1 Z" fill="#7b3ff2"/><path d="M72 22 L56 10 L42 22 l10 12 a6 6 0 0 0 9 -1 Z" fill="#37cfc0"/><path d="M28 26 l10 -8 10 8 -4 4 a8 8 0 0 1 -12 0 Z" fill="#a37bff"/><ellipse cx="37" cy="48" rx="40" ry="5" fill="#e4d8ff"/></g>`,
    heart: `<g transform="translate(12,8)"><path d="M28 22 C 22 10 4 12 4 26 C 4 40 28 52 28 52 C 28 52 52 40 52 26 C 52 12 34 10 28 22 Z" fill="#7b3ff2"/><path d="M28 26 c4-7 15-6 15 2 c0 8 -15 15 -15 15" fill="#a37bff"/><path d="M14 58 q14 10 28 0" stroke="#37cfc0" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="28" cy="66" rx="36" ry="5" fill="#e4d8ff"/></g>`,
    calendar: `<g transform="translate(10,10)"><rect x="2" y="8" width="68" height="56" rx="10" fill="#fff" stroke="#d9cdf0" stroke-width="3"/><rect x="2" y="8" width="68" height="18" rx="9" fill="#7b3ff2"/><rect x="16" y="0" width="6" height="14" rx="3" fill="#5b2ea6"/><rect x="50" y="0" width="6" height="14" rx="3" fill="#5b2ea6"/><g fill="#c9b8ef"><circle cx="16" cy="38" r="4"/><circle cx="30" cy="38" r="4"/><circle cx="44" cy="38" r="4"/><circle cx="58" cy="38" r="4"/><circle cx="16" cy="52" r="4"/><circle cx="30" cy="52" r="4"/></g><path d="m40 48 6 6 12 -14" stroke="#00bfc5" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="36" cy="72" rx="40" ry="5" fill="#e4d8ff"/></g>`,
    bulb: `<g transform="translate(16,4)"><path d="M24 4 a20 20 0 0 1 14 34 c-2 2-3 4-3 7 H13 c0-3-1-5-3-7 A20 20 0 0 1 24 4 Z" fill="#ffd76a"/><path d="M24 14 v10 M19 19 h10" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M15 50 h18 v4 a5 5 0 0 1 -5 5 h-8 a5 5 0 0 1 -5 -5 Z" fill="#8a94a6"/><path d="M17 62 h14 M19 68 h10" stroke="#8a94a6" stroke-width="4" stroke-linecap="round"/><path d="M0 20 l-6 -6 M48 14 l6 -6 M50 34 l8 2" stroke="#ff9f1c" stroke-width="4" stroke-linecap="round"/><ellipse cx="24" cy="78" rx="34" ry="5" fill="#e4d8ff"/></g>`,
    trophy: `<g transform="translate(12,6)"><path d="M10 8 h36 v12 a18 18 0 0 1 -36 0 Z" fill="url(#wpCupG)"/><path d="M10 12 h-8 a8 8 0 0 0 10 12 M46 12 h8 a8 8 0 0 1 -10 12" fill="none" stroke="#ff9f1c" stroke-width="4" stroke-linecap="round"/><path d="M28 34 v10 M18 52 h20 l-3 -8 H21 Z" fill="#ff9f1c"/><rect x="14" y="52" width="28" height="8" rx="3" fill="#5b2ea6"/><path d="M28 14 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1 Z" fill="#fff"/><ellipse cx="28" cy="72" rx="36" ry="5" fill="#e4d8ff"/></g>`
  };

  function illuKind(task) {
    const t = (task.title + ' ' + (task.text || '')).toLowerCase();
    if (/смет|бюджет|калькуляц/.test(t)) return 'calculator';
    if (/грант|проект|паспорт|заявк|дорожн|план/.test(t)) return 'document';
    if (/цель|результат|проблем|анализ|диагност|территор/.test(t)) return 'target';
    if (/нормат|закон|нпа|документ|регистр|справочник|реестр/.test(t)) return 'folder';
    if (/книг|изуч|основ|поняти|обучен/.test(t)) return 'books';
    if (/коммуникац|письм|мегафон|информац|медиа/.test(t)) return 'megaphone';
    if (/партнёр|партнер|рукопожат|взаимодейств|команда/.test(t)) return 'handshake';
    if (/добровольц|волонтёр|волонтер|помощь/.test(t)) return 'heart';
    if (/молодёжь|молодежь|молодых|аудитори|вовлеч/.test(t)) return 'people';
    if (/мероприяти|событ|календар|недел/.test(t)) return 'calendar';
    if (/идея|творч|инновац|креатив/.test(t)) return 'bulb';
    if (/портфолио|итог|аттестац|достижен|финал|90/.test(t)) return 'trophy';
    if (/отчёт|отчет|аналит|показател|статист|график/.test(t)) return 'chart';
    return 'document';
  }
  function illustration(task) {
    return `<svg class="wp-illu" viewBox="0 0 88 84" aria-hidden="true"><defs><linearGradient id="wpCupG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd76a"/><stop offset="1" stop-color="#ff9f1c"/></linearGradient></defs>${ILLU[illuKind(task)]}</svg>`;
  }

  /* ---------- карточка задания ---------- */
  function taskCard(task, step) {
    const status = taskStatus(task);
    const btn = {
      done: `<button class="wp-btn ghost" data-wp-task="${esc(task.id)}">Открыть →</button>`,
      progress: `<button class="wp-btn turquoise" data-wp-task="${esc(task.id)}">Продолжить →</button>`,
      todo: `<button class="wp-btn ghost" data-wp-task="${esc(task.id)}">Начать →</button>`,
      review: `<button class="wp-btn ghost" data-wp-task="${esc(task.id)}">Посмотреть работу</button>`,
      rework: `<button class="wp-btn orange" data-wp-task="${esc(task.id)}">Доработать →</button>`,
      locked: `<button class="wp-btn ghost" data-wp-task="${esc(task.id)}">Посмотреть</button>`
    }[status];
    const desc = task.text.length > 140 ? task.text.slice(0, 137).trim() + '…' : task.text;
    return `<article class="wp-card ${status === 'progress' ? 'is-progress' : ''} ${status === 'done' ? 'is-done' : ''}" style="--d:${step}">
      <div class="wp-card-top"><span class="wp-step">Шаг ${step + 1}</span>${statusPill(status)}</div>
      <div class="wp-illu-wrap">${illustration(task)}</div>
      <h3 class="wp-card-title">${esc(task.title.replace(/^.*?—\s*/, ''))}</h3>
      <p class="wp-card-desc">${esc(desc)}</p>
      ${btn}
    </article>`;
  }

  /* ---------- фраза Искорика ---------- */
  function iskorikPhrase(statuses) {
    if (statuses.every(s => s === 'done')) return 'Отличная работа! Ты справился со всеми заданиями недели!';
    if (statuses.includes('rework')) return 'Посмотри рекомендации наставника и улучши свою работу!';
    if (statuses.includes('review') && statuses.includes('todo')) return 'Пока наставник проверяет твою работу, можешь продолжить другие задания';
    if (statuses.includes('progress')) return 'Продолжи начатое задание — у тебя всё получится!';
    if (statuses.includes('review')) return 'Работа отправлена наставнику — жди обратную связь!';
    return 'Готов к новому этапу? Начни с первого задания!';
  }

  /* ---------- страница недели ---------- */
  function weekDecor() {
    return `<svg class="wp-decor" viewBox="0 0 700 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d="M0 0 H700 V60 C 560 40 420 70 300 54 C 180 40 90 64 0 48 Z" fill="#e2d5fb" opacity=".8"/>
      <path d="M330 96 L400 30 L468 92 Z" fill="#d9c9f8" opacity=".75"/>
      <path d="M430 100 L505 44 L576 96 Z" fill="#d9c9f8" opacity=".6"/>
      <g fill="#b49aea" opacity=".85"><path d="M520 100 v-11 h9 v-5 h6 v5 h9 v11 Z M548 100 v-20 h5 v20 Z M562 100 v-14 h12 v14 Z M584 100 l4-26 4 26 Z M598 100 v-10 h15 v10 Z"/></g>
    </svg>`;
  }

  function renderWeekPage(index) {
    wpWeek = index;
    document.body.dataset.pageview = 'tasks';
    const week = taskWeeks[index];
    const cWeek = currentRouteWeekIndex(mentorDayIndex());
    const total = week.tasks.length;
    const doneCount = week.tasks.filter(t => isTaskComplete(t.id)).length;
    const pct = total ? Math.round(doneCount / total * 100) : 0;
    const statuses = week.tasks.map(taskStatus);

    // конфетти при впервые завершённой неделе (одноразово за сессию)
    let confetti = '';
    if (pct === 100 && !sessionStorage.getItem('wp-confetti-' + index)) {
      sessionStorage.setItem('wp-confetti-' + index, '1');
      confetti = `<div class="wp-confetti" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${(i % 7) * 0.12}s;--c:${['#7b3ff2', '#37cfc0', '#ffd76a', '#ff9f1c', '#a37bff'][i % 5]}"></i>`).join('')}</div>`;
    }

    content.innerHTML = `
      <div class="wp-page">
        <div class="kb-head wp-head">
          <h1 class="kb-title" aria-label="Задания">${[...'Задания'].map((l, i) => `<span style="--letter:${i}">${l}</span>`).join('')}</h1>
        </div>
        <nav class="wp-crumbs" aria-label="Навигация"><button data-wp-back>${iconSvg('home') !== '' ? '⌂' : '⌂'} Мой маршрут</button><span>›</span><b>Неделя ${index + 1}</b></nav>
        <section class="wp-banner">
          <div class="wp-banner-left">
            ${weekDecor()}
            <div class="wp-week-icon"><span>${index + 1}</span></div>
            <div class="wp-banner-text">
              <h2>Неделя ${index + 1}. ${esc(week.value)}</h2>
              <p>Выполни задания, чтобы закрепить знания и развить профессиональные навыки</p>
            </div>
          </div>
          <div class="wp-progress-card">
            <b>${doneCount} из ${total} ${total === 1 ? 'задания' : total < 5 ? 'заданий' : 'заданий'} выполнено</b>
            <div class="wp-progress-row"><div class="wp-bar"><i style="width:${pct}%"></i></div><span>${pct}%</span></div>
          </div>
        </section>
        <section class="wp-grid">${week.tasks.map((t, i) => taskCard(t, i)).join('')}</section>
        <section class="wp-iskorik-banner">
          <div class="wp-iskorik"><img src="assets/iskorik/iskorik-knowledge-transparent.webp" alt="Искорик"></div>
          <div class="wp-bubble">${esc(iskorikPhrase(statuses))}</div>
          <button class="wp-ask" data-wp-ask><span class="wp-ask-icon">◱</span> Спросить Искорика →</button>
        </section>
      </div>
      ${confetti}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- открытие задания поверх страницы недели ---------- */
  function openWeekTask(task) {
    if (!task) return showToast('Для этой недели пока нет заданий');
    if (!isTaskUnlocked(task.id)) return showToast('Задание пока недоступно');
    openTask(task.id);
  }
  // после закрытия модального задания — обновить статусы страницы недели
  modal.addEventListener('close', () => {
    if (wpWeek !== null && document.body.dataset.pageview === 'tasks') renderWeekPage(wpWeek);
  });

  /* ---------- обработчики ---------- */
  function openRouteWeekPage(index) {
    const week = taskWeeks[index];
    if (!week) return;
    renderWeekPage(index);
  }
  document.addEventListener('click', event => {
    // перехват выбора недели на карте маршрута: открываем страницу заданий недели
    const selectWeek = event.target.closest('[data-route-select-week]');
    if (selectWeek) {
      event.preventDefault();
      event.stopPropagation();
      openRouteWeekPage(Number(selectWeek.getAttribute('data-route-select-week')));
      return;
    }
    // кнопка «Перейти к заданиям недели» в правой панели маршрута
    const openTasks = event.target.closest('[data-route-open-tasks]');
    if (openTasks) {
      event.preventDefault();
      event.stopPropagation();
      openRouteWeekPage(Number(openTasks.getAttribute('data-route-open-tasks')));
      return;
    }
    const taskEl = event.target.closest('[data-wp-task]');
    if (taskEl) {
      const task = tasks.find(t => t.id === taskEl.getAttribute('data-wp-task'));
      openWeekTask(task);
      return;
    }
    if (event.target.closest('[data-wp-back]')) { wpWeek = null; setView('route'); return; }
    if (event.target.closest('[data-wp-ask]')) { openMascotChat(); return; }
  }, true);
})();
