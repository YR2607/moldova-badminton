import type { NewsCategory } from '../data/site'
import type { Locale } from './locale'

export type MembershipStep = {
  n: string
  title: string
  text: string
}

export type Messages = {
  meta: {
    title: string
    description: string
  }
  brand: {
    line1: string
    line2: string
    full: string
    abbr: string
  }
  a11y: {
    skip: string
    mainNav: string
    mobileNav: string
    partners: string
    openMenu: string
    closeMenu: string
    langSwitch: string
    breadcrumbs: string
  }
  nav: {
    home: string
    about: string
    competitions: string
    news: string
    clubs: string
    team: string
    contact: string
    documents: string
    calendar: string
    rules: string
    results: string
  }
  cookies: {
    label: string
    text: string
    accept: string
    decline: string
    settings: string
  }
  footer: {
    federation: string
    sections: string
    partners: string
    international: string
    social: string
    blurb: string
    partnersNote: string
    dataNote: string
    privacy: string
  }
  notFound: {
    title: string
    lede: string
    home: string
  }
  common: {
    loadError: string
    waitingNote: string
    draftChip: string
    photoLater: string
    membership: string
    foundedNote: string
    readMore: string
    details: string
  }
  status: {
    upcoming: string
    ongoing: string
    completed: string
  }
  newsCategories: Record<NewsCategory, string>
  home: {
    headline: string
    headlineEm: string
    lede: string
    heroBadge: string
    ctaContact: string
    ctaCalendar: string
    ctaTeam: string
    upcomingTitle: string
    upcomingDesc: string
    upcomingLink: string
    calendarEmptyTitle: string
    calendarEmptyBody: string
    newsTitle: string
    newsDesc: string
    newsLink: string
    memberTitle: string
    memberDesc: string
    stepLabel: string
    clubsLink: string
    teamTitle: string
    teamDesc: string
    teamLink: string
    teamGroupsLabel: string
    resultsTitle: string
    resultsDesc: string
    resultsLink: string
    clubsTitle: string
    clubsDesc: string
    devTitle: string
    devDesc: string
    intlTitle: string
    bwfRole: string
    becRole: string
    intlDesc: string
    partnersTitle: string
  }
  about: {
    kicker: string
    title: string
    lede: string
    notice: string
    p1: string
    activitiesTitle: string
    activities: string[]
    leadershipTitle: string
    leadershipBody: string
    docsTitle: string
    docsBodyBefore: string
    docsLink: string
    intlTitle: string
    intlBody: string
    bwfDesc: string
    becDesc: string
    contactTitle: string
  }
  documents: {
    kicker: string
    title: string
    lede: string
    open: string
  }
  competitions: {
    kicker: string
    calendarTitle: string
    calendarLede: string
    rulesTitle: string
    rulesLede: string
    resultsTitle: string
    resultsLede: string
    subnavLabel: string
    calendarNotice: string
    emptyTitle: string
    emptyBody: string
    tableCaption: string
    colName: string
    colDates: string
    colPlace: string
    colRules: string
    colResults: string
    intlTitle: string
    intlLede: string
    intlOfficial: string
    intlMore: string
    nationalTitle: string
    intlBwfSuffix: string
    register: string
    contacts: string
    back: string
    rulesNotice: string
    rulesEmptyTitle: string
    rulesEmptyBody: string
    generalRules: string
    tournamentRules: string
    resultsNotice: string
    resultsEmptyTitle: string
    resultsEmptyBody: string
    details: string
    venue: string
    pastTitle: string
    pastLink: string
  }
  news: {
    kicker: string
    listTitle: string
    listLede: string
    back: string
    emptyTitle: string
    emptyBody: string
    openFacebook: string
    sourceLink: string
    filterAll: string
    related: string
    publishedAt: string
    loadMore: string
    searchPlaceholder: string
    externalUnavailable: string
    openOriginal: string
  }
  newsSources: {
    federation: string
    altius: string
    bwf: string
  }
  newsFeedGroups: {
    federation: string
    altius: string
    world: string
    event: string
  }
  clubs: {
    kicker: string
    title: string
    lede: string
    emptyTitle: string
    emptyBody: string
    cityLabel: string
    hallLabel: string
    contactLabel: string
    allCities: string
  }
  team: {
    kicker: string
    title: string
    lede: string
    intro: string
    emptyTitle: string
    emptyBody: string
    rank: string
    coach: string
    club: string
    membersLabel: string
    categories: {
      u13: string
      u15: string
      u17: string
      senior: string
    }
    roster: {
      title: string
      legend: string
      ranks: { ms: string; cms: string; cat1: string; cat2: string }
      birthYear: string
      event: string
      events: { individual: string; dublu: string; mixt: string }
      groups: {
        'senior-men': string
        'senior-women': string
        'youth-boys': string
        'youth-girls': string
        'junior-boys': string
        'junior-girls': string
      }
      officialDoc: string
      openPdf: string
    }
  }
  contact: {
    kicker: string
    title: string
    lede: string
    name: string
    phone: string
    email: string
    social: string
    linksTitle: string
  }
  membershipSteps: MembershipStep[]
}

const ro: Messages = {
  meta: {
    title: 'Moldavian Badminton Federation',
    description:
      'Moldavian Badminton Federation — site oficial. Competiții, cluburi, dezvoltarea sportului.',
  },
  brand: {
    line1: 'Moldavian Badminton',
    line2: 'Federation',
    full: 'Moldavian Badminton Federation',
    abbr: 'MBF',
  },
  a11y: {
    skip: 'Sari la conținut',
    mainNav: 'Navigare principală',
    mobileNav: 'Meniu mobil',
    partners: 'Locuri pentru logo-uri parteneri',
    openMenu: 'Deschide meniul',
    closeMenu: 'Închide meniul',
    langSwitch: 'Limbă interfață',
    breadcrumbs: 'Navigare',
  },
  nav: {
    home: 'Acasă',
    about: 'Despre federație',
    competitions: 'Competiții',
    news: 'Știri',
    clubs: 'Cluburi',
    team: 'Lot național',
    contact: 'Contact',
    documents: 'Documente oficiale',
    calendar: 'Calendar',
    rules: 'Regulamente',
    results: 'Rezultate',
  },
  cookies: {
    label: 'Cookie-uri',
    text:
      'Folosim Google Analytics, cu cookie-uri, pentru a înțelege cum este folosit site-ul și a-l îmbunătăți. Datele sunt anonime. Poți accepta sau refuza; alegerea poate fi schimbată oricând.',
    accept: 'Accept',
    decline: 'Refuz',
    settings: 'Setări cookie',
  },
  footer: {
    federation: 'Federație',
    sections: 'Secțiuni',
    partners: 'Parteneri',
    international: 'Organizații internaționale',
    social: 'Rețele sociale',
    blurb:
      'Federația Sportivă Națională de Badminton din Republica Moldova — fondată în 1992, membră Badminton Europe din 1995 și parte a Badminton World Federation.',
    partnersNote: 'Logo-urile vor apărea după acord.',
    dataNote: 'Informațiile oficiale sunt publicate după confirmarea federației.',
    privacy: 'Politica de confidențialitate',
  },
  notFound: {
    title: 'Pagina nu a fost găsită',
    lede: 'Adresa este greșită sau pagina a fost mutată.',
    home: 'Pagina principală',
  },
  common: {
    loadError: 'Nu am putut încărca datele site-ului. Reîncărcați pagina.',
    waitingNote:
      'Datele oficiale (calendar, cluburi, conducere) vor apărea după publicarea de către federație.',
    draftChip: 'Structură',
    photoLater: 'Imagine',
    membership: 'Membră Badminton World Federation (BWF) și Badminton Europe (BEC).',
    foundedNote:
      'Conform anuarelor publice BEC, federația a fost fondată în 1992 și este membră BEC din 1995 — cifrele necesită confirmarea federației.',
    readMore: 'Citește',
    details: 'Detalii',
  },
  status: {
    upcoming: 'Urmează',
    ongoing: 'În desfășurare',
    completed: 'Finalizat',
  },
  newsCategories: {
    federation: 'Știri din federație',
    national: 'Competiții naționale',
    international: 'Internațional',
    team: 'Lot național',
    junior: 'Juniori',
    development: 'Dezvoltare',
    education: 'Educație',
  },
  newsSources: {
    federation: 'Federație',
    altius: 'Altius',
    bwf: 'BWF',
  },
  newsFeedGroups: {
    federation: 'Federația',
    altius: 'Altius',
    world: 'Badminton mondial',
    event: 'Evenimente',
  },
  home: {
    headline: 'Competiții, cluburi',
    headlineEm: ' și lot național',
    lede: 'Informații oficiale pentru sportivi, cluburi și părinți din Republica Moldova.',
    heroBadge: 'Federație oficială · membră BWF & BEC',
    ctaContact: 'Contactează federația',
    ctaCalendar: 'Calendar competiții',
    ctaTeam: 'Lotul național',
    upcomingTitle: 'Competiții apropiate',
    upcomingDesc: 'Calendarul se va completa după aprobarea datelor oficiale de către federație.',
    upcomingLink: 'Tot calendarul',
    calendarEmptyTitle: 'Calendarul este încă gol',
    calendarEmptyBody:
      'Turneele, regulamentele și rezultatele vor apărea aici. Secțiunea este pregătită pentru publicare.',
    newsTitle: 'Ultimele știri',
    newsDesc: 'Știrile federației, clubul Altius și badmintonul mondial.',
    newsLink: 'Toate știrile',
    memberTitle: 'Cum devii membru',
    memberDesc: 'Trei pași până la înregistrarea oficială.',
    stepLabel: 'Pas',
    clubsLink: 'Vezi cluburile',
    teamTitle: 'Lotul național',
    teamDesc: 'Sportivii și staff-ul care reprezintă Moldova în competițiile internaționale.',
    teamLink: 'Tot lotul național',
    teamGroupsLabel: 'grupe',
    resultsTitle: 'Rezultate',
    resultsDesc: 'Rezultatele turneelor naționale.',
    resultsLink: 'Arhiva rezultatelor',
    clubsTitle: 'Cluburi în Moldova',
    clubsDesc: 'Cluburi afiliate cu oraș, sală și contact pentru înscriere.',
    devTitle: 'Dezvoltarea badmintonului',
    devDesc: 'Activitățile federației pentru sportivi, antrenori și arbitri.',
    intlTitle: 'Federații internaționale',
    intlDesc: 'MBF reprezintă Moldova în structurile mondiale și continentale ale badmintonului.',
    bwfRole: 'Federația mondială — MBF este membru afiliat',
    becRole: 'Confederația europeană — MBF este membru din 1995',
    partnersTitle: 'Parteneri',
  },
  about: {
    kicker: 'Despre federație',
    title: 'Cine suntem',
    lede: 'Moldavian Badminton Federation — organizația națională care dezvoltă badmintonul în țară.',
    notice: 'Formulările acestei pagini sunt un draft de lucru.',
    p1: 'Reunim cluburi și sportivi, organizăm competiții naționale și reprezentăm Moldova în structurile internaționale.',
    activitiesTitle: 'Cu ce ne ocupăm',
    activities: [
      'Calendarul turneelor naționale și al categoriilor de vârstă',
      'Sprijin pentru cluburi și dezvoltarea badmintonului de masă',
      'Legătura cu BWF / Badminton Europe și partenerii',
      'Informații pentru sportivi, antrenori și arbitri',
    ],
    leadershipTitle: 'Conducerea',
    leadershipBody:
      'Federația își desfășoară activitatea în conformitate cu principiile organizaționale și documentele normative în vigoare. Informațiile despre conducere, reprezentanții oficiali și structura Federației sunt publicate după confirmarea corespunzătoare.',
    docsTitle: 'Documente oficiale',
    docsBodyBefore:
      'Această secțiune include documentele oficiale ale Federației, actele normative, regulamentele și alte materiale care reglementează activitatea organizației.',
    docsLink: 'Mergi la documente',
    intlTitle: 'Apartenență internațională',
    intlBody:
      'Federația Sportivă Națională de Badminton din Republica Moldova face parte din comunitatea internațională a badmintonului. Cooperarea internațională se desfășoară în cadrul următoarelor organizații:',
    bwfDesc:
      'Federația Mondială de Badminton este organizația internațională care reunește federațiile naționale și coordonează dezvoltarea badmintonului la nivel mondial.',
    becDesc:
      'Confederația Europeană de Badminton este organizația continentală care reunește federațiile naționale din Europa. Republica Moldova este membră din anul 1995.',
    contactTitle: 'Contact',
  },
  documents: {
    kicker: 'Federație',
    title: 'Documente oficiale',
    lede: 'Acte din registrul legis.md și alte documente publice ale federației.',
    open: 'Deschide',
  },
  competitions: {
    kicker: 'Competiții',
    calendarTitle: 'Calendar',
    calendarLede:
      'Turnee naționale cu ciclu complet: regulament, pagină și rezultate — pe măsură ce sunt publicate.',
    rulesTitle: 'Regulamente',
    rulesLede: 'Regulamente și dispoziții de turneu pentru descărcare.',
    resultsTitle: 'Rezultate',
    resultsLede: 'Rezultatele competițiilor naționale și linkuri către protocoale.',
    subnavLabel: 'Secțiunea competiții',
    calendarNotice:
      'Datele și denumirile turneelor nu sunt inventate. Tabelul este pregătit pentru calendarul oficial.',
    emptyTitle: 'Calendarul sezonului se pregătește',
    emptyBody:
      'Informațiile despre viitoarele turnee naționale — date, săli, regulamente — vor fi publicate aici imediat după aprobarea calendarului de către federație.',
    tableCaption: 'Calendarul competițiilor',
    colName: 'Competiție',
    colDates: 'Date',
    colPlace: 'Loc',
    colRules: 'Regulament',
    colResults: 'Rezultate',
    register: 'Înregistrare',
    contacts: 'Contact',
    back: '← Calendar',
    rulesNotice: 'Fișierele vor apărea odată cu calendarul oficial al sezonului.',
    rulesEmptyTitle: 'Regulamentele nu sunt încă publicate',
    rulesEmptyBody:
      'Aici vor fi PDF-urile regulamentelor pe turneu și regulile generale de organizare.',
    generalRules: 'Regulamente generale',
    tournamentRules: 'Regulamente de turneu',
    resultsNotice: 'Rezultatele se publică doar după confirmarea oficială.',
    resultsEmptyTitle: 'Nu există încă rezultate',
    resultsEmptyBody:
      'După încheierea turneelor aici vor apărea linkuri către protocoale și tabele rezumative.',
    details: 'Detalii turneu',
    venue: 'Locație',
    pastTitle: 'Competiții trecute',
    pastLink: 'Arhiva',
    intlTitle: 'Calendar internațional',
    intlLede: 'Turnee europene (BEC) și mondiale (BWF) — pentru orientarea sportivilor și cluburilor.',
    intlOfficial: 'Calendarele oficiale: Badminton Europe · BWF',
    intlMore: 'Arată întregul calendar',
    nationalTitle: 'Competiții naționale',
    intlBwfSuffix: 'mondial',
  },
  news: {
    kicker: 'Știri',
    listTitle: 'Flux',
    listLede: 'Știrile federației, clubul Altius și badmintonul mondial — într-un singur flux.',
    back: '← Toate știrile',
    emptyTitle: 'Arhiva este încă goală',
    emptyBody:
      'Deschideți pagina Facebook și trimiteți textul sau capturile postărilor. Le publicăm aici cu link către original.',
    openFacebook: 'Deschide pagina Facebook',
    sourceLink: 'Sursa',
    filterAll: 'Toate',
    related: 'Alte știri',
    publishedAt: 'Publicat',
    loadMore: 'Mai multe știri',
    searchPlaceholder: 'Căutare știri…',
    externalUnavailable: 'Fluxul de știri externe este temporar indisponibil.',
    openOriginal: 'Articolul original',
  },
  clubs: {
    kicker: 'Cluburi',
    title: 'Unde joci',
    lede: 'Cluburi afiliate cu oraș, sală și contact — după primirea listei de la federație.',
    emptyTitle: 'Lista cluburilor este încă goală',
    emptyBody:
      'Structura e gata: denumire, oraș, sală și contact. Datele vor apărea după publicarea oficială.',
    cityLabel: 'Oraș',
    hallLabel: 'Sală',
    contactLabel: 'Contact',
    allCities: 'Toate orașele',
  },
  team: {
    kicker: 'Lot național',
    title: 'Lotul național',
    lede: 'Componența, staff-ul tehnic și criteriile de selecție — în publicarea oficială a federației.',
    intro:
      'Componența lotului național se publică doar după aprobarea oficială a federației.',
    emptyTitle: 'Componența nu este publicată',
    emptyBody:
      'Nu indicăm încă numele sportivilor și antrenorilor. Secțiunea este rezervată grupelor de vârstă și criteriilor de selecție.',
    rank: 'Clasificare',
    coach: 'Antrenor',
    club: 'Club',
    membersLabel: 'sportivi',
    categories: {
      u13: 'U13',
      u15: 'U15',
      u17: 'U17',
      senior: 'Senior',
    },
    roster: {
      title: 'Componența lotului național',
      legend: 'Legenda clasificărilor',
      ranks: {
        ms: 'MS — Maestru al Sportului',
        cms: 'CMS — Candidat în Maestru de Sport',
        cat1: 'I — Categoria întâi',
        cat2: 'II — Categoria a doua',
      },
      birthYear: 'Anul nașterii',
      event: 'Proba',
      events: { individual: 'individual', dublu: 'dublu', mixt: 'mixt' },
      groups: {
        'senior-men': 'Seniori — bărbați',
        'senior-women': 'Seniori — femei',
        'youth-boys': 'Tineret — băieți',
        'youth-girls': 'Tineret — fete',
        'junior-boys': 'Juniori — băieți',
        'junior-girls': 'Juniori — fete',
      },
      officialDoc: 'Documentul oficial',
      openPdf: 'Deschide PDF',
    },
  },
  contact: {
    kicker: 'Contact',
    title: 'Contactează federația',
    lede: 'Persoana de contact a federației.',
    name: 'Nume',
    phone: 'Telefon',
    email: 'E-mail',
    social: 'Rețele',
    linksTitle: 'Linkuri utile',
  },
  membershipSteps: [
    {
      n: '01',
      title: 'Contactează federația sau un club',
      text: 'Află ordinea actuală a afilierii și categoriile de vârstă de la federație sau de la un club afiliat.',
    },
    {
      n: '02',
      title: 'Completează documentele',
      text: 'După publicarea formularelor tip pe site, înscrierile și cotizațiile vor urma regulamentul oficial.',
    },
    {
      n: '03',
      title: 'Obține înregistrarea',
      text: 'Statutul de membru și accesul la competiții sunt confirmate de federație.',
    },
  ],
}

const ru: Messages = {
  meta: {
    title: 'Moldavian Badminton Federation',
    description:
      'Moldavian Badminton Federation — официальный сайт. Соревнования, клубы, развитие спорта.',
  },
  brand: {
    line1: 'Moldavian Badminton',
    line2: 'Federation',
    full: 'Moldavian Badminton Federation',
    abbr: 'MBF',
  },
  a11y: {
    skip: 'Перейти к содержимому',
    mainNav: 'Основная навигация',
    mobileNav: 'Мобильное меню',
    partners: 'Слоты логотипов партнёров',
    openMenu: 'Открыть меню',
    closeMenu: 'Закрыть меню',
    langSwitch: 'Язык интерфейса',
    breadcrumbs: 'Навигация',
  },
  nav: {
    home: 'Главная',
    about: 'О федерации',
    competitions: 'Соревнования',
    news: 'Новости',
    clubs: 'Клубы',
    team: 'Сборная',
    contact: 'Контакты',
    documents: 'Официальные документы',
    calendar: 'Календарь',
    rules: 'Регламенты',
    results: 'Результаты',
  },
  cookies: {
    label: 'Cookie',
    text:
      'Мы используем Google Analytics с cookie, чтобы понимать, как используется сайт, и улучшать его. Данные обезличены. Вы можете принять или отказаться, выбор можно изменить в любой момент.',
    accept: 'Принять',
    decline: 'Отказаться',
    settings: 'Настройки cookie',
  },
  footer: {
    federation: 'Федерация',
    sections: 'Разделы',
    partners: 'Партнёры',
    international: 'Международные организации',
    social: 'Соцсети',
    blurb:
      'Федерация бадминтона Республики Молдова — основана в 1992 году, член Badminton Europe с 1995 года и часть системы BWF.',
    partnersNote: 'Логотипы появятся после согласования.',
    dataNote: 'Официальная информация публикуется после подтверждения федерацией.',
    privacy: 'Политика конфиденциальности',
  },
  notFound: {
    title: 'Страница не найдена',
    lede: 'Адрес указан неверно, или страница перемещена.',
    home: 'На главную',
  },
  common: {
    loadError: 'Не удалось загрузить данные сайта. Обновите страницу.',
    waitingNote:
      'Официальные данные (календарь, клубы, руководство) появятся после публикации федерацией.',
    draftChip: 'Структура',
    photoLater: 'Изображение',
    membership: 'Член Badminton World Federation (BWF) и Badminton Europe (BEC).',
    foundedNote:
      'По публичным справочникам BEC федерация основана в 1992 году и входит в BEC с 1995 года — цифры требуют подтверждения федерацией.',
    readMore: 'Читать',
    details: 'Подробнее',
  },
  status: {
    upcoming: 'Предстоит',
    ongoing: 'Идёт сейчас',
    completed: 'Завершено',
  },
  newsCategories: {
    federation: 'Новости федерации',
    national: 'Национальные соревнования',
    international: 'Международные',
    team: 'Сборная',
    junior: 'Юниоры',
    development: 'Развитие',
    education: 'Образование',
  },
  newsSources: {
    federation: 'Федерация',
    altius: 'Altius',
    bwf: 'BWF',
  },
  newsFeedGroups: {
    federation: 'Федерация',
    altius: 'Altius',
    world: 'Мировой бадминтон',
    event: 'События',
  },
  home: {
    headline: 'Соревнования, клубы',
    headlineEm: ' и сборная',
    lede: 'Официальная информация для спортсменов, клубов и родителей в Республике Молдова.',
    heroBadge: 'Официальная федерация · член BWF & BEC',
    ctaContact: 'Связаться с федерацией',
    ctaCalendar: 'Календарь соревнований',
    ctaTeam: 'Национальная сборная',
    upcomingTitle: 'Ближайшие соревнования',
    upcomingDesc: 'Календарь заполнится после утверждения официальных дат федерацией.',
    upcomingLink: 'Весь календарь',
    calendarEmptyTitle: 'Календарь пока пуст',
    calendarEmptyBody:
      'Турниры, регламенты и результаты появятся здесь. Раздел уже готов к публикации.',
    newsTitle: 'Последние новости',
    newsDesc: 'Новости федерации, клуба Altius и мирового бадминтона — в одной ленте.',
    newsLink: 'Все новости',
    memberTitle: 'Как стать членом',
    memberDesc: 'Три шага до официальной регистрации.',
    stepLabel: 'Шаг',
    clubsLink: 'Смотреть клубы',
    teamTitle: 'Национальная сборная',
    teamDesc: 'Спортсмены и тренерский штаб, представляющие Молдову на международной арене.',
    teamLink: 'Вся сборная',
    teamGroupsLabel: 'групп',
    resultsTitle: 'Результаты',
    resultsDesc: 'Результаты национальных турниров.',
    resultsLink: 'Архив результатов',
    clubsTitle: 'Клубы Молдовы',
    clubsDesc: 'Аффилиированные клубы с городом, залом и контактом для записи.',
    devTitle: 'Развитие бадминтона',
    devDesc: 'Деятельность федерации для спортсменов, тренеров и судей.',
    intlTitle: 'Международные федерации',
    intlDesc: 'MBF представляет Молдову в мировых и континентальных структурах бадминтона.',
    bwfRole: 'Всемирная федерация — MBF аффилированный член',
    becRole: 'Европейская конфедерация — член с 1995 года',
    partnersTitle: 'Партнёры',
  },
  about: {
    kicker: 'О федерации',
    title: 'Кто мы',
    lede: 'Moldavian Badminton Federation — национальная организация, развивающая бадминтон в Республике Молдова.',
    notice: 'Формулировки этой страницы — рабочий макет.',
    p1: 'Мы объединяем клубы и спортсменов, проводим национальные соревнования и представляем Молдову в международных структурах.',
    activitiesTitle: 'Чем занимаемся',
    activities: [
      'Календарь национальных турниров и возрастных категорий',
      'Поддержка клубов и развитие массового бадминтона',
      'Связь с BWF / Badminton Europe и партнёрами',
      'Информация для спортсменов, тренеров и судей',
    ],
    leadershipTitle: 'Руководство',
    leadershipBody:
      'Федерация осуществляет свою деятельность в соответствии с установленными организационными принципами и действующими нормативными документами. Информация о руководстве, официальных представителях и структуре Федерации публикуется после соответствующего подтверждения.',
    docsTitle: 'Официальные документы',
    docsBodyBefore:
      'В этом разделе размещаются официальные документы Федерации, нормативные акты, положения и другие материалы, регулирующие её деятельность.',
    docsLink: 'Перейти к документам',
    intlTitle: 'Международное членство',
    intlBody:
      'Федерация бадминтона Республики Молдова является частью международного бадминтонного сообщества. Наше международное сотрудничество осуществляется в рамках:',
    bwfDesc:
      'Всемирная федерация бадминтона — международная организация, объединяющая национальные федерации и отвечающая за развитие и управление мировым бадминтоном.',
    becDesc:
      'Европейская конфедерация бадминтона — континентальная организация, объединяющая национальные федерации Европы. Федерация Молдовы является её членом с 1995 года.',
    contactTitle: 'Контакты',
  },
  documents: {
    kicker: 'Федерация',
    title: 'Официальные документы',
    lede: 'Акты из реестра legis.md и другие публичные документы федерации.',
    open: 'Открыть',
  },
  competitions: {
    kicker: 'Соревнования',
    calendarTitle: 'Календарь',
    calendarLede:
      'Национальные турниры с полным циклом: регламент, страница и результаты — по мере публикации.',
    rulesTitle: 'Регламенты',
    rulesLede: 'Положения и регламенты турниров для скачивания.',
    resultsTitle: 'Результаты',
    resultsLede: 'Итоги национальных соревнований и ссылки на протоколы.',
    subnavLabel: 'Раздел соревнований',
    calendarNotice:
      'Даты и названия турниров не выдуманы. Таблица готова к заполнению официальным календарём.',
    emptyTitle: 'Календарь сезона готовится',
    emptyBody:
      'Информация о предстоящих национальных турнирах — даты, площадки, регламенты — появится здесь сразу после утверждения календаря федерацией.',
    tableCaption: 'Календарь соревнований',
    colName: 'Соревнование',
    colDates: 'Даты',
    colPlace: 'Место',
    colRules: 'Регламент',
    colResults: 'Результаты',
    register: 'Регистрация',
    contacts: 'Контакт',
    back: '← Календарь',
    rulesNotice: 'Файлы появятся вместе с официальным календарём сезона.',
    rulesEmptyTitle: 'Регламенты ещё не опубликованы',
    rulesEmptyBody:
      'Здесь будут PDF положений по каждому турниру и общие правила организации соревнований.',
    generalRules: 'Общие регламенты',
    tournamentRules: 'Регламенты турниров',
    resultsNotice: 'Результаты публикуются только после официального подтверждения.',
    resultsEmptyTitle: 'Результатов пока нет',
    resultsEmptyBody:
      'После завершения турниров здесь появятся ссылки на протоколы и сводные таблицы.',
    details: 'Подробнее о турнире',
    venue: 'Площадка',
    pastTitle: 'Прошедшие соревнования',
    pastLink: 'Архив',
    intlTitle: 'Международный календарь',
    intlLede: 'Турниры европейские (BEC) и мировые (BWF) — для ориентации спортсменов и клубов.',
    intlOfficial: 'Официальные календари: Badminton Europe · BWF',
    intlMore: 'Показать весь календарь',
    nationalTitle: 'Национальные соревнования',
    intlBwfSuffix: 'мир',
  },
  news: {
    kicker: 'Новости',
    listTitle: 'Лента',
    listLede: 'Публичные посты со страницы Facebook федерации, в оформлении сайта.',
    back: '← Все новости',
    emptyTitle: 'Архив пока пуст',
    emptyBody:
      'Откройте страницу Facebook и пришлите текст или скриншоты постов. Опубликуем их здесь со ссылкой на оригинал.',
    openFacebook: 'Открыть страницу Facebook',
    sourceLink: 'Источник',
    filterAll: 'Все',
    related: 'Другие новости',
    publishedAt: 'Опубликовано',
    loadMore: 'Показать ещё',
    searchPlaceholder: 'Поиск новостей…',
    externalUnavailable: 'Внешняя лента новостей временно недоступна.',
    openOriginal: 'Оригинал статьи',
  },
  clubs: {
    kicker: 'Клубы',
    title: 'Где играть',
    lede: 'Аффилиированные клубы с городом, залом и контактом — после получения списка от федерации.',
    emptyTitle: 'Список клубов пока пуст',
    emptyBody:
      'Структура готова: название, город, зал и контакт. Данные появятся после официальной публикации.',
    cityLabel: 'Город',
    hallLabel: 'Зал',
    contactLabel: 'Контакт',
    allCities: 'Все города',
  },
  team: {
    kicker: 'Сборная',
    title: 'Национальная сборная',
    lede: 'Состав, тренерский штаб и критерии отбора — в официальной публикации федерации.',
    intro: 'Состав национальной сборной публикуется только после официального утверждения федерацией.',
    emptyTitle: 'Состав не опубликован',
    emptyBody:
      'Имена спортсменов и тренеров на сайте пока не указываем. Раздел зарезервирован под возрастные группы и критерии отбора.',
    rank: 'Разряд',
    coach: 'Тренер',
    club: 'Клуб',
    membersLabel: 'спортсменов',
    categories: {
      u13: 'U13',
      u15: 'U15',
      u17: 'U17',
      senior: 'Senior',
    },
    roster: {
      title: 'Состав национальной сборной',
      legend: 'Расшифровка разрядов',
      ranks: {
        ms: 'MS — Мастер спорта',
        cms: 'CMS — Кандидат в мастера спорта',
        cat1: 'I — Первый разряд',
        cat2: 'II — Второй разряд',
      },
      birthYear: 'Год рождения',
      event: 'Разряд программы',
      events: { individual: 'одиночная', dublu: 'парная', mixt: 'микст' },
      groups: {
        'senior-men': 'Сениоры — мужчины',
        'senior-women': 'Сениоры — женщины',
        'youth-boys': 'Молодёжь — юноши',
        'youth-girls': 'Молодёжь — девушки',
        'junior-boys': 'Юниоры — мальчики',
        'junior-girls': 'Юниоры — девочки',
      },
      officialDoc: 'Официальный документ',
      openPdf: 'Открыть PDF',
    },
  },
  contact: {
    kicker: 'Контакты',
    title: 'Связаться с федерацией',
    lede: 'Контактное лицо федерации.',
    name: 'Имя',
    phone: 'Телефон',
    email: 'Почта',
    social: 'Соцсети',
    linksTitle: 'Полезные ссылки',
  },
  membershipSteps: [
    {
      n: '01',
      title: 'Связаться с федерацией или клубом',
      text: 'Уточните актуальный порядок членства и возрастные категории у федерации или аффилиированного клуба.',
    },
    {
      n: '02',
      title: 'Оформить документы',
      text: 'После публикации типовых форм на сайте заявки и взносы будут оформляться по официальному регламенту.',
    },
    {
      n: '03',
      title: 'Получить регистрацию',
      text: 'Регистрационный статус члена и допуск к соревнованиям подтверждает федерация.',
    },
  ],
}

const en: Messages = {
  meta: {
    title: 'Moldavian Badminton Federation',
    description:
      'Moldavian Badminton Federation — official website. Competitions, clubs, national team.',
  },
  brand: {
    line1: 'Moldavian Badminton',
    line2: 'Federation',
    full: 'Moldavian Badminton Federation',
    abbr: 'MBF',
  },
  a11y: {
    skip: 'Skip to content',
    mainNav: 'Main navigation',
    mobileNav: 'Mobile menu',
    partners: 'Partner logo slots',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    langSwitch: 'Interface language',
    breadcrumbs: 'Breadcrumb',
  },
  nav: {
    home: 'Home',
    about: 'Federation',
    competitions: 'Competitions',
    news: 'News',
    clubs: 'Clubs',
    team: 'National team',
    contact: 'Contact',
    documents: 'Official documents',
    calendar: 'Calendar',
    rules: 'Regulations',
    results: 'Results',
  },
  cookies: {
    label: 'Cookies',
    text:
      'We use Google Analytics, which sets cookies, to understand how the site is used and to improve it. The data is anonymous. You can accept or decline, and change your choice at any time.',
    accept: 'Accept',
    decline: 'Decline',
    settings: 'Cookie settings',
  },
  footer: {
    federation: 'Federation',
    sections: 'Sections',
    partners: 'Partners',
    international: 'International organisations',
    social: 'Social media',
    blurb:
      'The Moldavian Badminton Federation — founded in 1992, member of Badminton Europe since 1995 and part of the Badminton World Federation.',
    partnersNote: 'Logos will appear once agreed.',
    dataNote: 'Official information is published following federation confirmation.',
    privacy: 'Privacy policy',
  },
  notFound: {
    title: 'Page not found',
    lede: 'The address is wrong or the page has moved.',
    home: 'Home page',
  },
  common: {
    loadError: 'Could not load the site data. Please reload the page.',
    waitingNote:
      'Official data (calendar, clubs, leadership) will appear once published by the federation.',
    draftChip: 'Structure',
    photoLater: 'Image',
    membership: 'Member of Badminton World Federation (BWF) and Badminton Europe (BEC).',
    foundedNote:
      'According to public BEC yearbooks, the federation was founded in 1992 and joined BEC in 1995 — the figures require federation confirmation.',
    readMore: 'Read more',
    details: 'Details',
  },
  status: {
    upcoming: 'Upcoming',
    ongoing: 'Ongoing',
    completed: 'Completed',
  },
  newsCategories: {
    federation: 'Federation news',
    national: 'National competitions',
    international: 'International',
    team: 'National team',
    junior: 'Junior badminton',
    development: 'Development',
    education: 'Education',
  },
  newsSources: {
    federation: 'Federation',
    altius: 'Altius',
    bwf: 'BWF',
  },
  newsFeedGroups: {
    federation: 'Federation',
    altius: 'Altius',
    world: 'World badminton',
    event: 'Events',
  },
  home: {
    headline: 'Competitions, clubs',
    headlineEm: ' and the national team',
    lede: 'Official information for athletes, clubs and parents in the Republic of Moldova.',
    heroBadge: 'Official federation · BWF & BEC member',
    ctaContact: 'Contact the federation',
    ctaCalendar: 'Competition calendar',
    ctaTeam: 'National team',
    upcomingTitle: 'Upcoming competitions',
    upcomingDesc: 'The calendar will fill in once official dates are approved by the federation.',
    upcomingLink: 'Full calendar',
    calendarEmptyTitle: 'The calendar is empty for now',
    calendarEmptyBody:
      'Tournaments, regulations and results will appear here. The section is ready for publication.',
    newsTitle: 'Latest news',
    newsDesc: 'Federation news, Altius club and world badminton.',
    newsLink: 'All news',
    memberTitle: 'How to become a member',
    memberDesc: 'Three steps to official registration.',
    stepLabel: 'Step',
    clubsLink: 'See clubs',
    teamTitle: 'National team',
    teamDesc: 'The athletes and staff representing Moldova in international competition.',
    teamLink: 'Full national team',
    teamGroupsLabel: 'groups',
    resultsTitle: 'Results',
    resultsDesc: 'National tournament results.',
    resultsLink: 'Results archive',
    clubsTitle: 'Clubs in Moldova',
    clubsDesc: 'Affiliated clubs with city, hall and registration contact.',
    devTitle: 'Badminton development',
    devDesc: 'Federation activities for athletes, coaches and referees.',
    intlTitle: 'International federations',
    intlDesc: 'MBF represents Moldova in the world and continental badminton structures.',
    bwfRole: 'World governing body — MBF is an affiliated member',
    becRole: 'European confederation — member since 1995',
    partnersTitle: 'Partners',
  },
  about: {
    kicker: 'About the federation',
    title: 'Who we are',
    lede: 'Moldavian Badminton Federation — the national organisation developing badminton in the country.',
    notice: 'The wording on this page is a working draft.',
    p1: 'We unite clubs and athletes, run national competitions and represent Moldova in international structures.',
    activitiesTitle: 'What we do',
    activities: [
      'National tournament calendar and age categories',
      'Support for clubs and grassroots badminton',
      'Links with BWF / Badminton Europe and partners',
      'Information for athletes, coaches and referees',
    ],
    leadershipTitle: 'Leadership',
    leadershipBody:
      'The Federation operates in accordance with its organizational principles and applicable regulations. Information about the Federation’s leadership, official representatives and organizational structure is published following appropriate confirmation.',
    docsTitle: 'Official documents',
    docsBodyBefore:
      'This section provides access to the Federation’s official documents, regulations, policies and other materials governing its activities.',
    docsLink: 'Go to documents',
    intlTitle: 'International membership',
    intlBody:
      'The Moldavian Badminton Federation is part of the international badminton community. Its international cooperation takes place within the framework of:',
    bwfDesc:
      'The Badminton World Federation is the international governing body for badminton, bringing together national badminton associations and overseeing the development of the sport worldwide.',
    becDesc:
      'Badminton Europe is the continental governing body representing national badminton federations across Europe. The Moldavian Badminton Federation has been a member since 1995.',
    contactTitle: 'Contact',
  },
  documents: {
    kicker: 'Federation',
    title: 'Official documents',
    lede: 'Acts from the legis.md registry and other public federation documents.',
    open: 'Open',
  },
  competitions: {
    kicker: 'Competitions',
    calendarTitle: 'Calendar',
    calendarLede:
      'National tournaments with a full cycle: regulations, event page and results — as they are published.',
    rulesTitle: 'Regulations',
    rulesLede: 'Tournament regulations and provisions for download.',
    resultsTitle: 'Results',
    resultsLede: 'National competition results and links to official protocols.',
    subnavLabel: 'Competitions section',
    calendarNotice:
      'Tournament dates and names are not invented. The table is ready for the official calendar.',
    emptyTitle: 'The season calendar is in the works',
    emptyBody:
      'Information about upcoming national tournaments — dates, venues, regulations — will be published here as soon as the federation approves the calendar.',
    tableCaption: 'Competition calendar',
    colName: 'Competition',
    colDates: 'Dates',
    colPlace: 'Venue',
    colRules: 'Regulations',
    colResults: 'Results',
    register: 'Register',
    contacts: 'Contact',
    back: '← Calendar',
    rulesNotice: 'Files will appear together with the official season calendar.',
    rulesEmptyTitle: 'Regulations are not published yet',
    rulesEmptyBody:
      'Tournament regulation PDFs and general organisation rules will be posted here.',
    generalRules: 'General regulations',
    tournamentRules: 'Tournament regulations',
    resultsNotice: 'Results are published only after official confirmation.',
    resultsEmptyTitle: 'No results yet',
    resultsEmptyBody:
      'After tournaments finish, links to protocols and summary tables will appear here.',
    details: 'Tournament details',
    venue: 'Venue',
    pastTitle: 'Past competitions',
    pastLink: 'Archive',
    intlTitle: 'International calendar',
    intlLede: 'European (BEC) and world (BWF) tournaments — for athletes and clubs.',
    intlOfficial: 'Official calendars: Badminton Europe · BWF',
    intlMore: 'Show the full calendar',
    nationalTitle: 'National competitions',
    intlBwfSuffix: 'world',
  },
  news: {
    kicker: 'News',
    listTitle: 'Feed',
    listLede: 'Federation news, Altius club and world badminton — in one feed.',
    back: '← All news',
    emptyTitle: 'The archive is empty for now',
    emptyBody:
      'Open the Facebook page and send us post text or screenshots. We publish them here with a link to the original.',
    openFacebook: 'Open the Facebook page',
    sourceLink: 'Source',
    filterAll: 'All',
    related: 'More news',
    publishedAt: 'Published',
    loadMore: 'Load more',
    searchPlaceholder: 'Search news…',
    externalUnavailable: 'The external news feed is temporarily unavailable.',
    openOriginal: 'Original article',
  },
  clubs: {
    kicker: 'Clubs',
    title: 'Where to play',
    lede: 'Affiliated clubs with city, hall and contact — once the federation list arrives.',
    emptyTitle: 'The club list is empty for now',
    emptyBody:
      'The structure is ready: name, city, hall and contact. Data will appear after official publication.',
    cityLabel: 'City',
    hallLabel: 'Hall',
    contactLabel: 'Contact',
    allCities: 'All cities',
  },
  team: {
    kicker: 'National team',
    title: 'National team',
    lede: 'Roster, technical staff and selection criteria — in the official federation publication.',
    intro: 'The national team roster is published only after official federation approval.',
    emptyTitle: 'Roster not published',
    emptyBody:
      'We do not list athlete and coach names yet. The section is reserved for age groups and selection criteria.',
    rank: 'Rank',
    coach: 'Coach',
    club: 'Club',
    membersLabel: 'athletes',
    categories: {
      u13: 'U13',
      u15: 'U15',
      u17: 'U17',
      senior: 'Senior',
    },
    roster: {
      title: 'National team roster',
      legend: 'Rank legend',
      ranks: {
        ms: 'MS — Master of Sport',
        cms: 'CMS — Candidate for Master of Sport',
        cat1: 'I — First category',
        cat2: 'II — Second category',
      },
      birthYear: 'Birth year',
      event: 'Event',
      events: { individual: 'singles', dublu: 'doubles', mixt: 'mixed' },
      groups: {
        'senior-men': 'Seniors — Men',
        'senior-women': 'Seniors — Women',
        'youth-boys': 'Youth — Boys',
        'youth-girls': 'Youth — Girls',
        'junior-boys': 'Juniors — Boys',
        'junior-girls': 'Juniors — Girls',
      },
      officialDoc: 'Official document',
      openPdf: 'Open PDF',
    },
  },
  contact: {
    kicker: 'Contact',
    title: 'Contact the federation',
    lede: 'The federation’s contact person.',
    name: 'Name',
    phone: 'Phone',
    email: 'E-mail',
    social: 'Social',
    linksTitle: 'Useful links',
  },
  membershipSteps: [
    {
      n: '01',
      title: 'Contact the federation or a club',
      text: 'Check the current membership order and age categories with the federation or an affiliated club.',
    },
    {
      n: '02',
      title: 'Complete the paperwork',
      text: 'Once standard forms are published on the site, applications and fees will follow the official regulations.',
    },
    {
      n: '03',
      title: 'Get registered',
      text: 'Member registration status and competition eligibility are confirmed by the federation.',
    },
  ],
}

export const messages: Record<Locale, Messages> = { ro, ru, en }
