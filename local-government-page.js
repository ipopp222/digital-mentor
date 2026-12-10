(function () {
  const pinIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  const searchIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>';

  function getDepartments() {
    return [...municipalDepartments]
      .map(([area, department]) => ({ area, department: department || 'Информация уточняется' }))
      .sort((a, b) => a.area.localeCompare(b.area, 'ru'));
  }

  function renderCards(items) {
    const grid = document.getElementById('lgMunicipalityGrid');
    const empty = document.getElementById('lgEmpty');
    const count = document.getElementById('lgResultCount');
    if (!grid || !empty || !count) return;
    grid.innerHTML = items.map(item => `<article class="lg-municipality-card"><span class="lg-pin">${pinIcon}</span><div><h3>${escapeHtml(item.area)}</h3><p>${escapeHtml(item.department)}</p></div></article>`).join('');
    grid.hidden = !items.length;
    empty.hidden = Boolean(items.length);
    count.textContent = items.length === municipalDepartments.length ? `Все ${items.length} муниципальных образований` : `Найдено: ${items.length}`;
  }

  function renderLocalGovernmentPage() {
    if (modal?.open) modal.close();
    document.body.dataset.pageview = 'knowledge';
    const departments = getDepartments();
    const municipalCount = departments.filter(item => /муниципальный округ/i.test(item.area)).length;
    const urbanCount = departments.filter(item => /городской округ/i.test(item.area)).length;

    content.innerHTML = `<main class="local-government-page">
      <nav class="ministry-breadcrumbs" aria-label="Хлебные крошки"><button data-kb-tab="all">База знаний</button><span>›</span><button data-kb-tab="structure">Структура отрасли</button><span>›</span><b>Органы местного самоуправления ЛНР</b></nav>
      <section class="lg-hero">
        <div class="lg-hero-copy"><span>Муниципальный уровень</span><h1>Органы местного самоуправления</h1><p>Структурные подразделения администраций городских и муниципальных округов, ответственные за реализацию молодёжной политики</p></div>
        <div class="lg-hero-art" aria-hidden="true">
          <svg class="lg-building" viewBox="0 0 260 190"><path d="M24 169h212M45 160h170M58 72h144v88H58zM48 66l82-45 82 45zM74 82v68M103 82v68M132 82v68M161 82v68M190 82v68M50 151h160M37 169v-9h186v9"/><path d="M88 50h84M130 24v-13M119 11h22"/></svg>
        </div>
        <div class="lg-stats">
          <article><b>${departments.length}</b><div><strong>Муниципальных образований</strong><span>Луганской Народной Республики</span></div></article>
          <article><b>${municipalCount}</b><div><strong>Муниципальных округов</strong><span>Структурные подразделения администраций</span></div></article>
          <article><b>${urbanCount}</b><div><strong>Городских округов</strong><span>Структурные подразделения администраций</span></div></article>
        </div>
      </section>
      <section class="lg-register">
        <header><div><span class="lg-section-icon">${pinIcon}</span><div><h2>Муниципальные образования ЛНР</h2><p>Подразделения, ответственные за реализацию молодёжной политики</p></div></div><strong id="lgResultCount">Все ${departments.length} муниципальных образований</strong></header>
        <label class="lg-search"><span>${searchIcon}</span><input id="lgMunicipalitySearch" type="search" placeholder="Найти муниципальное образование" autocomplete="off" aria-label="Найти муниципальное образование"></label>
        <div class="lg-municipality-grid" id="lgMunicipalityGrid"></div>
        <div class="lg-empty" id="lgEmpty" hidden><span>${searchIcon}</span><h3>Ничего не найдено</h3><p>Проверьте название муниципального образования или подразделения.</p></div>
      </section>
    </main>`;
    renderCards(departments);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  document.addEventListener('input', event => {
    if (event.target.id !== 'lgMunicipalitySearch') return;
    const query = event.target.value.trim().toLocaleLowerCase('ru');
    const matches = getDepartments().filter(item => `${item.area} ${item.department}`.toLocaleLowerCase('ru').includes(query));
    renderCards(matches);
  });

  window.renderLocalGovernmentPage = renderLocalGovernmentPage;
})();
