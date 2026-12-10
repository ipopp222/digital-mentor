(function () {
  const displayInstitutions = [
    { title: 'МБУ МП МЦ «ПРОдвижение»', place: 'г. Алчевск', target: 'institution-0', image: 'assets/municipal/alchevsk/common-hall.jpg' },
    { title: 'МБУ «Стахановский многофункциональный молодёжный центр „РЕКОРД“»', place: 'г. Стаханов', target: 'institution-1' },
    { title: 'МБУ МП МЦ «Юность»', place: 'г. Луганск', target: 'institution-2' },
    { title: 'МБУ «Центр молодёжных инициатив „Гравитация“»', place: 'Краснодонский муниципальный округ', target: 'institution-3', image: 'assets/municipal/gravity/lobby.jpg' }
  ];

  const displaySpaces = [
    { title: 'Многофункциональный молодёжный центр в городе Свердловске', place: 'г. Свердловск', target: 'space-sverdlovsk' },
    { title: 'Молодёжное коворкинг-пространство «Наш центр»', place: 'г. Лутугино' },
    { title: 'Молодёжное пространство «Скрепка»', place: 'пгт Новоайдар' }
  ];

  const mapMunicipalities = [
    { name: 'Алчевск', x: 32, y: 69 },
    { name: 'Стаханов', x: 24, y: 65 },
    { name: 'Луганск', x: 54, y: 65 },
    { name: 'Краснодонский муниципальный округ', x: 74, y: 76 },
    { name: 'Свердловск', x: 70, y: 84 },
    { name: 'Лутугино', x: 50, y: 72 },
    { name: 'Новоайдар', x: 40, y: 50 }
  ];

  const icon = name => {
    const paths = {
      building: '<path d="M4 21h16M6 21V8h12v13M9 12h2M13 12h2M9 16h2M13 16h2M8 8l4-5 4 5"/>',
      planned: '<path d="M4 21h16M6 21V9h12v12M9 13h2M13 13h2M9 17h2M13 17h2M8 9l4-5 4 5"/><path d="M18 4v4M16 6h4"/>',
      pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.building}</svg>`;
  };

  function activeCard(item) {
    return `<button class="mi-active-card" data-industry="${item.target}">
      <span class="mi-active-visual">${item.image ? `<img src="${item.image}" alt="" loading="lazy">` : icon('building')}</span>
      <span class="mi-active-copy"><small>${item.place}</small><b>${item.title}</b></span><i>→</i>
    </button>`;
  }

  function plannedCard(place) {
    return `<article class="mi-planned-card"><span>${icon('planned')}</span><div><small>2027</small><b>${place}</b><p>Новый молодёжный центр</p></div></article>`;
  }

  function spaceCard(item, index) {
    return `<button class="mi-space-card" ${item.target ? `data-industry="${item.target}"` : `data-mi-space="${index}"`}><span>${icon('pin')}</span><div><b>${item.title}</b><small>${item.place}</small></div><i>→</i></button>`;
  }

  function renderMunicipalInfrastructurePage() {
    if (modal?.open) modal.close();
    document.body.dataset.pageview = 'knowledge';
    const activeCount = municipalInstitutionData.length;
    const plannedCount = plannedYouthCenters.length;
    const spacesCount = youthSpaces.length;
    content.innerHTML = `<main class="municipal-infrastructure-page">
      <nav class="ministry-breadcrumbs" aria-label="Хлебные крошки"><button data-kb-tab="all">База знаний</button><span>›</span><button data-kb-tab="structure">Структура отрасли</button><span>›</span><b>Муниципальная инфраструктура</b></nav>
      <header class="mi-hero">
        <div class="mi-hero-copy"><span>Молодёжная политика ЛНР</span><h1>Муниципальная инфраструктура</h1><p>Сеть муниципальных молодёжных центров и пространств на территории ЛНР</p><button data-kb-tab="structure">← Назад к структуре отрасли</button></div>
        <img class="mi-hero-iskorik" src="assets/iskorik/iskorik-municipal-door.gif?v=1" alt="Искорик открывает дверь в молодёжный центр">
        <div class="mi-hero-map" aria-label="Муниципалитеты, где работают молодёжные центры и пространства"><img src="assets/industry/lnr-outline.svg" alt="Контурная карта Луганской Народной Республики">${mapMunicipalities.map(item => `<span class="mi-map-point" style="--x:${item.x}%;--y:${item.y}%" title="${item.name}"><i></i><b>${item.name}</b></span>`).join('')}</div>
      </header>
      <section class="mi-counters" aria-label="Показатели муниципальной инфраструктуры">
        <article><b>${activeCount}</b><span>действующих муниципальных бюджетных учреждения</span></article>
        <article><b>${plannedCount}</b><span>молодёжных центра планируется открыть в 2027 году</span></article>
        <article><b>${spacesCount}</b><span>молодёжных пространства без права юридического лица</span></article>
      </section>
      <div class="mi-content-grid">
        <section class="mi-section mi-active-section"><header><span>${icon('building')}</span><div><h2>Действующие муниципальные бюджетные учреждения</h2><p>Откройте карточку учреждения, чтобы посмотреть доступные сведения.</p></div></header><div>${displayInstitutions.map(activeCard).join('')}</div></section>
        <div class="mi-side-column">
          <section class="mi-section mi-planned-section"><header><span>${icon('planned')}</span><div><h2>Планируемые к открытию в 2027 году</h2><p>Объекты находятся в планах создания.</p></div></header><div>${plannedYouthCenters.map(plannedCard).join('')}</div></section>
          <section class="mi-section mi-spaces-section"><header><span>${icon('pin')}</span><div><h2>Пространства без права юридического лица</h2></div></header><div>${displaySpaces.map(spaceCard).join('')}</div></section>
        </div>
      </div>
    </main>`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openSpaceInfo(index) {
    const item = displaySpaces[index];
    if (!item) return;
    let overlay = document.getElementById('miSpaceOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'miSpaceOverlay';
      overlay.className = 'mi-space-overlay';
      document.body.appendChild(overlay);
    }
    overlay.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${item.title}"><button data-mi-space-close aria-label="Закрыть">×</button><span>${icon('pin')}</span><small>Пространство без права юридического лица</small><h2>${item.title}</h2><p>${item.place}</p><em>Дополнительные подтверждённые сведения в материалах проекта не указаны.</em></section>`;
    overlay.classList.add('open');
    document.body.classList.add('mi-overlay-open');
  }

  window.renderMunicipalInfrastructurePage = renderMunicipalInfrastructurePage;
  document.addEventListener('click', event => {
    const space = event.target.closest('[data-mi-space]');
    if (space) return openSpaceInfo(Number(space.dataset.miSpace));
    if (event.target.closest('[data-mi-space-close]') || event.target.id === 'miSpaceOverlay') {
      document.getElementById('miSpaceOverlay')?.classList.remove('open');
      document.body.classList.remove('mi-overlay-open');
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      document.getElementById('miSpaceOverlay')?.classList.remove('open');
      document.body.classList.remove('mi-overlay-open');
    }
  });
})();
