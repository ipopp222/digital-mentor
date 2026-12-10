(function () {
  let query = '';
  let direction = '';

  const icons = {
    groups: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2.5 20c.5-4 2.4-6 5.5-6s5 2 5.5 6M10.5 20c.5-4 2.4-6 5.5-6s5 2 5.5 6"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="m12 12 8-8M16 4h4v4"/>',
    partnership: '<path d="m3 12 4-4 4 3 3-3 7 7-4 4-3-3-3 3-8-7Z"/><path d="m7 8 3-3 4 3M5 14l-2 2 3 3 2-2M16 18l2 2 3-3-2-2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    filter: '<path d="M4 5h16l-6 7v6l-4 2v-8L4 5Z"/>',
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c.6-4.5 3.1-7 7-7s6.4 2.5 7 7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    chat: '<path d="M4 5h16v11H9l-5 4V5Z"/><circle cx="9" cy="10.5" r=".5"/><circle cx="15" cy="10.5" r=".5"/>',
    plane: '<path d="m3 11 18-8-7 18-3-7-8-3Z"/><path d="m11 14 4-4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    document: '<path d="M6 3h8l4 4v14H6Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v7H4V6h7"/>'
  };

  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.info}</svg>`;
  const resourceIcon = label => {
    const value = label.toLocaleLowerCase('ru');
    if (value.includes('вконтакте')) return '<b>VK</b>';
    if (value.includes('telegram')) return icon('plane');
    if (value.includes('max')) return icon('chat');
    if (value.includes('сайт')) return icon('globe');
    if (value.includes('заяв')) return icon('document');
    return icon('external');
  };
  const publishedOrganizations = () => ngoOrganizations.filter(item => item.status === 'published' || state.isAdmin);
  const allDirections = () => [...new Set(publishedOrganizations().flatMap(item => item.directions || []))].sort((a, b) => a.localeCompare(b, 'ru'));

  function card(item) {
    const tags = (item.directions || []).slice(0, 3);
    return `<article class="ngo-registry-card" style="--ngo-color:${escapeHtml(item.color || '#7130a5')}">
      <button class="ngo-card-open" data-ngo-open="${escapeHtml(item.id)}" aria-label="Открыть информацию: ${escapeHtml(item.name)}">
        <header><span class="ngo-card-logo"><img src="${escapeHtml(item.logo)}" alt="Логотип ${escapeHtml(item.shortName)}"></span><h3>${escapeHtml(item.name)}</h3></header>
        <div class="ngo-card-body"><div class="ngo-card-tags">${tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join('')}</div><p>${escapeHtml(item.summary)}</p></div>
        <footer><span class="ngo-card-person">${icon('person')}</span><span><small>Руководитель</small><b>${escapeHtml(item.leader?.name || 'Информация уточняется')}</b></span><i>→</i></footer>
      </button>
    </article>`;
  }

  function filteredOrganizations() {
    const normalized = query.trim().toLocaleLowerCase('ru');
    return publishedOrganizations().filter(item => {
      const haystack = [item.name, item.shortName, item.summary, item.leader?.name, ...(item.directions || [])].join(' ').toLocaleLowerCase('ru');
      return (!normalized || haystack.includes(normalized)) && (!direction || (item.directions || []).includes(direction));
    });
  }

  function updateRegistry() {
    const grid = document.getElementById('ngoRegistryGrid');
    if (!grid) return;
    const matches = filteredOrganizations();
    const shown = matches;
    grid.innerHTML = shown.map(card).join('');
    grid.hidden = !shown.length;
    const empty = document.getElementById('ngoRegistryEmpty');
    if (empty) empty.hidden = Boolean(shown.length);
    const count = document.getElementById('ngoRegistryCount');
    if (count) count.textContent = `Показано: ${shown.length} из ${matches.length} НКО`;
  }

  function renderNgoRegistryPage() {
    if (modal?.open) modal.close();
    document.body.dataset.pageview = 'knowledge';
    query = '';
    direction = '';
    const organizations = publishedOrganizations();
    content.innerHTML = `<main class="ngo-registry-page">
      <nav class="ministry-breadcrumbs" aria-label="Хлебные крошки"><button data-kb-tab="all">База знаний</button><span>›</span><button data-kb-tab="structure">Структура отрасли</button><span>›</span><b>Детские и молодёжные НКО</b></nav>
      <header class="ngo-page-head"><h1>Детские и молодёжные НКО</h1></header>
      <section class="ngo-summary" aria-label="О разделе">
        <article><span>${icon('groups')}</span><b>${organizations.length}</b><p>НКО в структуре отрасли</p></article>
        <article><span>${icon('target')}</span><p>Поддержка молодёжных инициатив</p></article>
        <article><span>${icon('partnership')}</span><p>Партнёрство и развитие гражданской активности</p></article>
      </section>
      <section class="ngo-register-section">
        <header><div><h2>Реестр НКО</h2></div><strong>${organizations.length} организаций</strong></header>
        <div class="ngo-registry-tools">
          <label class="ngo-search"><span>${icon('search')}</span><input id="ngoRegistrySearch" type="search" placeholder="Поиск по названию, направлению или руководителю" autocomplete="off"></label>
          <label class="ngo-filter"><span>${icon('filter')}</span><select id="ngoDirectionFilter" aria-label="Направления деятельности"><option value="">Направления деятельности</option>${allDirections().map(item => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`).join('')}</select></label>
        </div>
        <div class="ngo-registry-grid" id="ngoRegistryGrid"></div>
        <div class="ngo-registry-empty" id="ngoRegistryEmpty" hidden><span>${icon('search')}</span><h3>Организации не найдены</h3><p>Измените поисковый запрос или выбранное направление.</p></div>
        <footer class="ngo-registry-count" id="ngoRegistryCount"></footer>
      </section>
    </main>`;
    updateRegistry();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderNgoDetailPage(id) {
    const item = ngoOrganizations.find(organization => organization.id === id && (organization.status === 'published' || state.isAdmin));
    if (!item) return renderNgoRegistryPage();
    if (modal?.open) modal.close();
    const about = item.about?.[0] || item.summary;
    content.innerHTML = `<main class="ngo-detail-page" style="--ngo-color:${escapeHtml(item.color || '#7130a5')}">
      <button class="ngo-back-button" data-ngo-back>← Назад к реестру НКО</button>
      <header class="ngo-detail-hero"><span class="ngo-detail-logo"><img src="${escapeHtml(item.logo)}" alt="Логотип ${escapeHtml(item.shortName)}"></span><div><small>Молодёжная НКО</small><h1>${escapeHtml(item.name)}</h1><p>${escapeHtml(item.summary)}</p></div></header>
      <section class="ngo-detail-dashboard">
        <aside class="ngo-detail-leader"><img src="${escapeHtml(item.leader.photo)}" alt="${escapeHtml(item.leader.name)}"><div><small>Руководитель</small><h2>${escapeHtml(item.leader.name)}</h2><p>${escapeHtml(item.leader.role)}</p></div></aside>
        <div class="ngo-detail-compact-info">
          <article class="ngo-about"><h2>Об организации</h2><p>${escapeHtml(about)}</p></article>
          <section class="ngo-detail-directions"><header><h2>Основные направления деятельности</h2></header><div>${(item.directions || []).map(itemDirection => `<article><span>${icon('target')}</span><b>${escapeHtml(itemDirection)}</b></article>`).join('')}</div></section>
        </div>
      </section>
      ${item.links?.length ? `<nav class="ngo-detail-links" aria-label="Официальные ресурсы"><h2>Официальные ресурсы</h2><div>${item.links.map(link => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener" title="${escapeHtml(link.note)}"><span class="ngo-resource-icon">${resourceIcon(link.label)}</span><b>${escapeHtml(link.label)}</b><i>↗</i></a>`).join('')}</div></nav>` : ''}
    </main>`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  document.addEventListener('input', event => {
    if (event.target.id !== 'ngoRegistrySearch') return;
    query = event.target.value;
    updateRegistry();
  });

  document.addEventListener('change', event => {
    if (event.target.id !== 'ngoDirectionFilter') return;
    direction = event.target.value;
    updateRegistry();
  });

  document.addEventListener('click', event => {
    const open = event.target.closest('[data-ngo-open]');
    if (open) return renderNgoDetailPage(open.dataset.ngoOpen);
    if (event.target.closest('[data-ngo-back]')) return renderNgoRegistryPage();
  });

  window.renderNgoRegistryPage = renderNgoRegistryPage;
  window.renderNgoDetailPage = renderNgoDetailPage;
})();
