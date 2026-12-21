export type Locale = "en" | "ru";

export interface UiStrings {
  brandName: string;
  brandTagline: string;
  nav: {
    forHiring: string;
    practiceTasks: string;
    howItWorks: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    ctaHiring: string;
    ctaApplicant: string;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    hiringTitle: string;
    hiringSteps: { title: string; desc: string }[];
    applicantTitle: string;
    applicantSteps: { title: string; desc: string }[];
  };
  tasksSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    customCta: string;
    rubricNote: string;
    startBtn: string;
    minSuffix: string;
  };
  footer: {
    left: string;
    right: string;
  };
  builder: {
    badge: string;
    title: string;
    subtitle: string;
    presetsLabel: string;
    companyLabel: string;
    companyPlaceholder: string;
    roleLabel: string;
    rolePlaceholder: string;
    formatLabel: string;
    formats: {
      written: { title: string; desc: string };
      visual: { title: string; desc: string };
      linkBreakdown: { title: string; desc: string };
    };
    purpleLabel: string;
    purplePlaceholder: string;
    dealbreakersLabel: string;
    dealbreakersPlaceholder: string;
    headacheLabel: string;
    headachePlaceholder: string;
    antiExploitNote: string;
    submitIdle: string;
    submitLoading: string;
    readyBadge: string;
    buildAnother: string;
    candidateLinkTitle: string;
    candidateLinkDesc: string;
    copyCandidate: string;
    copied: string;
    previewCandidate: string;
    inboxTitle: string;
    inboxDesc: string;
    copyInbox: string;
    openInbox: string;
    previewHeading: string;
  };
  workspace: {
    backAll: string;
    scenario: string;
    constraints: string;
    deliverable: string;
    rubricTitle: string;
    yourWork: string;
    workHint: string;
    piiToggle: string;
    piiClean: string;
    piiScrubbedSuffix: string;
    piiPreviewTitle: string;
    charsLabel: string;
    pastesLabel: string;
    tabsLabel: string;
    nextHint: string;
    submitDefense: string;
    readingWork: string;
    scoringProof: string;
    bottomNote: string;
    tryAgain: string;
    reportHeading: string;
    lockedContactLabel: string;
    lockedContactPlaceholder: string;
    lockedContactHint: string;
    visualUploadLabel: string;
    submittedBanner: string;
  };
  defense: {
    title: string;
    questionOf: string;
    inspectingLabel: string;
    fairnessNote: string;
    voiceBtn: string;
    typingBtn: string;
    speakBtn: string;
    stopMicBtn: string;
    listeningLabel: string;
    speakPromptLabel: string;
    typingPromptLabel: string;
    placeholder: string;
    cancel: string;
    nextQ: string;
    finishScore: string;
    pasteBlocked: string;
  };
}

export const UI_STRINGS: Record<Locale, UiStrings> = {
  en: {
    brandName: "ByMerit",
    brandTagline: "Micro-Task Hiring by Merit",
    nav: {
      forHiring: "Create Hiring Task",
      practiceTasks: "Practice Tasks",
      howItWorks: "How It Works",
    },
    hero: {
      badge: "No CVs Needed · Zero Pedigree Bias · Live 90-Second Thinking Check",
      title: "See how candidates actually think — before you spend hours interviewing.",
      subtitle:
        "Skip reading 100 AI-polished CVs. Give applicants one realistic 30-minute scenario, verify their reasoning in a quick 90-second defense, and interview only the top 3–5 people who actually think like your team.",
      ctaHiring: "Hiring? Create a 30-Min Test Link",
      ctaApplicant: "Job Seeker? Try a Practice Task",
    },
    howItWorks: {
      eyebrow: "Quick Guide · 2 Minutes to Start",
      title: "How ByMerit Works",
      hiringTitle: "For Hiring Managers & Founders",
      hiringSteps: [
        {
          title: "1. Build a 30-min role scenario (60 seconds)",
          desc: "Tell us the role, a real Tuesday headache, and your team's thinking style. Our AI turns it into a fictional sandbox (never unpaid client work).",
        },
        {
          title: "2. Paste 1 link into your job post",
          desc: "Share your screening link on Telegram, LinkedIn, or hh.kg instead of collecting CVs. Every applicant is scored blind with names and contacts hidden.",
        },
        {
          title: "3. Interview only verified thinkers",
          desc: "Our 90-second defense exposes copy-pasted AI answers and highlights the reasoning behind each choice. Unlock contacts only for your top picks.",
        },
      ],
      applicantTitle: "For Job Seekers & Interns",
      applicantSteps: [
        {
          title: "1. Show how you think — not your CV",
          desc: "Pick a realistic 30-minute task. No degree, photo, or connections required — personal details are scrubbed automatically.",
        },
        {
          title: "2. Explain your 'Why' in 90 seconds",
          desc: "Answer 3 quick questions about your own decisions using your mic (or timed typing). Plain common sense always beats buzzwords.",
        },
        {
          title: "3. Get honest mentor feedback + proof link",
          desc: "Every applicant gets actionable feedback on what worked and what to improve — plus a tamper-evident Verified Proof Link for your portfolio.",
        },
      ],
    },
    tasksSection: {
      eyebrow: "Hands-On Practice Roles",
      title: "Try a Realistic 30-Minute Task Right Now",
      subtitle:
        "Built for real local & remote roles where CVs don't tell the full story. Test how you think, get instant mentor feedback, or create a custom task for your own team.",
      customCta: "Need a different role? Build a custom link →",
      rubricNote: "Reasoning-first rubric · Non-native fair",
      startBtn: "Start Task",
      minSuffix: "min",
    },
    footer: {
      left: "ByMerit — Hiring by real thinking, not connections. Fictional sandboxes only (zero unpaid spec work).",
      right: "Fair screening for hiring teams & honest learning feedback for every applicant.",
    },
    builder: {
      badge: "AI Recruiter Task Builder · Team Style Calibration",
      title: "Create a Blind 30-Minute Screening Link for Any Role",
      subtitle:
        "Answer 4 quick questions below. We turn your real Tuesday headache into a fictional 30-minute scenario that tests how applicants think and why they make their choices — not memorized buzzwords.",
      presetsLabel: "Try a 1-Click Role Preset (or type your own below)",
      companyLabel: "1. Your Company / Team Name",
      companyPlaceholder: "e.g., Nomad Coffee Studio",
      roleLabel: "Role You Are Hiring For",
      rolePlaceholder: "e.g., Event Coordinator, Podcast Video Editor...",
      formatLabel: "2. Best Deliverable Format for This Role",
      formats: {
        written: { title: "Written Action Plan", desc: "Events, Ops, Admin, Support" },
        visual: { title: "Visual Upload + Notes", desc: "Photographer, Designer, Social" },
        linkBreakdown: { title: "Clip / Workflow Brief", desc: "Video Editor, Reels, Content" },
      },
      purpleLabel: "3. Your Team's Thinking Style (What makes you say YES?)",
      purplePlaceholder: "e.g., Calm under pressure, practical common sense, clear reasoning...",
      dealbreakersLabel: "Dealbreakers (What makes you say NO?)",
      dealbreakersPlaceholder: "e.g., Generic AI buzzwords, waiting for permission on small issues...",
      headacheLabel: "4. Describe a Typical Tuesday Problem for This Role",
      headachePlaceholder:
        "e.g., 90 minutes before a 150-person meetup, the speaker is delayed and the projector cable is dead...",
      antiExploitNote:
        "Anti-exploitation guardrail: Our AI automatically turns this into a fictionalized 30-minute sandbox so candidates never do unpaid client work.",
      submitIdle: "Generate Screening Link & Private Inbox",
      submitLoading: "Building Non-Commercial Sandbox...",
      readyBadge: "Live Screening Link Ready",
      buildAnother: "Build Another Role",
      candidateLinkTitle: "1. Candidate Screening Link (Public)",
      candidateLinkDesc: "Paste this into your Telegram group, LinkedIn post, or hh.kg listing.",
      copyCandidate: "Copy Candidate Link",
      copied: "Copied!",
      previewCandidate: "Preview as Candidate",
      inboxTitle: "2. Private Recruiter Inbox (Bookmark This!)",
      inboxDesc:
        "Keep this secret link safe. Watch applicants rank blind and reveal contacts only for your top picks.",
      copyInbox: "Copy Secret Inbox Link",
      openInbox: "Open Blind Inbox",
      previewHeading: "Generated Non-Commercial Sandbox Preview",
    },
    workspace: {
      backAll: "All Practice Tasks",
      scenario: "Scenario",
      constraints: "Constraints",
      deliverable: "What to Write",
      rubricTitle: "How You Will Be Evaluated (Reasoning First)",
      yourWork: "Your Blind Workspace",
      workHint: "Write in your own words. Any name, phone, email, or university is scrubbed automatically.",
      piiToggle: "PII Stripper",
      piiClean: "PII Clean",
      piiScrubbedSuffix: "personal detail(s) auto-redacted",
      piiPreviewTitle: "What Hiring Staff & AI Scorer Actually See (PII Stripped)",
      charsLabel: "chars",
      pastesLabel: "Pastes",
      tabsLabel: "Tab switches",
      nextHint: "Next: 3 quick 30-second questions asking WHY you made your choices.",
      submitDefense: "Submit & Start 90s Defense",
      readingWork: "Reading Your Work...",
      scoringProof: "Scoring & Signing Proof...",
      bottomNote:
        "Every completed task generates honest 3-point Mentor Feedback and a shareable Verified Proof Link.",
      tryAgain: "Try Again",
      reportHeading: "Your Blind Defense & Mentor Feedback Report",
      lockedContactLabel: "Locked Contact for Interview Invite (Telegram, WhatsApp, or Email)",
      lockedContactPlaceholder: "e.g., @your_telegram or +996 555 000 111 or email@example.com",
      lockedContactHint:
        "Stays 100% hidden during blind scoring & ranking. Revealed ONLY if the team clicks 'Invite to Interview'.",
      visualUploadLabel: "Attach Visual Sample (PNG / JPG / WebP, max 2MB)",
      submittedBanner:
        "Submitted anonymously! Your contact info stays locked unless the team invites you to interview. Below is your personal Mentor Feedback & Verified Proof Link.",
    },
    defense: {
      title: "90-Second Timed Live Defense",
      questionOf: "Question",
      inspectingLabel: "Asking about your exact choice",
      fairnessNote:
        "Explain your 'Why' in plain words — accents and grammar are never penalized.",
      voiceBtn: "Live Voice Mic",
      typingBtn: "Timed Typing Fallback",
      speakBtn: "Click to Speak",
      stopMicBtn: "Stop Mic",
      listeningLabel: "Listening live... explain your reasoning clearly:",
      speakPromptLabel: "Press 'Click to Speak' above (or type directly below):",
      typingPromptLabel: "Type your quick explanation before the 30-second timer ends:",
      placeholder: "Explain WHY you chose this in 2–3 plain sentences...",
      cancel: "Cancel defense",
      nextQ: "Next Question",
      finishScore: "Finish Defense & Score",
      pasteBlocked: "Paste is disabled during the live 90-second defense.",
    },
  },
  ru: {
    brandName: "ByMerit",
    brandTagline: "Отбор по делу, а не по резюме",
    nav: {
      forHiring: "Создать тест",
      practiceTasks: "Задачи",
      howItWorks: "Как это работает",
    },
    hero: {
      badge: "Без резюме · Без предвзятости · Живая 90-секундная проверка логики",
      title: "Узнайте, как кандидат действительно думает — до долгих собеседований.",
      subtitle:
        "Хватит читать 100 одинаковых резюме от ChatGPT. Дайте кандидатам одну реалистичную 30-минутную ситуацию, проверьте их логику в короткой 90-секундной защите и позовите на интервью только 3–5 лучших, кто мыслит на одной волне с вашей командой.",
      ctaHiring: "Нанимаете? Создать тест за 1 минуту",
      ctaApplicant: "Ищете работу? Пройти практику",
    },
    howItWorks: {
      eyebrow: "Короткая инструкция · Старт за 2 минуты",
      title: "Как работает ByMerit",
      hiringTitle: "Для руководителей и рекрутеров",
      hiringSteps: [
        {
          title: "1. Соберите 30-минутный кейс (60 секунд)",
          desc: "Опишите роль, типичную рабочую проблему и стиль мышления вашей команды. ИИ превратит это в учебный сценарий (без бесплатной эксплуатации).",
        },
        {
          title: "2. Вставьте 1 ссылку в вакансию",
          desc: "Отправьте ссылку в Telegram, LinkedIn или hh.kg вместо сбора резюме. Все ответы оцениваются вслепую — без имён, вузов и контактов.",
        },
        {
          title: "3. Собеседуйте только проверенных",
          desc: "90-секундная защита сразу выявляет скопированные ответы из ИИ и показывает, почему человек принял решение. Контакты открываются только для лучших.",
        },
      ],
      applicantTitle: "Для соискателей и стажёров",
      applicantSteps: [
        {
          title: "1. Покажите, как вы думаете — без резюме",
          desc: "Выберите практическую задачу на 30 минут. Диплом, фото и связи не нужны — личные данные скрываются автоматически.",
        },
        {
          title: "2. Объясните своё «почему» за 90 секунд",
          desc: "Ответьте на 3 коротких вопроса о ваших же решениях голосом (или текстом на время). Здравый смысл важнее красивых терминов.",
        },
        {
          title: "3. Получите честный разбор и ссылку-доказательство",
          desc: "Каждый участник получает конкретную обратную связь, что усилить, и защищённую ссылку-доказательство для портфолио или hh.kg.",
        },
      ],
    },
    tasksSection: {
      eyebrow: "Практические роли для нашего рынка",
      title: "Попробуйте 30-минутную задачу прямо сейчас",
      subtitle:
        "Собрано для живых локальных и удалённых ролей, где резюме почти ничего не говорит. Проверьте свой ход мыслей или создайте свой тест для найма.",
      customCta: "Нужна другая роль? Создать свой тест →",
      rubricNote: "Оценка логики решений · Без штрафа за язык",
      startBtn: "Начать задачу",
      minSuffix: "мин",
    },
    footer: {
      left: "ByMerit — отбор по реальному ходу мыслей, а не по связям. Только учебные сценарии (ноль бесплатной работы).",
      right: "Экономия времени для команд и честная обратная связь для каждого кандидата.",
    },
    builder: {
      badge: "Конструктор тестовых · Подбор под стиль вашей команды",
      title: "Создайте слепой 30-минутный тест для любой роли",
      subtitle:
        "Ответьте на 4 коротких вопроса. Мы превратим вашу реальную рабочую задачу в учебный 30-минутный кейс, который проверяет, КАК кандидат думает и почему выбирает именно это решение.",
      presetsLabel: "Готовые примеры в 1 клик (или введите свою роль ниже)",
      companyLabel: "1. Название компании / команды",
      companyPlaceholder: "Например, Nomad Coffee Studio",
      roleLabel: "Кого вы ищете (роль)",
      rolePlaceholder: "Например, Ивент-координатор, Видеомонтажёр подкастов...",
      formatLabel: "2. Какой формат ответа лучше подходит?",
      formats: {
        written: { title: "Письменный план", desc: "Ивенты, операции, админ, поддержка" },
        visual: { title: "Визуал / фото + пояснение", desc: "Фотограф, дизайнер, SMM" },
        linkBreakdown: { title: "Разбор / рабочий процесс", desc: "Монтажёр видео, Reels, контент" },
      },
      purpleLabel: "3. Как должен думать «ваш» человек? (Что заставит сказать ДА)",
      purplePlaceholder: "Например, спокойствие в хаосе, здравый смысл, чёткое объяснение решений...",
      dealbreakersLabel: "Красные флаги (Что заставит сказать НЕТ)",
      dealbreakersPlaceholder: "Например, пустые шаблоны из ChatGPT, ожидание подсказок по мелочам...",
      headacheLabel: "4. Опишите типичную рабочую проблему на этой позиции",
      headachePlaceholder:
        "Например, за 90 минут до митапа на 150 человек задержался спикер, не привезли вегетарианские обеды и сломался HDMI...",
      antiExploitNote:
        "Защита от бесплатной работы: ИИ автоматически переводит задачу в вымышленный учебный кейс на 30 минут.",
      submitIdle: "Создать ссылку для кандидатов и личный кабинет",
      submitLoading: "Создаём учебный кейс...",
      readyBadge: "Ссылка на тест готова",
      buildAnother: "Создать ещё одну роль",
      candidateLinkTitle: "1. Ссылка для кандидатов (публичная)",
      candidateLinkDesc: "Вставьте её в вакансию в Telegram, Instagram, LinkedIn или hh.kg.",
      copyCandidate: "Скопировать ссылку",
      copied: "Скопировано!",
      previewCandidate: "Открыть как кандидат",
      inboxTitle: "2. Закрытый кабинет отбора (сохраните ссылку!)",
      inboxDesc:
        "Сохраните эту секретную ссылку. Кандидаты ранжируются вслепую, а контакты открываются только для выбранных вами людей.",
      copyInbox: "Скопировать секретную ссылку",
      openInbox: "Открыть кабинет отбора",
      previewHeading: "Предпросмотр учебного кейса",
    },
    workspace: {
      backAll: "Все задачи",
      scenario: "Ситуация",
      constraints: "Ограничения",
      deliverable: "Что нужно написать",
      rubricTitle: "Критерии оценки (главное — ход мыслей)",
      yourWork: "Ваше рабочее поле",
      workHint: "Пишите своими словами. Имя, телефон, почта и вуз скрываются автоматически.",
      piiToggle: "Скрытие личных данных",
      piiClean: "Личных данных нет",
      piiScrubbedSuffix: "личных данных скрыто автоматически",
      piiPreviewTitle: "Что реально увидят рекрутер и ИИ (без личных данных)",
      charsLabel: "симв.",
      pastesLabel: "Вставок",
      tabsLabel: "Переключений вкладок",
      nextHint: "Далее: 3 быстрых вопроса по 30 секунд — ПОЧЕМУ вы приняли именно эти решения.",
      submitDefense: "Отправить и пройти 90-сек. защиту",
      readingWork: "Анализируем ваш ответ...",
      scoringProof: "Оцениваем и создаём сертификат...",
      bottomNote:
        "После каждой задачи вы получаете честную обратную связь от ментора и защищённую ссылку-доказательство.",
      tryAgain: "Попробовать снова",
      reportHeading: "Ваш отчёт слепой защиты и разбор от ментора",
      lockedContactLabel: "Закрытый контакт для приглашения на интервью (Telegram, WhatsApp или Email)",
      lockedContactPlaceholder: "Например, @ваш_telegram или +996 555 000 111",
      lockedContactHint:
        "Полностью скрыт во время оценки. Откроется компании ТОЛЬКО если вас позовут на собеседование.",
      visualUploadLabel: "Прикрепить визуальный пример (PNG / JPG / WebP, до 2 МБ)",
      submittedBanner:
        "Отправлено анонимно! Ваш контакт останется скрытым, пока команда не пригласит вас на интервью. Ниже — ваш разбор и ссылка-доказательство.",
    },
    defense: {
      title: "Живая 90-секундная защита решений",
      questionOf: "Вопрос",
      inspectingLabel: "Вопрос по вашему конкретному решению",
      fairnessNote:
        "Объясните простыми словами, ПОЧЕМУ вы так решили — акцент и стиль речи не влияют на оценку.",
      voiceBtn: "Голос (микрофон)",
      typingBtn: "Текст на время",
      speakBtn: "Нажать и говорить",
      stopMicBtn: "Остановить",
      listeningLabel: "Слушаем вас... объясните свой выбор:",
      speakPromptLabel: "Нажмите «Нажать и говорить» выше (или введите ответ ниже):",
      typingPromptLabel: "Напишите короткое объяснение, пока идёт таймер 30 секунд:",
      placeholder: "Объясните в 2–3 простых предложениях, ПОЧЕМУ вы выбрали именно этот вариант...",
      cancel: "Отменить защиту",
      nextQ: "Следующий вопрос",
      finishScore: "Завершить и получить разбор",
      pasteBlocked: "Вставка текста отключена во время живой 90-секундной защиты.",
    },
  },
};
