(function () {
  const base = 'assets/municipal/gravity';
  const spaces = [
    { title: 'Пространство 1', note: 'Фотография пространства центра.', file: 'lecture.jpg' },
    { title: 'Пространство 2', note: 'Фотография пространства центра.', file: 'lobby.jpg' },
    { title: 'Пространство 3', note: 'Фотография пространства центра.', file: 'media-studio.jpg' },
    { title: 'Пространство 4', note: 'Фотография пространства центра.', file: 'first-movement.jpg' },
    { title: 'Пространство 5', note: 'Фотография пространства центра.', file: 'reception.jpg' },
    { title: 'Пространство 6', note: 'Фотография пространства центра.', file: 'lounge.jpg' },
    { title: 'Пространство 7', note: 'Фотография пространства центра.', file: 'computer-zone.jpg' },
    { title: 'Пространство 8', note: 'Фотография пространства центра.', file: 'game-zone.jpg' }
  ].map(item => ({ ...item, src: `${base}/${item.file}` }));

  const directions = [
    ['patriot', 'Патриотическое воспитание'],
    ['volunteer', 'Добровольчество и волонтёрство'],
    ['learn', 'Интеллектуальное развитие и творчество'],
    ['community', 'Досуг, молодые семьи и ЗОЖ'],
    ['safety', 'Профилактика асоциальных явлений']
  ];

  const icon = name => {
    const paths = {
      building: '<path d="M4 21h16M6 21V8h12v13M9 12h2M13 12h2M9 16h2M13 16h2M8 8l4-5 4 5"/>',
      address: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
      target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="m12 12 8-8M16 4h4v4"/>',
      patriot: '<path d="M5 21V4M6 5h11l-2 4 2 4H6"/>',
      volunteer: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
      learn: '<path d="m3 9 9-5 9 5-9 5-9-5Z"/><path d="M7 12v5c3 2 7 2 10 0v-5"/>',
      community: '<circle cx="9" cy="8" r="3"/><path d="M3 20c.5-4 2.5-6 6-6s5.5 2 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15 15c3-.6 5.5 1.2 6 5"/>',
      safety: '<path d="M12 3 4 6v5c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V6l-8-3Z"/><path d="m9 12 2 2 4-5"/>'
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.building}</svg>`;
  };

  function renderGravityPage() {
    if (modal?.open) modal.close();
    document.body.dataset.pageview = 'knowledge';
    content.innerHTML = `<main class="pro-movement-page gravity-page">
      <nav class="ministry-breadcrumbs" aria-label="Хлебные крошки"><button data-kb-tab="all">База знаний</button><span>›</span><button data-kb-tab="structure">Структура отрасли</button><span>›</span><button data-industry="institutions">Муниципальная инфраструктура</button><span>›</span><b>ЦМИ «Гравитация»</b></nav>
      <header class="pr-hero gravity-hero">
        <div class="pr-logo gravity-logo"><span>ГРАВИ</span><b>ТАЦИЯ</b></div>
        <div class="pr-hero-copy"><small>Муниципальное бюджетное учреждение</small><h1>МБУ «Центр молодёжных<br>инициатив „Гравитация“»</h1><p>Центр, где молодёжные идеи превращаются в проекты и реальные дела</p></div>
        <div class="pr-hero-map" aria-label="Расположение центра в Краснодоне"><img src="assets/industry/lnr-outline.svg" alt="Контурная карта Луганской Народной Республики"><span style="--x:78%;--y:72%"><i></i><b>Краснодон</b></span></div>
      </header>
      <section class="pr-info-grid">
        <article class="pr-main-photo"><img src="${base}/lobby.jpg" alt="Пространство центра Гравитация"></article>
        <article class="pr-director"><img src="${base}/director.webp" alt="Герман Приходько"><div><small>Директор</small><h2>Герман<br>Приходько</h2></div></article>
        <article class="pr-contacts">
          <div><span>${icon('address')}</span><div><small>Фактический адрес</small><p>ЛНР, м. о. Краснодонский</p><p>г. Краснодон</p><strong>ул. Микроцентр, д. 18</strong></div></div>
          <div><span>${icon('clock')}</span><div><small>Режим работы</small><p>Пн–пт: 08:00–18:00</p><strong>Сб: 09:00–18:00</strong></div></div>
          <nav class="gravity-social" aria-label="Официальные ресурсы центра"><a href="https://t.me/gravitttaciya" target="_blank" rel="noopener">Telegram <i>↗</i></a></nav>
        </article>
      </section>
      <section class="pr-focus-grid gravity-focus-grid">
        <article class="pr-mission"><span>${icon('target')}</span><div><small>Цель центра</small><h2>Создаём условия, в которых молодёжь может предлагать идеи, собирать команды и воплощать полезные проекты</h2></div></article>
        <article class="pr-directions gravity-directions-page"><h2>Направления работы</h2><div>${directions.map(([mark, title]) => `<article><span>${icon(mark)}</span><b>${title}</b></article>`).join('')}</div></article>
      </section>
      <section class="pr-spaces">
        <header><div><span>${icon('building')}</span><div><h2>Пространства «Гравитации»</h2><p>Восемь зон центра для общения, обучения, творчества и отдыха.</p></div></div><div class="pr-space-nav"><button data-gr-scroll="-1" aria-label="Предыдущие пространства">‹</button><button data-gr-scroll="1" aria-label="Следующие пространства">›</button></div></header>
        <div class="pr-spaces-track" id="grSpacesTrack">${spaces.map((space, index) => `<button class="pr-space-card" data-gr-photo="${index}"><img src="${space.src}" alt="${space.title}" loading="lazy"><span><b>${space.title}</b><small>${space.note}</small><i>Увеличить →</i></span></button>`).join('')}</div>
      </section>
    </main>`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openPhoto(index) {
    const active = (Number(index) + spaces.length) % spaces.length;
    const space = spaces[active];
    let viewer = document.getElementById('grPhotoViewer');
    if (!viewer) {
      viewer = document.createElement('div');
      viewer.id = 'grPhotoViewer';
      viewer.className = 'pr-photo-viewer';
      document.body.appendChild(viewer);
    }
    viewer.dataset.index = active;
    viewer.innerHTML = `<button class="pr-viewer-close" data-gr-close aria-label="Закрыть">×</button><button class="pr-viewer-arrow previous" data-gr-nav="-1" aria-label="Предыдущая фотография">‹</button><figure><img src="${space.src}" alt="${space.title}"><figcaption><span>${active + 1} / ${spaces.length}</span><b>${space.title}</b><small>${space.note}</small></figcaption></figure><button class="pr-viewer-arrow next" data-gr-nav="1" aria-label="Следующая фотография">›</button>`;
    viewer.classList.add('open');
    document.body.classList.add('pr-overlay-open');
  }

  function closePhoto() {
    document.getElementById('grPhotoViewer')?.classList.remove('open');
    document.body.classList.remove('pr-overlay-open');
  }

  window.renderGravityPage = renderGravityPage;
  document.addEventListener('click', event => {
    const photo = event.target.closest('[data-gr-photo]');
    if (photo) return openPhoto(Number(photo.dataset.grPhoto));
    const scroll = event.target.closest('[data-gr-scroll]');
    if (scroll) return document.getElementById('grSpacesTrack')?.scrollBy({ left: Number(scroll.dataset.grScroll) * 380, behavior: 'smooth' });
    const nav = event.target.closest('[data-gr-nav]');
    if (nav) return openPhoto(Number(document.getElementById('grPhotoViewer')?.dataset.index || 0) + Number(nav.dataset.grNav));
    if (event.target.closest('[data-gr-close]') || event.target.id === 'grPhotoViewer') return closePhoto();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closePhoto(); });
})();
