(function () {
  let ministryTab = 'overview';

  const lnrOutline = 'assets/industry/lnr-outline.svg';
  const tabs = [
    ['overview', 'Общая информация'],
    ['structure', 'Структура'],
    ['functions', 'Функции и полномочия'],
    ['leadership', 'Руководство'],
    ['contacts', 'Контакты']
  ];

  const icon = name => {
    const paths = {
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
      structure: '<path d="M12 4v5M6 20v-5h12v5M6 15v-3h12v3"/><rect x="9" y="2" width="6" height="4" rx="1"/><rect x="3" y="18" width="6" height="4" rx="1"/><rect x="15" y="18" width="6" height="4" rx="1"/>',
      functions: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 12 2.4 2.4L16 9M8 7h5"/>',
      leadership: '<circle cx="9" cy="8" r="3"/><path d="M3.5 20c.5-4 2.5-6 5.5-6s5 2 5.5 6M16 8.5a2.5 2.5 0 1 1 0 5M16 15c2.7.2 4.3 1.8 4.7 5"/>',
      contacts: '<path d="M5 4h4l2 5-3 2a15 15 0 0 0 5 5l2-3 5 2v4c0 1-1 2-2 2C10 20 4 14 3 6c0-1 1-2 2-2Z"/>',
      state: '<path d="M4 20h16M6 17h12M7 17V9h10v8M5 9l7-5 7 5Z"/>',
      project: '<path d="m4 17 5-5 3 3 7-8M15 7h4v4"/>',
      volunteer: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
      patriot: '<path d="M5 21V4M6 5h11l-2 4 2 4H6"/>',
      career: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 12h16"/>',
      infrastructure: '<path d="M4 20h16M6 20V9h12v11M9 13h2M13 13h2M9 17h2M13 17h2M8 9l4-5 4 5"/>',
      ngo: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c.5-4 2.2-6 5-6s4.5 2 5 6M14 15c3.5-.5 5.8 1.2 6.3 5"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
      address: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.info}</svg>`;
  };

  const directions = [
    ['project', 'Молодёжные проекты и инициативы'],
    ['volunteer', 'Добровольчество'],
    ['patriot', 'Патриотическое воспитание'],
    ['career', 'Профессиональное развитие'],
    ['infrastructure', 'Молодёжная инфраструктура и досуг'],
    ['ngo', 'Молодёжные объединения и НКО'],
    ['globe', 'Межрегиональное и международное сотрудничество']
  ];

  const tasks = [
    'Государственное управление и регулирование в сфере молодёжной политики.',
    'Разработка и реализация мер государственной молодёжной политики.',
    'Создание условий для участия молодёжи в общественной, научной, спортивной, культурной и социально-экономической жизни.',
    'Формирование нравственных и смысловых ориентиров молодёжи.',
    'Координация и контроль деятельности подведомственных учреждений.',
    'Развитие международного сотрудничества.'
  ];

  const functionGroups = [
    {
      icon: 'state', title: 'Политика и программы', lead: 'От стратегии до региональных мероприятий',
      tags: ['программы', 'нормативные акты', 'мониторинг'],
      items: [
        'Разработка и реализация региональных и межмуниципальных программ.',
        'Нормативно-правовое регулирование и подготовка проектов актов.',
        'Мониторинг молодёжной политики, анализ практики и совершенствование законодательства.',
        'Социальная и правовая защита молодёжи.'
      ]
    },
    {
      icon: 'project', title: 'Возможности для молодёжи', lead: 'Инициативы, труд, творчество и развитие',
      tags: ['проекты', 'таланты', 'студотряды'],
      items: [
        'Поддержка общественно значимых инициатив и молодёжных проектов.',
        'Вовлечение в предпринимательскую, трудовую и добровольческую деятельность.',
        'Развитие студенческих отрядов, талантливой молодёжи и молодых учёных.',
        'Организация содержательного досуга, форумов, конкурсов и фестивалей.'
      ]
    },
    {
      icon: 'patriot', title: 'Воспитание и безопасность', lead: 'Ценности, здоровье и профилактика рисков',
      tags: ['патриотизм', 'семья', 'ЗОЖ'],
      items: [
        'Патриотическое и нравственное воспитание, сохранение преемственности поколений.',
        'Поддержка традиционных семейных ценностей и ответственного родительства.',
        'Популяризация здорового образа жизни и профилактика асоциальных явлений.',
        'Профилактика терроризма, радикализма и экстремизма в молодёжной среде.'
      ]
    },
    {
      icon: 'ngo', title: 'Партнёрство и объединения', lead: 'Общественные организации и сотрудничество',
      tags: ['НКО', 'волонтёры', 'международные связи'],
      items: [
        'Координация молодёжных и детских общественных организаций.',
        'Консультационная, методическая и информационная поддержка социально ориентированных НКО.',
        'Поддержка добровольческой деятельности и взаимодействие с муниципалитетами.',
        'Межрегиональное и международное сотрудничество, проведение мероприятий.'
      ]
    },
    {
      icon: 'infrastructure', title: 'Подведомственные учреждения', lead: 'Учредитель, координатор и контроль',
      tags: ['уставы', 'госзадание', 'имущество'],
      items: [
        'Создание, реорганизация и ликвидация учреждений; утверждение уставов.',
        'Назначение руководителей, согласование структуры и штатного расписания.',
        'Формирование государственного задания и финансовое обеспечение его выполнения.',
        'Контроль деятельности, имущества, расходов и организация ремонтных работ.'
      ]
    },
    {
      icon: 'functions', title: 'Обеспечение работы', lead: 'Обращения, кадры, документы и правовая помощь',
      tags: ['граждане', 'кадры', 'отчётность'],
      items: [
        'Приём граждан и рассмотрение обращений в установленные сроки.',
        'Кадровое, архивное, документационное и мобилизационное обеспечение.',
        'Государственные закупки, ведомственная отчётность и представительство в судах.',
        'Бесплатная юридическая помощь по вопросам компетенции Министерства.'
      ]
    }
  ];

  function overview() {
    return `<div class="ministry-overview-grid">
      <div class="ministry-main-column">
        <section class="ministry-card ministry-about-card">
          <div class="ministry-photo-placeholder" aria-label="Место для фотографии сотрудников Министерства"></div>
          <div><h2>О Министерстве</h2><p>Министерство молодёжной политики Луганской Народной Республики (ММП ЛНР) — исполнительный орган ЛНР, осуществляющий реализацию государственной молодёжной политики на территории Республики.</p><p>Министерство обеспечивает нормативно-правовое регулирование в сфере молодёжной политики, координирует и контролирует деятельность подведомственных учреждений в пределах своих полномочий, осуществляет международное сотрудничество и другие предусмотренные законодательством функции.</p></div>
        </section>
        <div class="ministry-facts">
          <article><b>2023 год</b><span>образование Министерства</span></article>
          <article><b>ММП ЛНР</b><span>сокращённое наименование</span></article>
          <article><b>1 учреждение</b><span>ГБУ МП ЛНР МЦ «Дом молодёжи»</span></article>
        </div>
        <section class="ministry-house-callout"><span>${icon('infrastructure')}</span><div><small>Подведомственное учреждение</small><h2>ГБУ МП ЛНР МЦ «Дом молодёжи»</h2><p>Единственное подведомственное учреждение Министерства.</p></div><button data-ministry-house>Подробнее <i>→</i></button></section>
      </div>
      <div class="ministry-side-column">
        <section class="ministry-card ministry-tasks"><h2>Основные задачи</h2><ul>${tasks.map((task, index) => `<li><i>${String(index + 1).padStart(2, '0')}</i><span>${task}</span></li>`).join('')}</ul></section>
        <section class="ministry-card ministry-directions"><h2>Ключевые направления деятельности</h2><div>${directions.map(([mark, title]) => `<article><span>${icon(mark)}</span><b>${title}</b></article>`).join('')}</div></section>
      </div>
    </div>`;
  }

  function structure() {
    return `<section class="ministry-content-card ministry-structure-page"><header><span>${icon('structure')}</span><div><h2>Структура Министерства</h2><p>Руководство и восемь структурных подразделений.</p></div></header>
      <div class="ministry-org-lead"><article><small>Министр</small><b>Голубович Михаил Артемович</b></article><div><article><small>Руководство</small><b>Первый заместитель Министра</b></article><article><small>Руководство</small><b>Заместитель Министра</b></article></div></div>
      <div class="ministry-org-support"><span>Главный специалист</span><span>Аудитор</span></div>
      <div class="ministry-departments">${ministryDepartments.map((department, index) => `<details><summary><i>${String(index + 1).padStart(2, '0')}</i><b>${department}</b><span>＋</span></summary><div><p>Структурное подразделение Министерства молодёжной политики ЛНР.</p><small>Подробные сведения о руководителе и контактах подразделения в подтверждённых материалах не указаны.</small></div></details>`).join('')}</div>
    </section>`;
  }

  function functions() {
    return `<section class="ministry-content-card ministry-functions-page"><header><span>${icon('functions')}</span><div><h2>Функции и полномочия</h2><p>Навигация по основным направлениям деятельности Министерства.</p></div></header>
      <div class="ministry-function-intro"><div><b>Чем занимается Министерство — коротко и по направлениям</b></div><img src="assets/iskorik/iskorik-ministry-joy.gif?v=1" alt="Радостный Искорик"></div>
      <div class="ministry-function-grid">${functionGroups.map((group, index) => `<details><summary><span class="ministry-function-icon">${icon(group.icon)}</span><span class="ministry-function-copy"><small>${String(index + 1).padStart(2, '0')}</small><b>${group.title}</b><em>${group.lead}</em><span class="ministry-function-tags">${group.tags.map(tag => `<i>${tag}</i>`).join('')}</span></span><strong>＋</strong></summary><div><ul>${group.items.map(item => `<li>${item}</li>`).join('')}</ul></div></details>`).join('')}</div>
    </section>`;
  }

  function leadership() {
    return `<section class="ministry-content-card ministry-leadership-page"><header><span>${icon('leadership')}</span><div><h2>Руководство</h2><p>Только сведения, подтверждённые материалами проекта.</p></div></header><div class="ministry-leaders">
      <article class="featured"><div class="ministry-leader-photo"><img src="Голубович М.А..jpg" alt="Голубович Михаил Артемович"></div><small>Министр молодёжной политики ЛНР</small><h3>Голубович<br>Михаил Артемович</h3></article>
    </div></section>`;
  }

  function contacts() {
    return `<section class="ministry-content-card ministry-contacts-page"><header><span>${icon('contacts')}</span><div><h2>Контакты</h2><p>Адрес, официальный сайт и график работы Министерства.</p></div></header><div class="ministry-contact-grid">
      <div class="ministry-address"><span>${icon('address')}</span><div><small>Адрес</small><h3>площадь Героев Великой Отечественной войны, д. 3а, г. Луганск, г. о. Луганский, Луганская Народная Республика, 291016</h3></div></div>
      <a class="ministry-site-card" href="https://minmol.lpr-reg.ru/" target="_blank" rel="noopener"><span>${icon('globe')}</span><div><small>Официальный сайт</small><b>minmol.lpr-reg.ru</b></div><i>↗</i></a>
      <div class="ministry-schedule"><span>${icon('info')}</span><div><small>График работы</small><ul><li><b>Понедельник — четверг</b><span>09:00–18:00</span></li><li><b>Пятница</b><span>09:00–16:45</span></li><li><b>Суббота, воскресенье</b><span>выходные дни</span></li></ul></div></div>
    </div><nav class="ministry-social-links" aria-label="Министерство в социальных сетях"><a href="https://max.ru/minmol_lnr" target="_blank" rel="noopener"><b>MAX</b><span>Официальный канал</span><i>↗</i></a><a href="https://vk.com/minmol_lpr" target="_blank" rel="noopener"><b>ВКонтакте</b><span>Официальная страница</span><i>↗</i></a></nav></section>`;
  }

  function renderBody() {
    if (ministryTab === 'structure') return structure();
    if (ministryTab === 'functions') return functions();
    if (ministryTab === 'leadership') return leadership();
    if (ministryTab === 'contacts') return contacts();
    return overview();
  }

  function renderMinistryPage(tab = ministryTab) {
    ministryTab = tabs.some(([id]) => id === tab) ? tab : 'overview';
    document.body.dataset.pageview = 'knowledge';
    content.innerHTML = `<main class="ministry-page">
      <nav class="ministry-breadcrumbs" aria-label="Хлебные крошки"><button data-kb-tab="all">База знаний</button><span>›</span><button data-kb-tab="structure">Структура отрасли</button><span>›</span><b>Министерство молодёжной политики ЛНР</b></nav>
      <header class="ministry-hero">
        <div class="ministry-hero-logo"><img src="assets/industry/logo-mmp-lnr.png" alt="Официальный логотип Министерства молодёжной политики ЛНР"></div>
        <div class="ministry-hero-copy"><h1>Министерство молодёжной политики ЛНР</h1><p>Исполнительный орган Луганской Народной Республики в сфере государственной молодёжной политики</p></div>
        <img class="ministry-hero-map" src="${lnrOutline}" alt="" aria-hidden="true">
      </header>
      <nav class="ministry-tabs" aria-label="Разделы страницы Министерства">${tabs.map(([id, label]) => `<button class="${ministryTab === id ? 'active' : ''}" data-ministry-tab="${id}">${icon(id)}<span>${label}</span></button>`).join('')}</nav>
      <div class="ministry-tab-content">${renderBody()}</div>
    </main>`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  window.renderMinistryPage = renderMinistryPage;

  document.addEventListener('click', event => {
    const tab = event.target.closest('[data-ministry-tab]');
    if (tab) return renderMinistryPage(tab.dataset.ministryTab);
    if (event.target.closest('[data-ministry-house]')) return openIndustrySection('youth-house');
  });
})();
