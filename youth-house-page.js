(function () {
  const base = 'assets/youth-house';
  const spaces = [
    { title: '1 лекторий', note: 'Пространство для встреч, лекций и открытого диалога.', folder: 'lecture-1', photos: 2 },
    { title: '2 лекторий', note: 'Комната для образовательных программ и командной работы.', folder: 'lecture-2', photos: 2 },
    { title: '3 лекторий', note: 'Уютная площадка для занятий, дискуссий и мастер-классов.', folder: 'lecture-3', photos: 2 },
    { title: '4 лекторий', note: 'Пространство для больших образовательных событий.', folder: 'lecture-4', photos: 4 },
    { title: 'Кабинет 310', note: 'Рабочее пространство для консультаций и проектных команд.', folder: 'office-310', photos: 2 },
    { title: 'Кафетерий', note: 'Место для отдыха, общения и неформальных встреч.', folder: 'cafeteria', photos: 2 },
    { title: 'МЦ «Квартира»', note: 'Многофункциональное пространство для молодёжных инициатив.', folder: 'mc-apartment', photos: 12 }
  ].map(space => ({
    ...space,
    images: Array.from({ length: space.photos }, (_, index) => `${base}/spaces/${space.folder}/photo-${String(index + 1).padStart(2, '0')}.jpg`)
  }));

  const eventPhotos = Array.from({ length: 16 }, (_, index) => ({
    src: `${base}/photo-${String(index + 2).padStart(2, '0')}.jpg`,
    title: `Жизнь Дома молодёжи · фото ${index + 1}`
  }));

  const icon = name => {
    const paths = {
      building: '<path d="M4 21h16M6 21V8h12v13M9 12h2M13 12h2M9 16h2M13 16h2M8 8l4-5 4 5"/>',
      address: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
      target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="m12 12 8-8M16 4h4v4"/>',
      project: '<path d="M5 20V4M6 5h11l-2 4 2 4H6"/>',
      learn: '<path d="m3 9 9-5 9 5-9 5-9-5Z"/><path d="M7 12v5c3 2 7 2 10 0v-5M21 9v6"/>',
      event: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M8 14h.01M12 14h.01M16 14h.01"/>',
      community: '<circle cx="9" cy="8" r="3"/><path d="M3 20c.5-4 2.5-6 6-6s5.5 2 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15 15c3-.6 5.5 1.2 6 5"/>',
      gallery: '<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="8" cy="10" r="2"/><path d="m4 18 5-5 4 4 3-3 4 4"/>'
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.building}</svg>`;
  };

  function spaceCard(space, index) {
    return `<button class="yh-space-card" data-yh-space="${index}" aria-label="Открыть пространство: ${space.title}">
      <img src="${space.images[0]}" alt="${space.title}" loading="lazy">
      <span><b>${space.title}</b><i>Открыть ${space.photos} фото →</i></span>
    </button>`;
  }

  function renderYouthHousePage() {
    if (modal?.open) modal.close();
    document.body.dataset.pageview = 'knowledge';
    content.innerHTML = `<main class="youth-house-page">
      <nav class="ministry-breadcrumbs" aria-label="Хлебные крошки"><button data-kb-tab="all">База знаний</button><span>›</span><button data-kb-tab="structure">Структура отрасли</button><span>›</span><b>ГБУ МП ЛНР МЦ «Дом молодёжи»</b></nav>

      <header class="yh-hero">
        <div class="yh-logo"><img src="${base}/logo-house.jpg" alt="Логотип Дома молодёжи"></div>
        <div class="yh-hero-copy"><small>Подведомственное учреждение Министерства молодёжной политики ЛНР</small><h1>ГБУ МП ЛНР МЦ<br>«Дом молодёжи»</h1><p>Пространство для проектов, обучения и общения молодёжи</p></div>
        <img class="yh-map" src="assets/industry/lnr-outline.svg" alt="" aria-hidden="true">
        <img class="yh-lineart" src="${base}/dm-lineart.png" alt="" aria-hidden="true">
      </header>

      <section class="yh-info-grid" aria-label="Основная информация">
        <article class="yh-building-card"><img src="${base}/photo-01.jpg" alt="Здание Дома молодёжи"></article>
        <article class="yh-director-card"><img src="${base}/director.jpg" alt="Сычёва Анна Фёдоровна"><div><small>Директор</small><h2>Сычёва<br>Анна Фёдоровна</h2></div></article>
        <article class="yh-contact-card">
          <div><span>${icon('address')}</span><div><small>Адреса</small><p>г. Луганск, ул. Алексеева, д. 7</p><p>г. Луганск, ул. Железнодорожная, д. 8</p><nav class="yh-social-links" aria-label="Дом молодёжи в социальных сетях"><a href="https://max.ru/id9403014771_gos" target="_blank" rel="noopener">MAX <i>↗</i></a><a href="https://vk.com/vcentre_lnr" target="_blank" rel="noopener">ВКонтакте <i>↗</i></a></nav></div></div>
          <div><span>${icon('clock')}</span><div><small>График работы</small><strong>От зари до зари</strong></div></div>
        </article>
      </section>

      <section class="yh-purpose-grid">
        <article class="yh-mission-card"><span>${icon('target')}</span><div><h2>Наша миссия</h2><p>Создаём возможности для развития, самореализации и общения молодёжи ЛНР.</p></div></article>
        <article class="yh-directions-card"><h2>Направления работы</h2><div>
          ${[['project', 'Проекты и инициативы'], ['learn', 'Обучение и развитие'], ['event', 'События и форумы'], ['community', 'Сообщество молодёжи']].map(([mark, title]) => `<details><summary><span>${icon(mark)}</span><b>${title}</b></summary><p>Открыто для молодёжных команд и участников.</p></details>`).join('')}
        </div></article>
      </section>

      <section class="yh-spaces-section">
        <header><div><span>${icon('building')}</span><div><h2>Пространства Дома молодёжи</h2><p>Семь площадок для учёбы, проектов, встреч и общения.</p></div></div><button data-yh-toggle-spaces>Посмотреть все пространства <i>→</i></button></header>
        <div class="yh-carousel-shell"><button class="yh-carousel-arrow previous" data-yh-carousel="-1" aria-label="Предыдущие пространства">‹</button><div class="yh-spaces-track" id="yhSpacesTrack">${spaces.map(spaceCard).join('')}</div><button class="yh-carousel-arrow next" data-yh-carousel="1" aria-label="Следующие пространства">›</button></div>
      </section>

      <section class="yh-life-section">
        <header><div><span>${icon('gallery')}</span><div><h2>Жизнь Дома молодёжи</h2><p>События, встречи и проекты в фотографиях.</p></div></div><div class="yh-life-nav"><button data-yh-life="-1" aria-label="Предыдущие фотографии">‹</button><button data-yh-life="1" aria-label="Следующие фотографии">›</button></div></header>
        <div class="yh-life-track" id="yhLifeTrack">${eventPhotos.map((photo, index) => `<button data-yh-event-photo="${index}" aria-label="Увеличить фотографию ${index + 1}"><img src="${photo.src}" alt="${photo.title}" loading="lazy"><span>＋</span></button>`).join('')}</div>
      </section>
    </main>`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openSpace(index) {
    const space = spaces[index];
    if (!space) return;
    let dialog = document.getElementById('yhSpaceDialog');
    if (!dialog) {
      dialog = document.createElement('div');
      dialog.id = 'yhSpaceDialog';
      dialog.className = 'yh-overlay';
      document.body.appendChild(dialog);
    }
    dialog.innerHTML = `<section class="yh-space-detail" role="dialog" aria-modal="true" aria-label="${space.title}"><button class="yh-overlay-close" data-yh-overlay-close aria-label="Закрыть">×</button><header><small>Пространство Дома молодёжи</small><h2>${space.title}</h2><p>${space.note}</p></header><div>${space.images.map((src, photoIndex) => `<button data-yh-space-photo="${index}:${photoIndex}" aria-label="Увеличить фотографию"><img src="${src}" alt="${space.title} · фото ${photoIndex + 1}"></button>`).join('')}</div></section>`;
    dialog.classList.add('open');
    document.body.classList.add('yh-overlay-open');
  }

  function openViewer(items, index) {
    const active = (Number(index) + items.length) % items.length;
    const item = items[active];
    let viewer = document.getElementById('yhPhotoViewer');
    if (!viewer) {
      viewer = document.createElement('div');
      viewer.id = 'yhPhotoViewer';
      viewer.className = 'yh-photo-viewer';
      document.body.appendChild(viewer);
    }
    viewer._items = items;
    viewer.dataset.index = active;
    viewer.innerHTML = `<button class="yh-viewer-close" data-yh-viewer-close aria-label="Закрыть">×</button><button class="yh-viewer-arrow previous" data-yh-viewer-nav="-1" aria-label="Предыдущая фотография">‹</button><figure><img src="${item.src}" alt="${item.title}"><figcaption>${active + 1} / ${items.length} · ${item.title}</figcaption></figure><button class="yh-viewer-arrow next" data-yh-viewer-nav="1" aria-label="Следующая фотография">›</button>`;
    viewer.classList.add('open');
    document.body.classList.add('yh-overlay-open');
  }

  function closeOverlay(target) {
    target?.classList.remove('open');
    if (!document.querySelector('.yh-overlay.open, .yh-photo-viewer.open')) document.body.classList.remove('yh-overlay-open');
  }

  window.renderYouthHousePage = renderYouthHousePage;

  document.addEventListener('click', event => {
    const spaceButton = event.target.closest('[data-yh-space]');
    if (spaceButton) return openSpace(Number(spaceButton.dataset.yhSpace));
    const spacePhoto = event.target.closest('[data-yh-space-photo]');
    if (spacePhoto) {
      const [spaceIndex, photoIndex] = spacePhoto.dataset.yhSpacePhoto.split(':').map(Number);
      const items = spaces[spaceIndex].images.map((src, index) => ({ src, title: `${spaces[spaceIndex].title} · фото ${index + 1}` }));
      return openViewer(items, photoIndex);
    }
    const eventPhoto = event.target.closest('[data-yh-event-photo]');
    if (eventPhoto) return openViewer(eventPhotos, Number(eventPhoto.dataset.yhEventPhoto));
    const carousel = event.target.closest('[data-yh-carousel]');
    if (carousel) return document.getElementById('yhSpacesTrack')?.scrollBy({ left: Number(carousel.dataset.yhCarousel) * 360, behavior: 'smooth' });
    const life = event.target.closest('[data-yh-life]');
    if (life) return document.getElementById('yhLifeTrack')?.scrollBy({ left: Number(life.dataset.yhLife) * 420, behavior: 'smooth' });
    const toggle = event.target.closest('[data-yh-toggle-spaces]');
    if (toggle) {
      const section = toggle.closest('.yh-spaces-section');
      const expanded = section.classList.toggle('show-all');
      toggle.innerHTML = expanded ? 'Свернуть пространства <i>↑</i>' : 'Посмотреть все пространства <i>→</i>';
      return;
    }
    const viewerNav = event.target.closest('[data-yh-viewer-nav]');
    if (viewerNav) {
      const viewer = document.getElementById('yhPhotoViewer');
      return openViewer(viewer._items, Number(viewer.dataset.index) + Number(viewerNav.dataset.yhViewerNav));
    }
    if (event.target.closest('[data-yh-viewer-close]') || event.target.id === 'yhPhotoViewer') return closeOverlay(document.getElementById('yhPhotoViewer'));
    if (event.target.closest('[data-yh-overlay-close]') || event.target.id === 'yhSpaceDialog') return closeOverlay(document.getElementById('yhSpaceDialog'));
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    closeOverlay(document.getElementById('yhPhotoViewer'));
    closeOverlay(document.getElementById('yhSpaceDialog'));
  });
})();
