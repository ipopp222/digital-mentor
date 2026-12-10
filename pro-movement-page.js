(function () {
  const base = 'assets/municipal/alchevsk';
  const spaces = [
    { title: 'Зона ресепшен', note: 'Первое знакомство с центром и навигация по его возможностям.', file: 'reception.jpg' },
    { title: 'Общий зал', note: 'Открытая площадка для встреч, событий и командной работы.', file: 'common-hall.jpg' },
    { title: 'Пространство Движения Первых', note: 'Место для инициатив, общения и совместных проектов.', file: 'first-movement.jpg' },
    { title: 'Пространство досуга 1', note: 'Зона для отдыха, общения и свободного времени.', file: 'leisure-1.jpg' },
    { title: 'Пространство досуга 2', note: 'Ещё одна точка для неформальных встреч и занятий.', file: 'leisure-2.jpg' },
    { title: 'Фудкорт', note: 'Уютная зона для перерыва и общения.', file: 'food-court.jpg' }
  ].map(item => ({ ...item, src: `${base}/${item.file}` }));

  const icon = name => {
    const paths = {
      building: '<path d="M4 21h16M6 21V8h12v13M9 12h2M13 12h2M9 16h2M13 16h2M8 8l4-5 4 5"/>',
      address: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
      target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="m12 12 8-8M16 4h4v4"/>',
      people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c.5-4 2.5-6 6-6s5.5 2 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15 15c3-.6 5.5 1.2 6 5"/>',
      policy: '<path d="M5 21V4M6 5h11l-2 4 2 4H6"/>',
      project: '<path d="m4 17 5-5 3 3 7-8M15 7h4v4"/>'
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.building}</svg>`;
  };

  function renderProMovementPage() {
    if (modal?.open) modal.close();
    document.body.dataset.pageview = 'knowledge';
    content.innerHTML = `<main class="pro-movement-page">
      <nav class="ministry-breadcrumbs" aria-label="Хлебные крошки"><button data-kb-tab="all">База знаний</button><span>›</span><button data-kb-tab="structure">Структура отрасли</button><span>›</span><button data-industry="institutions">Муниципальная инфраструктура</button><span>›</span><b>МБУ МП МЦ «ПРОдвижение»</b></nav>
      <header class="pr-hero">
        <div class="pr-logo"><span>ПРО</span><b>движение</b></div>
        <div class="pr-hero-copy"><small>Муниципальное бюджетное учреждение молодёжной политики</small><h1>МБУ МП МЦ<br>«ПРОдвижение»</h1><p>Молодёжное пространство для общения, развития инициатив и реализации проектов</p></div>
        <div class="pr-hero-map" aria-label="Расположение центра в Алчевске"><img src="assets/industry/lnr-outline.svg" alt="Контурная карта Луганской Народной Республики"><span style="--x:38%;--y:61%"><i></i><b>Алчевск</b></span></div>
      </header>
      <section class="pr-info-grid">
        <article class="pr-main-photo"><img src="${base}/reception.jpg" alt="Зона ресепшен центра ПРОдвижение"></article>
        <article class="pr-director"><img src="${base}/director.jpg" alt="Богданцева Анна"><div><small>Директор</small><h2>Богданцева<br>Анна</h2></div></article>
        <article class="pr-contacts">
          <div><span>${icon('address')}</span><div><small>Фактический адрес</small><p>ЛНР, г. Алчевск</p><strong>ул. Липовенко, д. 2</strong></div></div>
          <div><span>${icon('clock')}</span><div><small>Режим работы</small><strong>Вт–сб: 09:00–18:00</strong></div></div>
          <nav aria-label="Официальные ресурсы центра"><a href="https://max.ru/channel_molod" target="_blank" rel="noopener">MAX <i>↗</i></a><a href="https://vk.ru/club234265014" target="_blank" rel="noopener">ВКонтакте <i>↗</i></a></nav>
        </article>
      </section>
      <section class="pr-focus-grid">
        <article class="pr-mission"><span>${icon('target')}</span><div><small>Цель центра</small><h2>Помогаем молодёжи Алчевска превращать идеи в проекты, находить единомышленников и развивать свой город</h2></div></article>
        <article class="pr-directions"><h2>Направления работы</h2><div>
          <article><span>${icon('people')}</span><b>Социализация, саморазвитие и самореализация</b></article>
          <article><span>${icon('policy')}</span><b>Реализация направлений молодёжной политики</b></article>
          <article><span>${icon('project')}</span><b>Поддержка инициатив, проектов и мероприятий</b></article>
        </div></article>
      </section>
      <section class="pr-spaces">
        <header><div><span>${icon('building')}</span><div><h2>Пространства центра</h2><p>Шесть площадок для встреч, проектов, событий и отдыха.</p></div></div><div class="pr-space-nav"><button data-pr-scroll="-1" aria-label="Предыдущие пространства">‹</button><button data-pr-scroll="1" aria-label="Следующие пространства">›</button></div></header>
        <div class="pr-spaces-track" id="prSpacesTrack">${spaces.map((space, index) => `<button class="pr-space-card" data-pr-photo="${index}"><img src="${space.src}" alt="${space.title}" loading="lazy"><span><b>${space.title}</b><small>${space.note}</small><i>Увеличить →</i></span></button>`).join('')}</div>
      </section>
    </main>`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openPhoto(index) {
    const active = (Number(index) + spaces.length) % spaces.length;
    const space = spaces[active];
    let viewer = document.getElementById('prPhotoViewer');
    if (!viewer) {
      viewer = document.createElement('div');
      viewer.id = 'prPhotoViewer';
      viewer.className = 'pr-photo-viewer';
      document.body.appendChild(viewer);
    }
    viewer.dataset.index = active;
    viewer.innerHTML = `<button class="pr-viewer-close" data-pr-close aria-label="Закрыть">×</button><button class="pr-viewer-arrow previous" data-pr-nav="-1" aria-label="Предыдущая фотография">‹</button><figure><img src="${space.src}" alt="${space.title}"><figcaption><span>${active + 1} / ${spaces.length}</span><b>${space.title}</b><small>${space.note}</small></figcaption></figure><button class="pr-viewer-arrow next" data-pr-nav="1" aria-label="Следующая фотография">›</button>`;
    viewer.classList.add('open');
    document.body.classList.add('pr-overlay-open');
  }

  function closePhoto() {
    document.getElementById('prPhotoViewer')?.classList.remove('open');
    document.body.classList.remove('pr-overlay-open');
  }

  window.renderProMovementPage = renderProMovementPage;
  document.addEventListener('click', event => {
    const photo = event.target.closest('[data-pr-photo]');
    if (photo) return openPhoto(Number(photo.dataset.prPhoto));
    const scroll = event.target.closest('[data-pr-scroll]');
    if (scroll) return document.getElementById('prSpacesTrack')?.scrollBy({ left: Number(scroll.dataset.prScroll) * 380, behavior: 'smooth' });
    const nav = event.target.closest('[data-pr-nav]');
    if (nav) return openPhoto(Number(document.getElementById('prPhotoViewer')?.dataset.index || 0) + Number(nav.dataset.prNav));
    if (event.target.closest('[data-pr-close]') || event.target.id === 'prPhotoViewer') return closePhoto();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closePhoto(); });
})();
