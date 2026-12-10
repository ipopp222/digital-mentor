/* ============================================================
   «Предложи идею» — раздел обмена успешными практиками
   Форма идеи → черновик → наставник → модерация → публикация
   в Сообществе («Кейсы специалистов»). ИИ помогает описывать,
   не выдумывая факты.
   ============================================================ */
(function () {
  'use strict';

  const DIRECTIONS = ['Патриотика', 'Добровольчество', 'Культура', 'Творчество', 'Спорт', 'Профилактика', 'Другое'];
  const STATUS_LABEL = { draft: 'Черновик', dev: 'В разработке', review: 'На проверке', rework: 'Требует доработки', moderation: 'На модерации', published: 'Опубликовано' };
  window.IDEA_STATUS_LABEL = STATUS_LABEL;
  const SLOGAN = 'Уже получилось у тебя? Поделись опытом, чтобы получилось у других!';

  let screen = 'form';
  let currentId = null;
  let saveTimer = null;
  let comSearch = '';
  let comFilter = 'all';

  const esc = s => escapeHtml(String(s ?? ''));
  const fmtDate = ts => new Date(ts).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const uid = () => 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function normIdea(i) {
    if (!i || typeof i !== 'object') return blankIdea();
    const b = blankIdea();
    const out = { ...b, ...i };
    if (!Array.isArray(out.materials)) out.materials = [];
    if (!Array.isArray(out.history)) out.history = [];
    return out;
  }
  function ideas() {
    if (!Array.isArray(state.ideas)) state.ideas = [];
    if (!state._ideasNormalized) {
      state.ideas = state.ideas.map(normIdea);
      state._ideasNormalized = true;
      saveState();
    }
    return state.ideas;
  }
  function current() { return ideas().find(i => i.id === currentId) || null; }

  window.ideaProgress = function (idea) {
    const fields = [idea.title, idea.direction, idea.problem, idea.idea, idea.implementation, idea.results, idea.needed, idea.advice];
    return Math.round(fields.filter(f => String(f || '').trim().length > 3).length / fields.length * 100);
  };
  function progress(idea) { return window.ideaProgress(idea); }

  function persist() {
    saveState();
    const el = document.getElementById('idSavedAt');
    if (el) el.textContent = 'Сохранено в ' + new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  }
  function blankIdea() {
    return {
      id: uid(), title: '', direction: '', problem: '', idea: '', implementation: '', results: '', needed: '', advice: '',
      materials: [], status: 'draft', mentorComment: '', history: [], author: state.name || 'Сотрудник',
      createdAt: Date.now(), updatedAt: Date.now()
    };
  }
  function logHistory(idea, text) { idea.history = idea.history || []; idea.history.push({ at: Date.now(), text }); }

  function setPath(obj, path, value) { obj[path] = value; }

  /* ================= ЭКРАНЫ ================= */
  window.openIdeaStudio = function (id) {
    document.body.dataset.pageview = 'workshop';
    currentId = id || null;
    screen = 'form';
    if (!id && !current()) {
      const idea = blankIdea();
      ideas().push(idea);
      currentId = idea.id;
      persist();
    }
    const item = current();
    if (item && ((item.status === 'review' && !state.isAdmin) || item.status === 'published' || (item.status === 'moderation' && state.isAdmin))) screen = 'preview';
    render();
  };
  function render() {
    if (screen === 'preview') return renderPreview();
    if (screen === 'list') return renderList();
    return renderForm();
  }

  function renderForm() {
    const idea = current();
    if (!idea) { screen = 'list'; return renderList(); }
    const isPublished = idea.status === 'published';
    content.innerHTML = `<div class="ev-wrap idea-scope">
      <div class="pj-editor-top">
        <button class="pj-back" data-id-list>← Мои идеи</button>
        <div class="pj-editor-fields">
          <div class="pj-meta-row"><span class="pj-status st-${idea.status}">${STATUS_LABEL[idea.status]}</span><span class="pj-saved" id="idSavedAt"></span><span class="pj-percent"><i id="idProgressBar"><span style="width:${progress(idea)}%"></span></i><b id="idPercent">${progress(idea)}%</b></span></div>
          <input class="pj-name" data-id-field="title" value="${esc(idea.title)}" placeholder="Название идеи — короткое и интересное" aria-label="Название идеи">
          <div class="pj-meta-row"><select class="pj-select" data-id-field="direction" aria-label="Направление"><option value="" ${idea.direction ? '' : 'selected'}>Направление</option>${DIRECTIONS.map(d => `<option ${idea.direction === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
        </div>
      </div>
      ${idea.status === 'rework' && idea.mentorComment ? `<div class="pj-rework-banner"><b>Идея возвращена на доработку.</b> Комментарий наставника: ${esc(idea.mentorComment)}</div>` : ''}
      <p class="idea-slogan">${SLOGAN}</p>
      <section class="pj-stage">
        <div class="pj-stage-head"><div><h2>Расскажи, как у тебя получилось</h2><p>Пишите своими словами — Искорик поможет красиво оформить, не добавляя лишнего.</p></div><button class="ev-ai-btn" data-id-ai>${iconSvg('spark')} Помочь с ИИ</button></div>
        <div class="pj-grid">
          ${fieldArea('Какую проблему решали?', 'Что хотелось изменить или улучшить.', 'problem', idea.problem, 'Например: молодёжь района не знала о возможностях волонтёрства…')}
          ${fieldArea('Что придумали?', 'Краткое описание самой идеи.', 'idea', idea.idea, 'Суть решения в двух-трёх предложениях…')}
          ${fieldArea('Как реализовали?', 'Что конкретно сделали: форматы, инструменты, шаги.', 'implementation', idea.implementation, 'Провели…, договорились с…, использовали…')}
          ${fieldArea('Что получилось?', 'Реальные результаты: участники, изменения, цифры.', 'results', idea.results, 'Например: 120 участников, 3 площадки, договорённость о…')}
          ${fieldArea('Что понадобилось?', 'Команда, партнёры, ресурсы, примерный бюджет.', 'needed', idea.needed, 'Команда из…, помогли…, бюджет около…')}
          ${fieldArea('Что советуете другим?', 'Рекомендации, сложности и полезные выводы.', 'advice', idea.advice, 'Начните с…, сложнее всего оказалось…')}
          <div class="pj-field"><span class="pj-label">Фото и материалы</span>
            <div class="idea-materials" id="idMaterials">${idea.materials.map((m, i) => materialChip(m, i)).join('')}</div>
            <div class="idea-material-add">
              <label class="pj-btn small ghost">${iconSvg('book')} Загрузить файл<input type="file" id="idFileInput" multiple accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" hidden></label>
              <span class="pj-rowline idea-link-row"><input id="idLinkInput" placeholder="Или вставьте ссылку (ВК, сайт, фотоальбом)…"><button class="pj-btn small ghost" data-id-addlink>Добавить</button></span>
            </div>
            <small>Фото, документы и ссылки, подтверждающие реализацию. Файлы до 2,5 МБ хранятся вместе с идеей.</small>
          </div>
        </div>
        <div class="pj-stage-actions">
          <span class="idea-actions-left">
            <button class="pj-btn ghost" data-id-save>Сохранить черновик</button>
            <button class="pj-btn ghost" data-id-preview>${iconSvg('mentor')} Предпросмотр</button>
          </span>
          <span class="idea-actions-right">
            ${!isPublished ? `<button class="pj-btn ghost" data-id-submit>${iconSvg('mentor')} Отправить наставнику</button>` : ''}
            <button class="pj-btn primary" data-id-publish>${iconSvg('flag')} Предложить к публикации</button>
          </span>
        </div>
      </section>
      <aside class="ev-ai-panel" id="idAiPanel" hidden>
        <header><img src="assets/iskorik/iskorik-workshop.gif" alt="Искорик"><div><b>Искорик</b><small>Помогу оформить опыт</small></div><button data-id-ai-close aria-label="Закрыть">×</button></header>
        <div class="ev-ai-cmds">${[['polish', 'Красиво описать'], ['name', 'Придумать название'], ['short', 'Сократить текст'], ['results', 'Выделить результаты'], ['advice', 'Сформулировать советы']].map(([k, t]) => `<button data-id-cmd="${k}">${t}</button>`).join('')}</div>
        <div class="ev-ai-out" id="idAiOut"><p class="ev-ai-hint">Я работаю только с вашими фактами: беру ваш текст и помогаю подать его ярче. Ничего не выдумываю.</p></div>
      </aside>
    </div>`;
    updateProgressUI(idea);
    const fileInput = document.getElementById('idFileInput');
    if (fileInput) fileInput.addEventListener('change', () => addFiles(fileInput));
    const linkInput = document.getElementById('idLinkInput');
    if (linkInput) linkInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addLink(); } });
  }

  function fieldArea(label, hint, field, value, ph) {
    return `<label class="pj-field"><span class="pj-label">${label}</span><textarea data-id-field="${field}" rows="4" placeholder="${esc(ph)}">${esc(value)}</textarea><small>${hint}</small></label>`;
  }
  function materialChip(m, i) {
    if (m.type === 'img') return `<span class="idea-chip idea-chip-img"><img src="${m.data}" alt="${esc(m.name)}"><button data-id-delmat="${i}" aria-label="Удалить">×</button></span>`;
    if (m.type === 'link') return `<span class="idea-chip idea-chip-link">${iconSvg('flag')}<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.url)}</a><button data-id-delmat="${i}" aria-label="Удалить">×</button></span>`;
    return `<span class="idea-chip">${iconSvg('book')}<span>${esc(m.name)}</span><button data-id-delmat="${i}" aria-label="Удалить">×</button></span>`;
  }
  function addFiles(input) {
    const idea = current(); if (!idea) return;
    Array.from(input.files || []).forEach(file => {
      if (file.size > 2.5 * 1024 * 1024) { showToast(`«${file.name}» больше 2,5 МБ — прикрепите ссылкой`); return; }
      const reader = new FileReader();
      reader.onload = () => {
        idea.materials.push({ type: file.type.startsWith('image/') ? 'img' : 'doc', name: file.name, data: reader.result });
        idea.updatedAt = Date.now(); persist(); renderForm();
      };
      reader.readAsDataURL(file);
    });
    input.value = '';
  }
  function addLink() {
    const idea = current(); if (!idea) return;
    const input = document.getElementById('idLinkInput');
    const url = input?.value.trim();
    if (!url) return;
    idea.materials.push({ type: 'link', url });
    idea.updatedAt = Date.now(); persist(); renderForm();
  }
  function updateProgressUI(idea) {
    const pct = document.getElementById('idPercent');
    if (pct) pct.textContent = progress(idea) + '%';
    const bar = document.querySelector('#idProgressBar span');
    if (bar) bar.style.width = progress(idea) + '%';
  }

  /* ================= ПРЕДПРОСМОТР ================= */
  function renderPreview() {
    const idea = current();
    if (!idea) { screen = 'list'; return renderList(); }
    const canReview = state.isAdmin && ['review', 'moderation'].includes(idea.status);
    content.innerHTML = `<div class="ev-wrap">
      <div class="pj-preview-top"><button class="pj-back" data-id-editform>← Редактировать</button><span class="pj-status st-${idea.status}">${STATUS_LABEL[idea.status]}</span></div>
      ${ideaCardHtml(idea, true)}
      <div class="pj-preview-actions">
        <button class="pj-btn ghost" data-id-save2>${iconSvg('book')} Сохранить в Мои разработки</button>
        ${!canReview && idea.status !== 'published' ? `<button class="pj-btn ghost" data-id-submit>${iconSvg('mentor')} Отправить наставнику</button><button class="pj-btn primary" data-id-publish>${iconSvg('flag')} Предложить к публикации</button>` : ''}
      </div>
      ${state.isAdmin && idea.status === 'review' ? `<section class="pj-review-box"><h2>Проверка идеи</h2><label class="pj-field"><span class="pj-label">Комментарий наставника</span><textarea id="idReviewComment" rows="2" placeholder="Замечания для автора">${esc(idea.mentorComment)}</textarea></label><div class="pj-stage-actions"><button class="pj-btn danger" data-id-review-rework>Вернуть на доработку</button><button class="pj-btn primary" data-id-review-accept>Идея готова</button></div></section>` : ''}
      ${state.isAdmin && idea.status === 'moderation' ? `<section class="pj-review-box"><h2>Модерация публикации</h2><p class="pj-empty-note">Проверьте, что идея не содержит персональных данных и подтверждена материалами.</p><div class="pj-stage-actions"><button class="pj-btn danger" data-id-mod-reject>Отклонить</button><button class="pj-btn primary" data-id-mod-approve>Опубликовать в Сообществе</button></div></section>` : ''}
    </div>`;
  }

  function ideaCardHtml(idea, full) {
    const imgs = idea.materials.filter(m => m.type === 'img');
    const docs = idea.materials.filter(m => m.type === 'doc');
    const links = idea.materials.filter(m => m.type === 'link');
    const R = (l, v) => v ? `<div class="idea-view-row"><span>${l}</span><p>${esc(v)}</p></div>` : '';
    return `<article class="idea-view">
      <header><div><h1>${esc(idea.title) || 'Идея без названия'}</h1><p>${esc(idea.direction)} · ${esc(idea.author)} · ${fmtDate(idea.updatedAt)}</p></div><span class="pj-status st-${idea.status}">${STATUS_LABEL[idea.status]}</span></header>
      ${idea.status === 'rework' && idea.mentorComment ? `<div class="pj-rework-banner"><b>Комментарий наставника:</b> ${esc(idea.mentorComment)}</div>` : ''}
      ${imgs.length ? `<div class="idea-gallery">${imgs.map(m => `<img src="${m.data}" alt="${esc(m.name)}" loading="lazy">`).join('')}</div>` : ''}
      ${R('Какую проблему решали?', idea.problem)}
      ${R('Что придумали?', idea.idea)}
      ${R('Как реализовали?', idea.implementation)}
      ${R('Что получилось?', idea.results)}
      ${R('Что понадобилось?', idea.needed)}
      ${R('Что советуете другим?', idea.advice)}
      ${docs.length || links.length ? `<div class="idea-files">${docs.map(m => `<span class="idea-chip">${iconSvg('book')}<span>${esc(m.name)}</span></span>`).join('')}${links.map(m => `<span class="idea-chip idea-chip-link">${iconSvg('flag')}<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.url)}</a></span>`).join('')}</div>` : ''}
      ${full && idea.history?.length ? `<footer>${idea.history.map(h => `<small>${fmtDate(h.at)} — ${esc(h.text)}</small>`).join('')}</footer>` : ''}
    </article>`;
  }

  /* ================= МОИ ИДЕИ + МОДЕРАЦИЯ ================= */
  function renderList() {
    const list = ideas().slice().sort((a, b) => b.updatedAt - a.updatedAt);
    const mine = list.filter(i => i.author === (state.name || 'Сотрудник') || true);
    const moderation = state.isAdmin ? list.filter(i => i.status === 'moderation') : [];
    content.innerHTML = `<div class="ev-wrap">
      <div class="pj-top"><div><h1 class="pj-title">Мои идеи</h1><p class="pj-sub">${SLOGAN}</p></div><button class="pj-btn primary" data-id-new>${iconSvg('bulb')} Поделиться идеей</button></div>
      ${moderation.length ? `<section class="pj-review-panel"><h2>На модерации</h2><div class="pj-review-list">${moderation.map(i => `<article class="pj-review-card"><div><b>${esc(i.title) || 'Без названия'}</b><small>${esc(i.direction)} · ${esc(i.author)} · ${fmtDate(i.updatedAt)}</small></div><button class="pj-btn small ghost" data-id-open="${i.id}">Открыть</button></article>`).join('')}</div></section>` : ''}
      <div class="pj-dev-grid">${mine.map(i => { const pct = progress(i); return `<article class="pj-dev-card"><div class="pj-dev-head"><b>${esc(i.title) || 'Идея без названия'}</b><i class="pj-status st-${i.status}">${STATUS_LABEL[i.status]}</i></div><small>${esc(i.direction) || 'Направление не выбрано'} · обновлена ${fmtDate(i.updatedAt)}</small><div class="pj-dev-progress"><i><span style="width:${pct}%"></span></i><span>${pct}%</span></div><div class="pj-dev-actions"><button class="pj-btn small primary" data-id-open="${i.id}">Открыть</button><button class="pj-btn small danger" data-id-del="${i.id}">Удалить</button></div></article>`; }).join('') || '<p class="pj-empty-note">Идей пока нет — поделитесь первой!</p>'}</div>
    </div>`;
  }

  /* ================= ИИ (факт-безопасный) ================= */
  const sentences = t => String(t || '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
  const shorten = (t, n) => sentences(t).slice(0, n).join(' ');

  function aiPanelOpen() {
    const panel = document.getElementById('idAiPanel');
    if (panel) panel.hidden = !panel.hidden;
  }
  function aiRender(html) { const box = document.getElementById('idAiOut'); if (box) box.innerHTML = html; }
  function aiCard(target, text) {
    const id = 'id' + Math.random().toString(36).slice(2, 8);
    return `<article class="ev-ai-card" id="${id}"><p>${esc(text)}</p><div class="ev-ai-card-actions"><button class="pj-btn small primary" data-id-apply="${id}|${target}">Применить</button><button class="pj-btn small ghost" data-id-apply="${id}|${target}|edit">Изменить</button><button class="pj-btn small danger" data-id-drop="${id}">Отклонить</button></div></article>`;
  }
  function aiRun(cmd) {
    const idea = current(); if (!idea) return;
    const dirName = idea.direction ? idea.direction.toLowerCase() : 'молодёжной работе';
    const problemShort = shorten(idea.problem, 1);
    const resultsShort = shorten(idea.results, 2);
    if (cmd === 'polish') {
      const src = idea.idea || idea.implementation;
      if (!src.trim()) { aiRender('<p class="ev-ai-hint">Сначала напишите черновик в поле «Что придумали?» — я лишь оформлю ваш текст.</p>'); return; }
      const text = shorten(src, 3).replace(/^./, c => c.toUpperCase());
      aiRender('<p class="ev-ai-hint">Оформил ваш текст, ничего не добавляя:</p>' + aiCard('idea', text));
    } else if (cmd === 'name') {
      const kw = (idea.idea || idea.problem || '').split(/\s+/).filter(w => w.length > 5).slice(0, 2).join(' ').toLowerCase();
      const opts = [
        kw ? `«${kw[0].toUpperCase()}${kw.slice(1)}»` : '«Сделано у нас»',
        `«Своя инициатива: ${dirName}»`,
        '«Опыт, который работает»'
      ];
      aiRender('<p class="ev-ai-hint">Варианты названия — собраны из вашего текста и темы:</p>' + opts.map(o => aiCard('title', o)).join(''));
    } else if (cmd === 'short') {
      const src = idea.implementation || idea.idea;
      if (!src.trim()) { aiRender('<p class="ev-ai-hint">Нечего сокращать — заполните «Как реализовали?».</p>'); return; }
      aiRender('<p class="ev-ai-hint">Сократил до сути, факты сохранены:</p>' + aiCard('implementation', shorten(src, 2)));
    } else if (cmd === 'results') {
      if (!idea.results.trim()) { aiRender('<p class="ev-ai-hint">Заполните «Что получилось?» — я выделю главное из ваших цифр.</p>'); return; }
      const bullets = sentences(idea.results).slice(0, 4).map(s => '• ' + s).join('\n');
      aiRender('<p class="ev-ai-hint">Главное из ваших результатов:</p>' + aiCard('results', bullets));
    } else if (cmd === 'advice') {
      const base = idea.needed ? shorten(idea.needed, 2) : '';
      const text = `Начните с небольшого пилота и договоритесь с партнёрами заранее.${base ? ' Из ресурсов вам понадобится: ' + base.replace(/\.$/, '') + '.' : ''} Фиксируйте результаты с первого дня — цифры и фото пригодятся для отчёта и публикации.`;
      aiRender('<p class="ev-ai-hint">Советы собраны из вашего опыта (ресурсы взял из поля «Что понадобилось»):</p>' + aiCard('advice', text));
    }
  }
  function aiApply(payload) {
    const idea = current(); if (!idea) return;
    const [cardId, target, mode] = payload.split('|');
    const card = document.getElementById(cardId);
    const text = card ? card.querySelector('p').textContent : '';
    setPath(idea, target, text);
    idea.updatedAt = Date.now(); persist();
    if (card) card.classList.add('applied');
    showToast(mode === 'edit' ? 'Подставил — подправьте текст в поле' : 'Применено');
    renderForm();
    const panelWasOpen = true;
    if (panelWasOpen) aiPanelOpen();
  }

  /* ================= ПОТОКИ: НАСТАВНИК / ПУБЛИКАЦИЯ ================= */
  function missingRequired(idea) {
    const missing = [];
    if (!idea.title.trim()) missing.push('Название идеи');
    if (!idea.direction) missing.push('Направление');
    if (!idea.problem.trim()) missing.push('«Какую проблему решали?»');
    if (!idea.idea.trim()) missing.push('«Что придумали?»');
    if (!idea.implementation.trim()) missing.push('«Как реализовали?»');
    if (!idea.results.trim()) missing.push('«Что получилось?»');
    return missing;
  }
  function submitToMentor() {
    const idea = current(); if (!idea) return;
    const missing = missingRequired(idea);
    if (missing.length) { showToast('Заполните: ' + missing.join(', ')); return; }
    modalContent.innerHTML = `<div class="modal-body"><h2>Отправить наставнику</h2><p class="modal-lead">«${escapeHtml(idea.title) || 'Идея'}» перейдёт в статус «На проверке».</p><textarea id="idSubmitComment" rows="3" placeholder="Комментарий для наставника…"></textarea><div class="button-row"><button class="primary-button" data-id-confirm-submit>Отправить</button><button class="secondary-button dark" data-action="close-modal">Отмена</button></div></div>`;
    if (!modal.open) modal.showModal();
  }
  function confirmSubmit() {
    const idea = current(); if (!idea) return;
    const comment = document.getElementById('idSubmitComment')?.value.trim();
    idea.status = 'review';
    if (comment) idea.mentorComment = comment;
    logHistory(idea, 'Идея отправлена наставнику');
    idea.updatedAt = Date.now(); persist(); modal.close();
    screen = 'preview'; render();
    showToast('Идея отправлена наставнику');
  }
  function publish() {
    const idea = current(); if (!idea) return;
    const missing = missingRequired(idea);
    if (missing.length) { showToast('Для публикации заполните: ' + missing.join(', ')); return; }
    idea.status = 'moderation';
    logHistory(idea, 'Идея предложена к публикации');
    idea.updatedAt = Date.now(); persist();
    screen = 'preview'; render();
    showToast('Идея отправлена на модерацию');
  }
  function reviewResult(accept) {
    const idea = current(); if (!idea) return;
    const comment = document.getElementById('idReviewComment')?.value.trim();
    idea.mentorComment = comment || '';
    idea.status = accept ? 'dev' : 'rework';
    logHistory(idea, accept ? 'Наставник подтвердил идею' : 'Идея возвращена на доработку');
    idea.updatedAt = Date.now(); persist(); render();
    showToast(accept ? 'Идея подтверждена — можно публиковать' : 'Возвращено на доработку');
  }
  function moderationResult(approve) {
    const idea = current(); if (!idea) return;
    idea.status = approve ? 'published' : 'dev';
    logHistory(idea, approve ? 'Идея опубликована в Сообществе' : 'Публикация отклонена модератором');
    idea.updatedAt = Date.now(); persist(); render();
    showToast(approve ? 'Идея опубликована в Сообществе' : 'Публикация отклонена');
  }

  /* ================= ПУБЛИКАЦИЯ В СООБЩЕСТВЕ ================= */
  function publishedIdeas() {
    return ideas().filter(i => i.status === 'published')
      .filter(i => !comSearch || (i.title + ' ' + i.idea + ' ' + i.results).toLowerCase().includes(comSearch.toLowerCase()))
      .filter(i => comFilter === 'all' || i.direction === comFilter)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }
  function communityCard(idea) {
    return `<article class="com-idea-card">
      <div class="com-idea-top"><span class="tip-tag">${esc(idea.direction)}</span><span class="com-idea-meta">${esc(idea.author)} · ${new Date(idea.updatedAt).toLocaleDateString('ru-RU')}</span></div>
      <h3>${esc(idea.title)}</h3>
      <p>${esc(shorten(idea.idea || idea.problem, 2))}</p>
      ${idea.results ? `<p class="com-idea-results">${esc(shorten(idea.results, 1))}</p>` : ''}
      <div class="com-idea-actions">
        <button class="pj-btn small primary" data-id-view="${idea.id}">Подробнее</button>
        <button class="pj-btn small ghost" data-id-repeat="${idea.id}">Хочу повторить</button>
        ${saveButton({ id: 'idea:' + idea.id, type: 'Кейс', title: idea.title, text: shorten(idea.idea, 2), target: 'idea:' + idea.id })}
      </div>
    </article>`;
  }
  function injectCommunity() {
    const grid = document.querySelector('#appContent .community-grid');
    if (!grid || document.getElementById('comIdeasBlock')) return;
    const block = document.createElement('div');
    block.id = 'comIdeasBlock';
    block.className = 'com-ideas';
    grid.before(block);
    renderCommunityBlock();
  }
  function renderCommunityBlock() {
    const block = document.getElementById('comIdeasBlock');
    if (!block) return;
    const list = publishedIdeas();
    block.innerHTML = `<div class="com-ideas-head"><h2>Практики коллег</h2><span class="wsd-count">${list.length}</span>
      <div class="com-ideas-filter"><input id="comSearch" value="${esc(comSearch)}" placeholder="Поиск по практикам…"><select id="comFilter"><option value="all" ${comFilter === 'all' ? 'selected' : ''}>Все направления</option>${DIRECTIONS.map(d => `<option ${comFilter === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div></div>
      <div class="com-ideas-grid">${list.map(communityCard).join('') || '<p class="pj-empty-note">Пока нет опубликованных практик. Станьте первым — поделитесь идеей из Мастерской!</p>'}</div>`;
    const search = document.getElementById('comSearch');
    if (search) search.addEventListener('input', () => { comSearch = search.value; const pos = search.selectionStart; renderCommunityBlock(); const el = document.getElementById('comSearch'); el.focus(); el.setSelectionRange(pos, pos); });
    const filter = document.getElementById('comFilter');
    if (filter) filter.addEventListener('change', () => { comFilter = filter.value; renderCommunityBlock(); });
  }
  function openIdeaView(id) {
    const idea = ideas().find(i => i.id === id);
    if (!idea) return;
    modalContent.innerHTML = `<div class="modal-body idea-modal">${ideaCardHtml(idea, false)}<div class="button-row"><button class="primary-button" data-id-repeat="${idea.id}">Хочу повторить</button><button class="secondary-button dark" data-action="close-modal">Закрыть</button></div></div>`;
    if (!modal.open) modal.showModal();
  }
  function repeatIdea(id) {
    const idea = ideas().find(i => i.id === id);
    if (!idea) return;
    const copy = blankIdea();
    copy.title = idea.title + ' — адаптация';
    copy.direction = idea.direction;
    copy.problem = idea.problem; copy.idea = idea.idea; copy.needed = idea.needed; copy.advice = idea.advice;
    copy.author = state.name || 'Сотрудник';
    logHistory(copy, 'Создана копия практики «' + (idea.title || 'Без названия') + '» для адаптации');
    ideas().push(copy);
    saveState();
    showToast('Практика сохранена в ваших идеях для адаптации');
  }

  const comObserver = new MutationObserver(() => {
    if (document.querySelector('#appContent .community-grid')) injectCommunity();
  });
  comObserver.observe(document.getElementById('appContent'), { childList: true, subtree: false });

  /* ================= ОБРАБОТЧИКИ ================= */
  document.addEventListener('click', function (event) {
    const legacy = event.target.closest('[data-workshop-tool="initiative"]');
    if (legacy) { event.preventDefault(); event.stopPropagation(); window.openIdeaStudio(); return; }

    const el = event.target.closest('[data-id-new],[data-id-list],[data-id-open],[data-id-del],[data-id-save],[data-id-save2],[data-id-preview],[data-id-editform],[data-id-submit],[data-id-confirm-submit],[data-id-publish],[data-id-ai],[data-id-ai-close],[data-id-cmd],[data-id-apply],[data-id-drop],[data-id-addlink],[data-id-delmat],[data-id-review-accept],[data-id-review-rework],[data-id-mod-approve],[data-id-mod-reject],[data-id-view],[data-id-repeat]');
    if (!el) return;

    if (el.hasAttribute('data-id-new')) { window.openIdeaStudio(); return; }
    if (el.hasAttribute('data-id-list')) { screen = 'list'; render(); return; }
    if (el.hasAttribute('data-id-open')) { currentId = el.getAttribute('data-id-open'); const item = current(); screen = (item && item.status === 'review' && !state.isAdmin) || (item && item.status === 'published') ? 'preview' : 'form'; render(); return; }
    if (el.hasAttribute('data-id-del')) { const id = el.getAttribute('data-id-del'); const item = ideas().find(x => x.id === id); if (item && window.confirm(`Удалить идею «${item.title || 'Без названия'}»?`)) { state.ideas = ideas().filter(x => x.id !== id); saveState(); render(); showToast('Идея удалена'); } return; }
    if (el.hasAttribute('data-id-save') || el.hasAttribute('data-id-save2')) { persist(); showToast('Сохранено в Моих разработках'); return; }
    if (el.hasAttribute('data-id-preview')) { screen = 'preview'; render(); return; }
    if (el.hasAttribute('data-id-editform')) { screen = 'form'; render(); return; }
    if (el.hasAttribute('data-id-submit')) { submitToMentor(); return; }
    if (el.hasAttribute('data-id-confirm-submit')) { confirmSubmit(); return; }
    if (el.hasAttribute('data-id-publish')) { publish(); return; }
    if (el.hasAttribute('data-id-ai')) { aiPanelOpen(); return; }
    if (el.hasAttribute('data-id-ai-close')) { const p = document.getElementById('idAiPanel'); if (p) p.hidden = true; return; }
    if (el.hasAttribute('data-id-cmd')) { aiRun(el.getAttribute('data-id-cmd')); return; }
    if (el.hasAttribute('data-id-apply')) { aiApply(el.getAttribute('data-id-apply')); return; }
    if (el.hasAttribute('data-id-drop')) { const card = document.getElementById(el.getAttribute('data-id-drop')); if (card) card.remove(); return; }
    if (el.hasAttribute('data-id-addlink')) { addLink(); return; }
    if (el.hasAttribute('data-id-delmat')) { const idea = current(); if (idea) { idea.materials.splice(Number(el.getAttribute('data-id-delmat')), 1); persist(); renderForm(); } return; }
    if (el.hasAttribute('data-id-review-accept')) { reviewResult(true); return; }
    if (el.hasAttribute('data-id-review-rework')) { reviewResult(false); return; }
    if (el.hasAttribute('data-id-mod-approve')) { moderationResult(true); return; }
    if (el.hasAttribute('data-id-mod-reject')) { moderationResult(false); return; }
    if (el.hasAttribute('data-id-view')) { modal.close(); openIdeaView(el.getAttribute('data-id-view')); return; }
    if (el.hasAttribute('data-id-repeat')) { modal.close(); repeatIdea(el.getAttribute('data-id-repeat')); return; }
  }, true);

  document.addEventListener('input', function (event) {
    const el = event.target.closest('[data-id-field]');
    if (!el) return;
    const idea = current(); if (!idea) return;
    setPath(idea, el.getAttribute('data-id-field'), el.value);
    idea.updatedAt = Date.now();
    if (idea.status === 'draft') idea.status = 'dev';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { persist(); updateProgressUI(idea); }, 600);
  });
})();
