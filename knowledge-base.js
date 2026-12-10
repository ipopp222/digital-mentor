/* ============================================================
   БАЗА ЗНАНИЙ — новая главная страница (v1)
   Переопределяет renderKnowledge из app.js. Существующие рендеры
   renderNormativeBase / renderGlossary / renderTemplates сохранены
   и используются для полных списков разделов.
   ============================================================ */
(function () {
  const esc = s => escapeHtml(String(s ?? ''));

  /* ---------- ДАННЫЕ: реальные материалы проекта ---------- */
  const NORM = [
    { id: 'std-mun', title: 'Стандарт деятельности муниципальных учреждений в сфере молодёжной политики', file: 'documents/standards/municipality-standard.pdf', fmt: 'PDF', size: '2 МБ', actual: '2026', date: '2026-01-10', dir: 'Молодёжные центры', level: 'Федеральный', std: true, text: 'Требования к работе муниципальных молодёжных центров.' },
    { id: 'std-reg', title: 'Стандарт деятельности органов исполнительной власти субъектов в сфере молодёжной политики', file: 'documents/standards/regional-authority-standard.pdf', fmt: 'PDF', size: '400 КБ', actual: '2026', date: '2026-01-10', dir: 'Общие вопросы', level: 'Федеральный', std: true, text: 'Федеральный стандарт работы региональных органов власти.' },
    { id: 'std-reg23', title: 'Стандарт деятельности органов исполнительной власти субъектов (редакция 2023)', file: 'documents/standards/regional-authority-standard-2023.pdf', fmt: 'PDF', size: '1,9 МБ', actual: '2026', date: '2026-01-10', dir: 'Общие вопросы', level: 'Федеральный', std: true, text: 'Актуализированная редакция стандарта для региональных органов.' },
    { id: 'std-space', title: 'Стандарт оснащения пространств для молодёжи (студенческих пространств)', file: 'documents/standards/student-spaces-standard.pdf', fmt: 'PDF', size: '21,9 МБ', actual: '2026', date: '2026-01-10', dir: 'Молодёжные центры', level: 'Федеральный', std: true, text: 'Требования к обустройству молодёжных и студенческих пространств.' },
    { id: 'fz-489', title: 'Федеральный закон № 489-ФЗ «О молодежной политике в Российской Федерации»', file: 'Федеральная нормативка/489-ФЗ (редакция от 04.08.2026).pdf', fmt: 'PDF', size: '1 МБ', actual: '04.08.2026', date: '2026-08-04', dir: 'Общие вопросы', level: 'Федеральный', group: 'Федеральные законы' },
    { id: 'fz-261', title: 'Федеральный закон № 261-ФЗ «О российском движении детей и молодежи („Движение Первых“)»', file: 'Федеральная нормативка/Федеральный закон от 14.07.2022 N 261-ФЗ (ред. от 08.08.2024).docx', fmt: 'DOCX', size: '49 КБ', actual: '08.08.2024', date: '2024-08-08', dir: 'Патриотическое воспитание', level: 'Федеральный', group: 'Федеральные законы' },
    { id: 'fz-131', title: 'Федеральный закон № 131-ФЗ «Об общих принципах организации местного самоуправления в Российской Федерации»', file: 'Федеральная нормативка/Федеральный закон от 06.10.2003 N 131-ФЗ (ред. от 20.03.2025).docx', fmt: 'DOCX', size: '87 КБ', actual: '20.03.2025', date: '2025-03-20', dir: 'Общие вопросы', level: 'Федеральный', group: 'Федеральные законы' },
    { id: 'fz-135', title: 'Федеральный закон № 135-ФЗ «О благотворительной деятельности и добровольчестве»', file: 'Федеральная нормативка/Федеральный закон от 11.08.95 N 135-ФЗ О благотворительной деятельности и добровольчестве.rtf', fmt: 'RTF', size: '442 КБ', actual: 'действующая редакция', date: '2024-08-11', dir: 'Добровольчество', level: 'Федеральный', group: 'Федеральные законы' },
    { id: 'fz-7', title: 'Федеральный закон № 7-ФЗ «О некоммерческих организациях»', file: 'Федеральная нормативка/Федеральный закон от 12.01.1996 N 7-ФЗ (ред. от 20.02.2026).docx', fmt: 'DOCX', size: '177 КБ', actual: '20.02.2026', date: '2026-02-20', dir: 'Общие вопросы', level: 'Федеральный', group: 'Федеральные законы' },
    { id: 'fz-82', title: 'Федеральный закон № 82-ФЗ «Об общественных объединениях»', file: 'Федеральная нормативка/Федеральный закон от 19 мая 1995 г N 82 ФЗ Об общественных объединениях с измене.odt', fmt: 'ODT', size: '31 КБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Общие вопросы', level: 'Федеральный', group: 'Федеральные законы' },
    { id: 'fz-120', title: 'Федеральный закон № 120-ФЗ «Об основах системы профилактики безнадзорности и правонарушений несовершеннолетних»', file: 'Федеральная нормативка/Федеральный закон от 24.06.1999 N 120-ФЗ (ред. от 23.07.2025).docx', fmt: 'DOCX', size: '106 КБ', actual: '23.07.2025', date: '2025-07-23', dir: 'Профилактика', level: 'Федеральный', group: 'Федеральные законы' },
    { id: 'fz-172', title: 'Федеральный закон № 172-ФЗ «О стратегическом планировании в Российской Федерации»', file: 'Федеральная нормативка/Федеральный закон от 28.06.2014 N 172-ФЗ (ред. от 13.07.2024).docx', fmt: 'DOCX', size: '76 КБ', actual: '13.07.2024', date: '2024-07-13', dir: 'Общие вопросы', level: 'Федеральный', group: 'Федеральные законы' },
    { id: 'up-309', title: 'Указ Президента РФ № 309 «О национальных целях развития Российской Федерации до 2030 года и на перспективу до 2036 года»', file: 'Федеральная нормативка/Указ Президента Российской Федерации от 7 мая 2024 г N 309 О национальных целях.pdf', fmt: 'PDF', size: '292 КБ', actual: '07.05.2024', date: '2024-05-07', dir: 'Общие вопросы', level: 'Федеральный', group: 'Указы Президента РФ' },
    { id: 'up-809', title: 'Указ Президента РФ № 809 «Об утверждении Основ государственной политики по сохранению и укреплению традиционных российских духовно-нравственных ценностей»', file: 'Федеральная нормативка/Указ Президента РФ от 9 ноября 2022 г 809 Об утверждении Основ государственной п.pdf', fmt: 'PDF', size: '379 КБ', actual: '09.11.2022', date: '2022-11-09', dir: 'Патриотическое воспитание', level: 'Федеральный', group: 'Указы Президента РФ' },
    { id: 'up-1014', title: 'Указ Президента РФ № 1014 «Об оценке эффективности деятельности высших должностных лиц субъектов Российской Федерации»', file: 'Федеральная нормативка/Указ Президента Российской Федерации от 28 ноября 2024 г N 1014 Об оценке эффект.pdf', fmt: 'PDF', size: '281 КБ', actual: '28.11.2024', date: '2024-11-28', dir: 'Общие вопросы', level: 'Федеральный', group: 'Указы Президента РФ' },
    { id: 'rg-2233', title: 'Распоряжение Правительства РФ № 2233-р «Об утверждении Стратегии реализации молодежной политики в Российской Федерации на период до 2030 года»', file: 'Федеральная нормативка/Распоряжение Правительства Российской Федерации от 17 августа 2024 г N 2233 р Об.odt', fmt: 'ODT', size: '43 КБ', actual: '08.05.2025', date: '2025-05-08', dir: 'Общие вопросы', level: 'Федеральный', group: 'Распоряжения Правительства РФ' },
    { id: 'rg-1620', title: 'Распоряжение Правительства РФ № 1620-р «Об утверждении плана мероприятий по реализации Стратегии реализации молодежной политики в РФ на период до 2030 года»', file: 'Федеральная нормативка/Распоряжение Правительства Российской Федерации от 23 июня 2025 г N 1620 р Об ут.pdf', fmt: 'PDF', size: '349 КБ', actual: '23.06.2025', date: '2025-06-23', dir: 'Общие вопросы', level: 'Федеральный', group: 'Распоряжения Правительства РФ' },
    { id: 'rg-1030', title: 'Распоряжение Правительства РФ № 1030-р «О комплексе мер по профилактике негативных социальных явлений в детской и молодежной среде на 2026–2030 гг.»', file: 'Федеральная нормативка/Распоряжение Правительства Российской Федерации от 30 апреля 2026 г 1030 р О ком.pdf', fmt: 'PDF', size: '292 КБ', actual: '30.04.2026', date: '2026-04-30', dir: 'Профилактика', level: 'Федеральный', group: 'Распоряжения Правительства РФ' },
    { id: 'rl-mp', title: 'Закон ЛНР «О молодёжной политике в Луганской Народной Республике»', file: 'НПА рег/Законы ЛНР/Закон ЛНР МП.pdf', fmt: 'PDF', size: '193 КБ', actual: 'действующая редакция', date: '2024-01-31', dir: 'Общие вопросы', level: 'Республиканский', group: 'Законы ЛНР' },
    { id: 'rl-vol', title: 'Закон ЛНР «О развитии добровольческой (волонтёрской) деятельности в Луганской Народной Республике»', file: 'НПА рег/Законы ЛНР/Закон о добровольчестве ЛНР.pdf', fmt: 'PDF', size: '141 КБ', actual: 'действующая редакция', date: '2025-01-01', dir: 'Добровольчество', level: 'Республиканский', group: 'Законы ЛНР' },
    { id: 'rl-patr', title: 'Закон ЛНР «О патриотическом воспитании граждан в Луганской Народной Республике»', file: 'НПА рег/Законы ЛНР/Закон о патриотическом воспитании граждан ЛНР.pdf', fmt: 'PDF', size: '565 КБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Патриотическое воспитание', level: 'Республиканский', group: 'Законы ЛНР' },
    { id: 'rp-gp', title: 'Постановление Правительства ЛНР «Об утверждении государственной программы Луганской Народной Республики „Молодежная политика“»', file: 'НПА рег/Постановления Правительства ЛНР/госпрограмма Молодежная политика (постановление Правительства ЛНР).pdf', fmt: 'PDF', size: '3,6 МБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Общие вопросы', level: 'Республиканский', group: 'Постановления Правительства ЛНР' },
    { id: 'rp-mip', title: 'Постановление Правительства ЛНР «О молодёжных инициативных проектах»', file: 'НПА рег/Постановления Правительства ЛНР/Молодежные инициативные проекты (ЛНР).pdf', fmt: 'PDF', size: '1,3 МБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Проектная деятельность', level: 'Республиканский', group: 'Постановления Правительства ЛНР' },
    { id: 'rp-mc', title: 'Постановление Правительства ЛНР «О молодёжных советах (молсоветах)»', file: 'НПА рег/Постановления Правительства ЛНР/Молсоветы (постановление Правительства ЛНР).pdf', fmt: 'PDF', size: '298 КБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Общие вопросы', level: 'Республиканский', group: 'Постановления Правительства ЛНР' },
    { id: 'rp-tour', title: 'Постановление Правительства ЛНР «О проектном офисе по развитию молодёжного туризма»', file: 'НПА рег/Постановления Правительства ЛНР/Проектный офис по молтуризму (постановление Правительства ЛНР).pdf', fmt: 'PDF', size: '334 КБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Общие вопросы', level: 'Республиканский', group: 'Постановления Правительства ЛНР' },
    { id: 'uk-sovet', title: 'Указ Главы ЛНР «О Совете по защите традиционных российских духовно-нравственных ценностей, культуры и исторической памяти при Главе Луганской Народной Республики»', file: 'НПА рег/Указы Главы/Указ Совет.pdf', fmt: 'PDF', size: '479 КБ', actual: 'действующая редакция', date: '2023-01-01', dir: 'Общие вопросы', level: 'Республиканский', group: 'Указы Главы ЛНР' },
    { id: 'uk-comm', title: 'Указ Главы ЛНР «О Республиканской комиссии по молодёжной политике»', file: 'НПА рег/Указы Главы/Указ Главы Республиканская комиссия по МП.pdf', fmt: 'PDF', size: '377 КБ', actual: 'действующая редакция', date: '2023-01-01', dir: 'Общие вопросы', level: 'Республиканский', group: 'Указы Главы ЛНР' },
    { id: 'uk-vol', title: 'Указ Главы ЛНР «О создании Комиссии по добровольчеству»', file: 'НПА рег/Указы Главы/Указ Главы по добровольцам.pdf', fmt: 'PDF', size: '4,9 МБ', actual: 'действующая редакция', date: '2023-01-01', dir: 'Добровольчество', level: 'Республиканский', group: 'Указы Главы ЛНР' },
    { id: 'uk-stud', title: 'Указ Главы ЛНР «Об определении исполнительного органа ЛНР, уполномоченного в области государственной поддержки деятельности студенческих отрядов»', file: 'НПА рег/Указы Главы/Указ Главы студотряды.pdf', fmt: 'PDF', size: '27 КБ', actual: 'действующая редакция', date: '2023-01-01', dir: 'Профессиональное развитие', level: 'Республиканский', group: 'Указы Главы ЛНР' },
    { id: 'uk-rks', title: 'Указ Главы ЛНР «О создании Регионального координационного совета при Главе ЛНР по взаимодействию с Движением Первых»', file: 'НПА рег/Указы Главы/Указ РКС.pdf', fmt: 'PDF', size: '342 КБ', actual: 'действующая редакция', date: '2023-01-01', dir: 'Профессиональное развитие', level: 'Республиканский', group: 'Указы Главы ЛНР' },
    { id: 'mo-volint', title: 'Приказ ММП ЛНР «О взаимодействии по работе с добровольцами»', file: 'НПА рег/Приказы ММП ЛНР/Приказ ММП ЛНР взаимодействие по волонтерам.pdf', fmt: 'PDF', size: '164 КБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Добровольчество', level: 'Республиканский', group: 'Приказы ММП ЛНР' },
    { id: 'mo-meas', title: 'Приказ ММП ЛНР «О мерах поддержки добровольцев»', file: 'НПА рег/Приказы ММП ЛНР/Приказ ММП ЛНР Меры поддержки добровольцев.pdf', fmt: 'PDF', size: '156 КБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Добровольчество', level: 'Республиканский', group: 'Приказы ММП ЛНР' },
    { id: 'mo-corrupt', title: 'Приказ ММП ЛНР «О противодействии коррупции»', file: 'НПА рег/Приказы ММП ЛНР/Приказ ММП ЛНР О противодействии коррупции.pdf', fmt: 'PDF', size: '585 КБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Общие вопросы', level: 'Республиканский', group: 'Приказы ММП ЛНР' },
    { id: 'mo-sovet', title: 'Приказ ММП ЛНР «Об общественном совете»', file: 'НПА рег/Приказы ММП ЛНР/Приказ ММП ЛНР Об общественном совете.pdf', fmt: 'PDF', size: '543 КБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Общие вопросы', level: 'Республиканский', group: 'Приказы ММП ЛНР' },
    { id: 'mo-commission', title: 'Приказ ММП ЛНР «О работе комиссии при совете»', file: 'НПА рег/Приказы ММП ЛНР/Приказ ММП ЛНР о работе комиссии при совете.pdf', fmt: 'PDF', size: '7,8 МБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Общие вопросы', level: 'Республиканский', group: 'Приказы ММП ЛНР' },
    { id: 'mo-sovet-pol', title: 'Приказ ММП ЛНР «Положение об общественном совете»', file: 'НПА рег/Приказы ММП ЛНР/Приказ ММП ЛНР положение общественного совета.pdf', fmt: 'PDF', size: '981 КБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Общие вопросы', level: 'Республиканский', group: 'Приказы ММП ЛНР' },
    { id: 'mo-nko', title: 'Приказ ММП ЛНР «Порядок формирования реестра некоммерческих организаций»', file: 'НПА рег/Приказы ММП ЛНР/Приказ ММП ЛНР Порядок формирования реестра НКО.pdf', fmt: 'PDF', size: '16,6 МБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Общие вопросы', level: 'Республиканский', group: 'Приказы ММП ЛНР' },
    { id: 'mo-checks', title: 'Приказ ММП ЛНР «О проверках молодёжных центров»', file: 'НПА рег/Приказы ММП ЛНР/Приказ ММП ЛНР Проверки ДМ.pdf', fmt: 'PDF', size: '4,5 МБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Молодёжные центры', level: 'Республиканский', group: 'Приказы ММП ЛНР' },
    { id: 'mo-studreg', title: 'Приказ ММП ЛНР «О реестре студенческих отрядов»', file: 'НПА рег/Приказы ММП ЛНР/Приказ ММП ЛНР Реестр студ отрядов.pdf', fmt: 'PDF', size: '225 КБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Профессиональное развитие', level: 'Республиканский', group: 'Приказы ММП ЛНР' },
    { id: 'mo-prorectors', title: 'Приказ ММП ЛНР «О Совете проректоров по реализации молодёжной политики»', file: 'НПА рег/Приказы ММП ЛНР/Приказ ММП ЛНР Совет проректоров.pdf', fmt: 'PDF', size: '9,6 МБ', actual: 'действующая редакция', date: '2024-01-01', dir: 'Профессиональное развитие', level: 'Республиканский', group: 'Приказы ММП ЛНР' }
  ];

  const GUIDES = [
    { id: 'g-mr', title: 'Методические рекомендации для специалиста по работе с молодёжью', file: 'documents/methodological-recommendations/Методические рекомендации для специалиста по работе с молодежью.pdf', fmt: 'PDF', size: '452 КБ', actual: '2026', date: '2026-01-15', dir: 'Общие вопросы', text: 'Организация работы специалиста: планирование, мероприятия, документы, взаимодействие с молодёжью.' },
    { id: 'g-mp', title: 'Методическое пособие по молодёжной политике', file: 'documents/methodological-recommendations/Методическое пособие.pdf', fmt: 'PDF', size: '18,7 МБ', actual: '2026', date: '2026-01-15', dir: 'Общие вопросы', text: 'Базовое пособие по направлениям государственной молодёжной политики.' },
    { id: 'g-fgais', title: 'Гранты во ФГАИС «Молодёжь России» — профиль, заявка, соглашение и работа в системе', file: 'documents/youth-grants/Гранты во ФГАИС.pdf', fmt: 'PDF', size: '5,7 МБ', actual: '2025', date: '2025-09-01', dir: 'Проектная деятельность', text: 'Пошаговая инструкция по работе с федеральной государственной информационной системой.' },
    { id: 'g-idea', title: 'Методичка «Идея проекта»', file: 'documents/youth-grants/Методичка-идея проекта.pdf', fmt: 'PDF', size: '11 МБ', actual: '2025', date: '2025-09-01', dir: 'Проектная деятельность', text: 'Как сформулировать проблему, цель и концепцию молодёжного проекта.' },
    { id: 'g-budget', title: 'Методичка «Бюджетирование»', file: 'documents/youth-grants/Методичка бюджетирование.pdf', fmt: 'PDF', size: '83,5 МБ', actual: '2025', date: '2025-09-01', dir: 'Проектная деятельность', text: 'Планирование сметы молодёжного проекта: статьи расходов, обоснования, источники.' },
    { id: 'g-events', title: 'Методичка «Реализация мероприятий»', file: 'documents/youth-grants/Методичка-реализация мероприятий.pdf', fmt: 'PDF', size: '18,1 МБ', actual: '2025', date: '2025-09-01', dir: 'Проектная деятельность', text: 'Организация и проведение мероприятий проекта: подготовка, команда, площадка.' },
    { id: 'g-media', title: 'Методичка «Медиапродвижение проекта»', file: 'documents/youth-grants/Методичка-медиа.pdf', fmt: 'PDF', size: '40,6 МБ', actual: '2025', date: '2025-09-01', dir: 'Проектная деятельность', text: 'Информационное сопровождение: публикации, соцсети, работа с аудиторией.' },
    { id: 'g-cofin', title: 'Методичка «Софинансирование»', file: 'documents/youth-grants/Методичка-софинансирование.pdf', fmt: 'PDF', size: '3,6 МБ', actual: '2025', date: '2025-09-01', dir: 'Проектная деятельность', text: 'Собственный вклад и ресурсы партнёров в бюджете проекта.' },
    { id: 'g-report', title: 'Методичка «Отчётность»', file: 'documents/youth-grants/Методичка по отчетности.pdf', fmt: 'PDF', size: '11,9 МБ', actual: '2025', date: '2025-09-01', dir: 'Проектная деятельность', text: 'Требования к отчётности грантовых проектов: документы, подтверждения, сроки.' },
    { id: 'g-fl', title: 'Методические рекомендации для физических лиц — подготовка социального проекта и заявки', file: 'documents/youth-grants/Метод.рекомендации для физ.лиц.pdf', fmt: 'PDF', size: '4,6 МБ', actual: '2025', date: '2025-09-01', dir: 'Проектная деятельность', text: 'Официальные рекомендации Росмолодёжи для участников конкурса «Росмолодёжь.Гранты».' }
  ];

  const CHECKLISTS = [
    { id: 't-ch-week', title: 'Чек-лист «Планирование недели»', file: 'Чек-листы/Чек-лист Планирование недели.pdf', fmt: 'PDF', size: '154 КБ', actual: '2026', date: '2026-01-10', dir: 'Общие вопросы', text: 'Планер на неделю для специалиста по молодёжной работе.' },
    { id: 't-ch-habit', title: 'Чек-лист «Трекер привычки»', file: 'Чек-листы/Чек-лист Трекер привычки.pdf', fmt: 'PDF', size: '325 КБ', actual: '2026', date: '2026-01-10', dir: 'Личная эффективность', text: 'Трекер для выработки личной и профессиональной привычки.' },
    { id: 't-ch-resp', title: 'Чек-лист «10 шагов к персональной ответственности»', file: 'Чек-листы/Чек_лист_10_шагов_к_персональной_ответственности.pdf', fmt: 'PDF', size: '457 КБ', actual: '2026', date: '2026-01-10', dir: 'Личная эффективность', text: 'Памятка по развитию ответственности у молодых людей и у себя.' },
    { id: 't-ch-plan', title: 'Чек-лист «Как составить пошаговый план персонального развития»', file: 'Чек-листы/Чек_лист_Как_составить_пошаговый_план_персонального_развития.pdf', fmt: 'PDF', size: '562 КБ', actual: '2026', date: '2026-01-10', dir: 'Личная эффективность', text: 'Инструмент сопровождения молодёжи в личностном развитии.' },
    { id: 't-ch-mentor', title: 'Чек-лист «Направления работы наставника с молодыми людьми»', file: 'Чек-листы/Чек_лист_Направления_работы_наставника_с_молодыми_людьми.pdf', fmt: 'PDF', size: '410 КБ', actual: '2026', date: '2026-01-10', dir: 'Общие вопросы', text: 'Ключевые направления наставнической работы с молодёжью.' },
    { id: 't-ch-strat', title: 'Чек-лист «Стратегия молодёжной политики: вовлечение заинтересованных сторон»', file: 'Чек-листы/Чек_лист_Стратегия_МП_вовлечение_заинтересованных_сторон.pdf', fmt: 'PDF', size: '278 КБ', actual: '2026', date: '2026-01-10', dir: 'Общие вопросы', text: 'Чек-лист по работе со стейкхолдерами при разработке стратегии.' }
  ];

  const TEMPLATES = [
    { id: 't-letter-support', title: 'Шаблон письма поддержки «Росмолодёжь.Гранты»', file: 'documents/work-letter-templates/Шаблон письма поддержки Росмолодежь.Гранты.docx', fmt: 'DOCX', size: '55 КБ', actual: '2026', date: '2026-01-10', dir: 'Проектная деятельность', text: 'Готовая форма письма поддержки от организации для заявки на грант.' },
    { id: 't-letter-call', title: 'Шаблон письма-вызова на мероприятия', file: 'documents/work-letter-templates/Шаблон письма-вызова на мероприятия.docx', fmt: 'DOCX', size: '36 КБ', actual: '2026', date: '2026-01-10', dir: 'Общие вопросы', text: 'Форма официального приглашения участников на мероприятие.' },
  ];

  /* ---------- Проекты и программы (вкладка «Проекты и программы») ---------- */
  const PROG_TABS = [
    { id: 'youth-children', label: 'Молодёжь и дети' },
    { id: 'region-young', label: 'Регион для молодых' },
    { id: 'grants', label: 'Росмолодёжь.Гранты' }
  ];
  let kbProgTab = 'youth-children';
  let kbOpenAcc = {};

  const XLSX_ICON_KIND = 'XLSX';
  const PROG_DOCS = {
    'nat-reports': [
      { id: 'nr1', title: 'Форма отчёта по показателям региональных проектов', file: 'documents/regional-project-reports/Форма отчета по показателям РП.docx', fmt: 'DOCX', size: '45 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'nr2', title: 'Форма журнала мероприятий (показатели РП)', file: 'documents/regional-project-reports/Форма журнала мероприятий (показатели РП).docx', fmt: 'DOCX', size: '20 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'nr3', title: 'Шаблон сопроводительного письма', file: 'documents/regional-project-reports/Шаблон_сопроводительного_письма.docx', fmt: 'DOCX', size: '26 КБ', actual: '2026', date: '2026-01-10' }
    ],
    'rdm-reports': [
      { id: 'rr1', title: 'Форма ежемесячной отчётности — 2026', file: 'documents/regional-for-young-2026/Форма ежемесячной отчетности_2026.xlsx', fmt: XLSX_ICON_KIND, size: '48 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'rr2', title: 'Форма отчёта по реализации ремонтных работ', file: 'documents/regional-for-young-2026/Форма отчета по реализации ремонтных работ.xlsx', fmt: XLSX_ICON_KIND, size: '14 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'rr3', title: 'Методические рекомендации по заполнению отчёта', file: 'documents/regional-for-young-2026/Методические_рекомендации_по_заполнению_отчета_.docx', fmt: 'DOCX', size: '59 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'rr4', title: 'Шаблон сопроводительного письма', file: 'documents/regional-for-young-2026/Шаблон_сопроводительного_письма.docx', fmt: 'DOCX', size: '26 КБ', actual: '2026', date: '2026-01-10' }
    ],
    'rdm-contest': [
      { id: 'rc0', title: 'Положение о Всероссийском конкурсе «Регион для молодых» 2026 года', file: 'documents/regional-for-young-2026-competition/Положение Конкурс 2026.docx', fmt: 'DOCX', size: '72 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'rc1', title: 'Приложение 1. Заявление', file: 'documents/regional-for-young-2026-competition/Приложение_1_к_положению_заявление_1.docx', fmt: 'DOCX', size: '40 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'rc2', title: 'Приложение 2. Информационная карта региона', file: 'documents/regional-for-young-2026-competition/Приложение_2_к_положению_инф_карта_1.docx', fmt: 'DOCX', size: '44 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'rc3', title: 'Приложение 3. Концепция программы', file: 'documents/regional-for-young-2026-competition/Приложение_3_к_положение_концепция_1.docx', fmt: 'DOCX', size: '47 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'rc31', title: 'Приложение 3.1. Паспорт молодёжного центра', file: 'documents/regional-for-young-2026-competition/Приложение_3_1_к_концепции_паспорт_МЦ_1.docx', fmt: 'DOCX', size: '38 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'rc4', title: 'Приложение 4. Дорожная карта', file: 'documents/regional-for-young-2026-competition/Приложение_4_к_положению_дорожная_к_1.docx', fmt: 'DOCX', size: '39 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'rc5', title: 'Приложение 5. Дизайн-проект', file: 'documents/regional-for-young-2026-competition/Приложение_5_к_положению_дизайн_1.docx', fmt: 'DOCX', size: '43 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'rc6', title: 'Приложение 6. Смета программы (PDF)', file: 'documents/regional-for-young-2026-competition/Приложение_6_к_положению_смета_.docx', fmt: 'DOCX', size: '108 КБ', actual: '2026', date: '2026-01-10' },
      { id: 'rc6w', title: 'Приложение 6. Смета программы (Word)', file: 'documents/regional-for-young-2026-competition/Приложение_6_к_положению_смета_ворд_1.docx', fmt: 'DOCX', size: '108 КБ', actual: '2026', date: '2026-01-10' }
    ],
    'grants-npa': [
      { id: 'gn1', title: 'Постановление Правительства РФ № 1436 — правила предоставления грантов победителям Всероссийского конкурса молодёжных проектов', file: 'documents/youth-grants/Постановление Правительства РФ.pdf', fmt: 'PDF', size: '149 КБ', actual: '2025', date: '2025-09-01' },
      { id: 'gn2', title: 'Методические рекомендации для физических лиц — подготовка социального проекта и заявки', file: 'documents/youth-grants/Метод.рекомендации для физ.лиц.pdf', fmt: 'PDF', size: '4,6 МБ', actual: '2025', date: '2025-09-01' }
    ],
    'grants-guides': [
      { id: 'gg0', title: 'Гранты во ФГАИС «Молодёжь России» — профиль, заявка, соглашение и работа в системе', file: 'documents/youth-grants/Гранты во ФГАИС.pdf', fmt: 'PDF', size: '5,7 МБ', actual: '2025', date: '2025-09-01' },
      { id: 'gg1', title: 'Методичка «Идея проекта»', file: 'documents/youth-grants/Методичка-идея проекта.pdf', fmt: 'PDF', size: '11 МБ', actual: '2025', date: '2025-09-01' },
      { id: 'gg2', title: 'Методичка «Бюджетирование»', file: 'documents/youth-grants/Методичка бюджетирование.pdf', fmt: 'PDF', size: '83,5 МБ', actual: '2025', date: '2025-09-01' },
      { id: 'gg3', title: 'Методичка «Софинансирование»', file: 'documents/youth-grants/Методичка-софинансирование.pdf', fmt: 'PDF', size: '3,6 МБ', actual: '2025', date: '2025-09-01' },
      { id: 'gg4', title: 'Методичка «Реализация мероприятий»', file: 'documents/youth-grants/Методичка-реализация мероприятий.pdf', fmt: 'PDF', size: '18,1 МБ', actual: '2025', date: '2025-09-01' },
      { id: 'gg5', title: 'Методичка «Медиапродвижение проекта»', file: 'documents/youth-grants/Методичка-медиа.pdf', fmt: 'PDF', size: '40,6 МБ', actual: '2025', date: '2025-09-01' },
      { id: 'gg6', title: 'Методичка «Отчётность»', file: 'documents/youth-grants/Методичка по отчетности.pdf', fmt: 'PDF', size: '11,9 МБ', actual: '2025', date: '2025-09-01' }
    ]
  };
  const PROG_ALL = Object.values(PROG_DOCS).flat();

  const ALL = [
    ...NORM.map(d => ({ ...d, kind: 'norm' })),
    ...GUIDES.map(d => ({ ...d, kind: 'guide' })),
    ...CHECKLISTS.map(d => ({ ...d, kind: 'guide' })),
    ...TEMPLATES.map(d => ({ ...d, kind: 'template' }))
  ];

  const hrefOf = d => encodeURI(d.file).replace(/#/g, '%23');
  const popOf = id => (state.kbPop && state.kbPop[id]) || 0;
  function bumpPop(id) { state.kbPop = state.kbPop || {}; state.kbPop[id] = (state.kbPop[id] || 0) + 1; saveState(); }

  /* ---------- Состояние страницы ---------- */
  let kbTab = 'all';
  let kbQuery = '';
  let kbFilters = { fmt: 'all', level: 'all', dir: 'all', actual: 'all' };
  let kbSort = 'date';

  const TABS = [
    { id: 'all', label: 'Все материалы' },
    { id: 'norm', label: 'Нормативные документы' },
    { id: 'glossary', label: 'Глоссарий' },
    { id: 'guides', label: 'Инструкции' },
    { id: 'templates', label: 'Шаблоны' },
    { id: 'programs', label: 'Проекты и программы' },
    { id: 'structure', label: 'Структура отрасли' }
  ];
  const DIRECTIONS = ['Общие вопросы', 'Патриотическое воспитание', 'Добровольчество', 'Проектная деятельность', 'Профилактика', 'Молодёжные центры', 'Профессиональное развитие', 'Личная эффективность', 'Культура и досуг'];

  /* ---------- Фрагменты разметки ---------- */
  function fmtIcon(fmt) {
    if (fmt === 'XLSX') return '<span class="kb-fmt kb-fmt-xls"><i>XLS</i></span>';
    return fmt === 'PDF'
      ? '<span class="kb-fmt kb-fmt-pdf"><i>PDF</i></span>'
      : '<span class="kb-fmt kb-fmt-doc"><i>DOC</i></span>';
  }

  function docRow(d, compact) {
    const href = hrefOf(d);
    return `<article class="kb-doc" data-kb-popular="${d.id}">
      ${fmtIcon(d.fmt)}
      <div class="kb-doc-info">
        <h4>${esc(d.title)}</h4>
        <small>${d.fmt} · ${esc(d.size)} · Актуально на ${esc(d.actual)}${d.level ? ' · ' + esc(d.level) : ''}</small>
      </div>
      <div class="kb-doc-actions">
        ${d.fmt === 'PDF' ? `<button class="kb-icon-btn" data-kb-view="${d.id}" title="Предпросмотр">${iconSvg('book')}</button>` : ''}
        <a class="kb-icon-btn" href="${href}" target="_blank" rel="noopener" title="Открыть" data-kb-open="${d.id}">↗</a>
        <a class="kb-icon-btn" href="${href}" download title="Скачать">↓</a>
        ${saveButton({ id: 'kb:' + d.id, type: d.kind === 'norm' ? 'Документ' : d.kind === 'guide' ? 'Инструкция' : 'Шаблон', title: d.title, text: d.text || '', target: 'kb:' + d.id })}
      </div>
    </article>`;
  }

  function findDoc(id) { return ALL.concat(PROG_ALL).find(d => d.id === id); }

  /* ---------- Экран «Все материалы» ---------- */
  function renderAll() {
    const featured = ['fz-489', 'fz-261', 'fz-135', 'up-309', 'rl-mp', 'rp-gp'].map(findDoc).filter(Boolean);
    return `<div class="kb-all-grid">
      <section class="kb-norm-card">
        <header><span class="kb-norm-icon">⚖</span><h2>Нормативные материалы</h2><button class="kb-link-more" data-kb-tab="norm">Смотреть все →</button></header>
        <div class="kb-doc-list">${featured.map(d => docRow(d)).join('')}</div>
        ${featured.length ? '' : '<div class="kb-empty kb-empty-compact"><b>Документы появятся позже</b><span>Реестр наполняется администратором.</span></div>'}
      </section>
      <div class="kb-side-col">
        <button class="kb-side-card" data-kb-tab="glossary">
          <div class="kb-side-text"><h3>Глоссарий</h3><p>Ключевые термины и понятия в сфере молодёжной политики</p></div>
          <span class="kb-side-art kb-art-books" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="kb-side-arrow">›</span>
        </button>
        <button class="kb-side-card" data-kb-tab="templates">
          <div class="kb-side-text"><h3>Документы и шаблоны</h3><p>Готовые формы, положения, чек-листы и примеры документов</p></div>
          <span class="kb-side-art kb-art-folder" aria-hidden="true"><i></i><b></b></span>
          <span class="kb-side-arrow">›</span>
        </button>
      </div>
    </div>`;
  }

  /* ---------- Списки с фильтрами/сортировкой ---------- */
  function applyFilters(list) {
    let out = list.slice();
    if (kbFilters.fmt !== 'all') out = out.filter(d => d.fmt === kbFilters.fmt);
    if (kbFilters.level !== 'all') out = out.filter(d => (d.level || '') === kbFilters.level);
    if (kbFilters.dir !== 'all') out = out.filter(d => d.dir === kbFilters.dir);
    if (kbFilters.actual !== 'all') out = out.filter(d => kbFilters.actual === '2026' ? (d.actual || '').includes('2026') : true);
    const q = kbQuery.trim().toLowerCase();
    if (q) out = out.filter(d => (d.title + ' ' + (d.text || '') + ' ' + (d.dir || '')).toLowerCase().includes(q));
    if (kbSort === 'date') out.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    if (kbSort === 'name') out.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    if (kbSort === 'popular') out.sort((a, b) => popOf(b.id) - popOf(a.id));
    return out;
  }

  function filterPanel() {
    return `<div class="kb-filter-panel" id="kbFilterPanel" hidden>
      <div class="kb-filter-title"><div><b>Фильтры материалов</b><span>Уточните параметры поиска</span></div><button type="button" data-kb-fclose aria-label="Закрыть фильтры">×</button></div>
      <label><span>Тип документа</span><select data-kb-filter="fmt">
        <option value="all">Все форматы</option><option value="PDF" ${kbFilters.fmt === 'PDF' ? 'selected' : ''}>PDF</option><option value="DOCX" ${kbFilters.fmt === 'DOCX' ? 'selected' : ''}>DOCX</option>
      </select></label>
      <label><span>Уровень</span><select data-kb-filter="level">
        <option value="all">Все уровни</option><option ${kbFilters.level === 'Федеральный' ? 'selected' : ''}>Федеральный</option><option ${kbFilters.level === 'Республиканский' ? 'selected' : ''}>Республиканский</option>
      </select></label>
      <label><span>Направление</span><select data-kb-filter="dir">
        <option value="all">Все направления</option>${DIRECTIONS.map(d => `<option ${kbFilters.dir === d ? 'selected' : ''}>${d}</option>`).join('')}
      </select></label>
      <label><span>Актуальность</span><select data-kb-filter="actual">
        <option value="all">За всё время</option><option value="2026" ${kbFilters.actual === '2026' ? 'selected' : ''}>Обновлено в 2026 году</option>
      </select></label>
      <button class="kb-btn-ghost" data-kb-fclear>Сбросить</button>
    </div>`;
  }

  function renderDocList(list, emptyText) {
    const out = applyFilters(list);
    if (!out.length) return `<div class="kb-empty"><b>Ничего не найдено</b><span>${emptyText || 'Попробуйте изменить запрос или сбросить фильтры.'}</span></div>`;
    return `<div class="kb-doc-list kb-doc-list-full">${out.map(d => docRow(d)).join('')}</div>`;
  }

  const NORM_TABS = [
    { id: 'federal', label: 'Федеральные НПА' },
    { id: 'regional', label: 'Региональные НПА' },
    { id: 'standards', label: 'Стандарты Росмолодёжи' }
  ];
  let kbNormTab = 'federal';

  const GUIDE_TABS = [
    { id: 'method', label: 'Методические материалы' },
    { id: 'checklists', label: 'Чек-листы' }
  ];
  let kbGuideTab = 'method';

  function renderGuidesTab() {
    const isMethod = kbGuideTab === 'method';
    const list = isMethod ? GUIDES : CHECKLISTS;
    return `<section class="kb-panel-card">
      <nav class="kb-prog-tabs" aria-label="Инструкции">${GUIDE_TABS.map(t => `<button class="${kbGuideTab === t.id ? 'active' : ''}" data-kb-gtab="${t.id}">${t.label}</button>`).join('')}</nav>
      <header class="kb-panel-head"><h2>${isMethod ? 'Методические материалы' : 'Чек-листы'}</h2><span class="kb-panel-meta">${list.length} ${isMethod ? 'материалов' : 'чек-листов'}</span></header>
      ${renderDocList(list, 'Ничего не найдено по вашему запросу.')}
    </section>`;
  }

  function renderTemplatesTab() {
    return `<section class="kb-panel-card">
      <header class="kb-panel-head"><h2>Документы и шаблоны</h2><span class="kb-panel-meta">${TEMPLATES.length} материалов · письма, чек-листы, стандарты</span></header>
      <div class="kb-quick-links">
        <button class="kb-chip" data-kb-tpl="letters">Шаблоны писем</button>
        <button class="kb-chip" data-kb-tpl="reports">Формы отчётов</button>
      </div>
      ${renderDocList(TEMPLATES, 'Ни один шаблон не соответствует запросу.')}
    </section>`;
  }

  /* ---------- Проекты и программы: аккордеоны документов ---------- */
  function accHtml(id, title, docs, kind) {
    const open = kbOpenAcc[id];
    return `<section class="kb-acc ${open ? 'open' : ''}">
      <button class="kb-acc-head" data-kb-acc="${id}">
        <span class="kb-acc-title">${esc(title)}</span>
        <span class="kb-acc-meta">${docs.length} ${docs.length === 1 ? 'документ' : docs.length < 5 ? 'документа' : 'документов'}</span>
        <span class="kb-acc-arrow">⌄</span>
      </button>
      <div class="kb-acc-body" ${open ? '' : 'hidden'}><div class="kb-doc-list">${docs.map(d => docRow({ ...d, kind: kind || 'template' })).join('')}</div></div>
    </section>`;
  }

  const FED_GROUPS = [
    { id: 'laws', title: 'Федеральные законы' },
    { id: 'decrees', title: 'Указы Президента РФ' },
    { id: 'orders', title: 'Распоряжения Правительства РФ' }
  ];

  const NORM_GROUPS = [
    { id: 'laws', title: 'Законы ЛНР' },
    { id: 'decrees', title: 'Постановления Правительства ЛНР' },
    { id: 'orders', title: 'Указы Главы ЛНР' },
    { id: 'ministry', title: 'Приказы ММП ЛНР' }
  ];

  function renderNormTab() {
    const list = NORM.filter(d => kbNormTab === 'standards' ? d.std : kbNormTab === 'federal' ? (d.level || '') === 'Федеральный' && !d.std : (d.level || '') === 'Республиканский');
    const filtered = kbQuery.trim() || kbFilters.fmt !== 'all' || kbFilters.level !== 'all' || kbFilters.dir !== 'all' || kbFilters.actual !== 'all';
    let body;
    if (!list.length) {
      body = '<div class="kb-empty"><b>Реестр пока пуст</b><span>Документы появятся после загрузки администратором.</span></div>';
    } else if ((kbNormTab === 'regional' || kbNormTab === 'federal') && !filtered) {
      const groups = kbNormTab === 'regional' ? NORM_GROUPS : FED_GROUPS;
      body = `<div class="kb-acc-list">${groups.map(g => accHtml('norm-' + kbNormTab + '-' + g.id, g.title, list.filter(d => d.group === g.title), 'norm')).join('')}</div>`;
    } else {
      body = renderDocList(list, 'Ни один документ не соответствует запросу.');
    }
    return `<section class="kb-panel-card">
      <header class="kb-panel-head"><h2>Нормативные документы</h2><span class="kb-panel-meta">${kbNormTab === 'regional' ? list.length + ' документов в реестре' : 'обновление по мере выхода редакций'}</span></header>
      <nav class="kb-prog-tabs" aria-label="Нормативные документы">${NORM_TABS.map(t => `<button class="${kbNormTab === t.id ? 'active' : ''}" data-kb-ntab="${t.id}">${t.label}</button>`).join('')}</nav>
      ${body}
    </section>`;
  }
  function renderProgYouthChildren() {
    const scheme = 'assets/projects/national-project-youth-and-children.png';
    return `<div class="kb-prog">
      <div class="kb-prog-lead"><span class="eyebrow">Национальный проект</span><h2>Молодёжь и дети</h2>
      <p>Схема федеральных и региональных проектов, результатов и показателей для Луганской Народной Республики.</p></div>
      <a class="kb-scheme" href="${scheme}" target="_blank" rel="noopener"><img src="${scheme}" alt="Схема национального проекта «Молодёжь и дети»"><span class="kb-scheme-zoom">Открыть крупно ↗</span></a>
      <div class="kb-acc-list">
        ${accHtml('nat-reports', 'Отчёты по показателям региональных проектов', PROG_DOCS['nat-reports'])}
      </div>
    </div>`;
  }

  function renderProgRegionYoung() {
    return `<div class="kb-prog">
      <div class="kb-prog-lead"><span class="eyebrow">Всероссийский конкурс Росмолодёжи · 2026</span><h2>Регион для молодых</h2>
      <p>Программы комплексного развития молодёжной политики: пространства и регулярная работа с молодёжью.</p></div>
      <div class="kb-acc-list">
        ${accHtml('rdm-contest', 'Документы конкурса', PROG_DOCS['rdm-contest'])}
        ${accHtml('rdm-reports', 'Формы отчётности · 2026', PROG_DOCS['rdm-reports'])}
      </div>
    </div>`;
  }

  function renderProgGrants() {
    return `<div class="kb-prog">
      <div class="kb-prog-lead"><span class="eyebrow">Всероссийский конкурс молодёжных проектов</span><h2>Росмолодёжь.Гранты</h2>
      <p>Грантовая поддержка социальных проектов, созданных и реализуемых молодыми людьми от 14 до 35 лет.</p></div>
      <div class="kb-acc-list">
        ${accHtml('grants-npa', 'Правила конкурса и нормативная база', PROG_DOCS['grants-npa'])}
        ${accHtml('grants-guides', 'Методические материалы и инструкции', PROG_DOCS['grants-guides'])}
      </div>
    </div>`;
  }

  function renderProgramsTab() {
    const body = kbProgTab === 'youth-children' ? renderProgYouthChildren()
      : kbProgTab === 'region-young' ? renderProgRegionYoung()
      : renderProgGrants();
    return `<section class="kb-panel-card">
      <nav class="kb-prog-tabs" aria-label="Проекты и программы">${PROG_TABS.map(t => `<button class="${kbProgTab === t.id ? 'active' : ''}" data-kb-progtab="${t.id}">${t.label}</button>`).join('')}</nav>
      ${body}
    </section>`;
  }

  /* ---------- Поиск по всей базе ---------- */
  function renderSearchResults(q) {
    const n = q.trim().toLowerCase();
    const docs = ALL.filter(d => (d.title + ' ' + (d.text || '') + ' ' + (d.dir || '')).toLowerCase().includes(n));
    const progDocs = PROG_ALL.filter(d => d.title.toLowerCase().includes(n));
    const terms = (typeof glossaryEntries !== 'undefined' ? glossaryEntries : []).filter(e => (e.abbreviation + ' ' + e.expansion + ' ' + e.explanation).toLowerCase().includes(n)).slice(0, 12);
    if (!docs.length && !terms.length && !progDocs.length) {
      return `<div class="kb-empty"><b>Ничего не найдено по запросу «${esc(q)}»</b><span>Проверьте написание или попробуйте более общие слова: «грант», «отчёт», «мероприятие».</span></div>`;
    }
    return `<div class="kb-search-results">
      ${docs.length ? `<section><h3>Материалы · ${docs.length}</h3><div class="kb-doc-list">${docs.slice(0, 8).map(d => docRow(d)).join('')}</div>${docs.length > 8 ? `<button class="kb-link-more" data-kb-tab="${docs[0].kind === 'norm' ? 'norm' : docs[0].kind === 'guide' ? 'guides' : 'templates'}">Все результаты в разделе →</button>` : ''}</section>` : ''}
      ${progDocs.length ? `<section><h3>Проекты и программы · ${progDocs.length}</h3><div class="kb-doc-list">${progDocs.slice(0, 6).map(d => docRow({ ...d, kind: 'template' })).join('')}</div>${progDocs.length > 6 ? `<button class="kb-link-more" data-kb-tab="programs">Открыть «Проекты и программы» →</button>` : ''}</section>` : ''}
      ${terms.length ? `<section><h3>Термины глоссария · ${terms.length}</h3><div class="kb-term-grid">${terms.map(e => `<button class="kb-term" data-kb-tab="glossary"><b>${esc(e.abbreviation)}</b><span>${esc(e.expansion)}</span></button>`).join('')}</div></section>` : ''}
    </div>`;
  }

  /* ---------- Главный рендер ---------- */
  function heroHtml() {
    const savedCount = (state.savedItems || []).length;
    return `<section class="kb-hero">
      <div class="kb-hero-decor" aria-hidden="true"><i class="ring"></i><i class="diamond"></i><i class="dots"></i><i class="wave"></i><i class="spark">✦</i></div>
      <div class="kb-hero-text">
        <h2>Вся база знаний<br>о молодёжной политике</h2>
        <p>Документы, инструкции, шаблоны, практики<br>и полезные материалы — в одном месте</p>
      </div>
      <div class="kb-hero-iskorik" data-iskorik-animation><img src="assets/iskorik/iskorik-knowledge-transparent.webp?v=3" alt="Искорик читает документ"></div>
      <button class="kb-saved-card" data-view="saved">
        <span class="kb-saved-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:24px;height:24px"><path d="M6.5 3.5h11a1 1 0 0 1 1 1V21l-6.5-4.2L5.5 21V4.5a1 1 0 0 1 1-1z"/></svg></span>
        <span class="kb-saved-text"><b>Сохранённые материалы</b><small>Ваши закладки и подборки${savedCount ? ' · ' + savedCount : ''}</small></span>
        <span class="kb-saved-arrow">›</span>
      </button>
    </section>`;
  }

  function tabBarHtml() {
    return `<div class="kb-toolbar">
      <nav class="kb-tabs" aria-label="Разделы базы знаний">${TABS.map(t => `<button class="${kbTab === t.id ? 'active' : ''}" data-kb-tab="${t.id}">${t.label}</button>`).join('')}</nav>
      <div class="kb-tools">
        <div class="kb-filter-wrap">
          <button class="kb-tool-btn" data-kb-filters aria-expanded="false"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:7px"><path d="M4 5h16l-6 8v6l-4 2v-8L4 5z"/></svg>Фильтры</button>
          ${filterPanel()}
        </div>
        <div class="kb-filter-wrap">
          <button class="kb-tool-btn" data-kb-sortbtn>⇅ <span id="kbSortLabel">${kbSort === 'date' ? 'По дате' : kbSort === 'name' ? 'По названию' : 'По популярности'}</span></button>
          <div class="kb-filter-panel kb-sort-panel" id="kbSortPanel" hidden>
            ${[['date', 'По дате'], ['name', 'По названию'], ['popular', 'По популярности']].map(([v, l]) => `<button class="kb-sort-opt ${kbSort === v ? 'active' : ''}" data-kb-sort="${v}">${l}</button>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
  }

  function renderKnowledgeBase() {
    document.body.dataset.pageview = 'knowledge';
    let bodyHtml = '';
    if (kbQuery.trim()) {
      bodyHtml = renderSearchResults(kbQuery);
    } else if (kbTab === 'all') bodyHtml = renderAll();
    else if (kbTab === 'norm') bodyHtml = renderNormTab();
    else if (kbTab === 'guides') bodyHtml = renderGuidesTab();
    else if (kbTab === 'templates') bodyHtml = renderTemplatesTab();
    else if (kbTab === 'programs') bodyHtml = renderProgramsTab();
    else if (kbTab === 'structure') bodyHtml = renderIndustryStructure(true);

    if (kbTab === 'glossary' && !kbQuery.trim()) { renderGlossary(''); return; }

    content.innerHTML = `
      <div class="kb-head">
        <h1 class="kb-title" aria-label="База знаний">${[...'База знаний'].map((letter, index) => `<span style="--letter:${index}">${letter === ' ' ? '&nbsp;' : letter}</span>`).join('')}</h1>
        <label class="kb-search"><span>⌕</span><input id="kbSearch" type="search" value="${esc(kbQuery)}" placeholder="Найти в базе знаний..." autocomplete="off"></label>
      </div>
      ${heroHtml()}
      ${tabBarHtml()}
      <div class="kb-body" id="kbBody">${bodyHtml}</div>`;

    const input = document.getElementById('kbSearch');
    if (input) {
      input.addEventListener('input', () => { kbQuery = input.value; const pos = input.selectionStart; renderKnowledgeBase(); const el = document.getElementById('kbSearch'); el.focus(); el.setSelectionRange(pos, pos); });
    }
    initStructureMap();
  }

  function initStructureMap() {
    const viewport = document.querySelector('[data-kb-map-viewport]');
    if (!viewport || viewport.dataset.dragReady) return;
    viewport.dataset.dragReady = 'true';
    let drag = null;
    viewport.addEventListener('pointerdown', event => {
      if (event.target.closest('button, a')) return;
      drag = { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add('dragging');
    });
    viewport.addEventListener('pointermove', event => {
      if (!drag) return;
      viewport.scrollLeft = drag.left - (event.clientX - drag.x);
      viewport.scrollTop = drag.top - (event.clientY - drag.y);
    });
    const stopDrag = () => { drag = null; viewport.classList.remove('dragging'); };
    viewport.addEventListener('pointerup', stopDrag);
    viewport.addEventListener('pointercancel', stopDrag);
  }

  /* ---------- Обработчики ---------- */
  document.addEventListener('click', event => {
    const tab = event.target.closest('[data-kb-tab]');
    if (tab) {
      kbTab = tab.getAttribute('data-kb-tab');
      if (kbTab === 'glossary') { renderGlossary(''); return; }
      renderKnowledgeBase();
      if (kbTab === 'structure') requestAnimationFrame(() => document.querySelector('.kb-structure-section')?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
      return;
    }
    const progtab = event.target.closest('[data-kb-progtab]');
    if (progtab) { kbProgTab = progtab.getAttribute('data-kb-progtab'); renderKnowledgeBase(); return; }
    const gtab = event.target.closest('[data-kb-gtab]');
    if (gtab) { kbGuideTab = gtab.getAttribute('data-kb-gtab'); renderKnowledgeBase(); return; }
    const ntab = event.target.closest('[data-kb-ntab]');
    if (ntab) { kbNormTab = ntab.getAttribute('data-kb-ntab'); renderKnowledgeBase(); return; }
    const acc = event.target.closest('[data-kb-acc]');
    if (acc) { const id = acc.getAttribute('data-kb-acc'); kbOpenAcc[id] = !kbOpenAcc[id]; renderKnowledgeBase(); return; }

    if (event.target.closest('[data-kb-filters]')) {
      const p = document.getElementById('kbSortPanel'); if (p) p.hidden = true;
      const panel = document.getElementById('kbFilterPanel');
      const button = event.target.closest('[data-kb-filters]');
      if (panel) {
        panel.hidden = !panel.hidden;
        button.setAttribute('aria-expanded', String(!panel.hidden));
        button.classList.toggle('active', !panel.hidden);
      }
      return;
    }
    if (event.target.closest('[data-kb-fclose]')) {
      const panel = document.getElementById('kbFilterPanel');
      const button = document.querySelector('[data-kb-filters]');
      if (panel) panel.hidden = true;
      button?.classList.remove('active');
      button?.setAttribute('aria-expanded', 'false');
      return;
    }
    if (event.target.closest('[data-kb-sortbtn]')) {
      const p = document.getElementById('kbFilterPanel'); if (p) p.hidden = true;
      const panel = document.getElementById('kbSortPanel');
      if (panel) panel.hidden = !panel.hidden;
      return;
    }
    const sortOpt = event.target.closest('[data-kb-sort]');
    if (sortOpt) {
      kbSort = sortOpt.getAttribute('data-kb-sort');
      const panel = document.getElementById('kbSortPanel'); if (panel) panel.hidden = true;
      renderKnowledgeBase();
      return;
    }
    if (event.target.closest('[data-kb-fclear]')) {
      kbFilters = { fmt: 'all', level: 'all', dir: 'all', actual: 'all' };
      renderKnowledgeBase();
      return;
    }
    const npaFull = event.target.closest('[data-kb-npa-full]');
    if (npaFull) { renderNormativeBase(); return; }
    const tpl = event.target.closest('[data-kb-tpl]');
    if (tpl) { renderTemplates(tpl.getAttribute('data-kb-tpl')); return; }

    const viewBtn = event.target.closest('[data-kb-view]');
    if (viewBtn) {
      const d = findDoc(viewBtn.getAttribute('data-kb-view'));
      if (d) { bumpPop(d.id); openPreview(d); }
      return;
    }
    const openBtn = event.target.closest('[data-kb-open]');
    if (openBtn) { const d = findDoc(openBtn.getAttribute('data-kb-open')); if (d) bumpPop(d.id); return; }

    // закрытие выпадашек по клику вне
    if (!event.target.closest('.kb-filter-wrap')) {
      document.getElementById('kbFilterPanel')?.setAttribute('hidden', '');
      document.getElementById('kbSortPanel')?.setAttribute('hidden', '');
      const button = document.querySelector('[data-kb-filters]');
      button?.classList.remove('active');
      button?.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('change', event => {
    const sel = event.target.closest('[data-kb-filter]');
    if (sel) {
      kbFilters[sel.getAttribute('data-kb-filter')] = sel.value;
      renderKnowledgeBase();
      const panel = document.getElementById('kbFilterPanel');
      const button = document.querySelector('[data-kb-filters]');
      if (panel) panel.hidden = false;
      button?.classList.add('active');
      button?.setAttribute('aria-expanded', 'true');
    }
  });

  /* ---------- Предпросмотр PDF ---------- */
  function openPreview(d) {
    const url = hrefOf(d);
    modalContent.innerHTML = `<div class="modal-body kb-preview">
      <div class="kb-preview-head"><div><span class="eyebrow">Предпросмотр · ${d.fmt} · ${esc(d.size)}</span><h2>${esc(d.title)}</h2></div>
      <div class="button-row"><a class="primary-button" href="${url}" target="_blank" rel="noopener">Открыть в новой вкладке</a><a class="secondary-button dark" href="${url}" download>Скачать</a><button class="secondary-button dark" data-action="close-modal">Закрыть</button></div></div>
      <iframe class="kb-preview-frame" src="${url}" title="Предпросмотр документа"></iframe>
      <p class="kb-preview-note">Если документ не отобразился во фрейме, используйте «Открыть в новой вкладке» — браузер покажет файл самостоятельно.</p>
    </div>`;
    if (!modal.open) modal.showModal();
  }

  /* ---------- Переопределение главного рендера ---------- */
  window.renderKnowledge = function (query) {
    if (typeof query === 'string') {
      kbQuery = query;
    } else {
      kbTab = 'all';
      kbQuery = '';
    }
    renderKnowledgeBase();
  };
})();
