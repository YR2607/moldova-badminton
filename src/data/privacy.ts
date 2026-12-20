import type { Locale } from '../i18n/locale'

export type PrivacySection = { h: string; p?: string[]; li?: string[]; after?: string[] }

export type PrivacyDoc = {
  kicker: string
  title: string
  lede: string
  updatedLabel: string
  contactLabel: string
  contactPage: string
  settingsButton: string
  sections: PrivacySection[]
}

/** Last substantive change of the texts below (ISO date). */
export const PRIVACY_UPDATED = '2026-12-20'

export const privacy: Record<Locale, PrivacyDoc> = {
  ro: {
    kicker: 'Juridic',
    title: 'Politica de confidențialitate',
    lede: 'Cum procesăm datele vizitatorilor site-ului moldovabadminton.md și ce cookie-uri folosim.',
    updatedLabel: 'Actualizat',
    contactLabel: 'Contact',
    contactPage: 'pagina de contact',
    settingsButton: 'Setări cookie',
    sections: [
      {
        h: 'Cine suntem',
        p: [
          'Operatorul site-ului moldovabadminton.md este Federația Sportivă Națională de Badminton din Republica Moldova (Moldavian Badminton Federation, MBF). Datele noastre de contact sunt publicate pe pagina de contact.',
        ],
      },
      {
        h: 'Ce date prelucrăm',
        p: ['Site-ul nu are conturi pentru vizitatori și nu conține formulare în care ai introduce date personale. Prelucrăm doar:'],
        li: [
          'date tehnice din jurnalele serverului (adresa IP, ora, pagina solicitată, tipul de browser), necesare pentru funcționarea și securitatea site-ului;',
          'date statistice anonime despre utilizarea site-ului (pagini vizitate, tipul de dispozitiv, țara), doar dacă accepți cookie-urile de analiză;',
          'datele pe care ni le trimiți tu direct, de exemplu prin e-mail sau telefon, folosite doar pentru a-ți răspunde.',
        ],
      },
      {
        h: 'Cookie-uri și stocare locală',
        li: [
          'Strict necesare (fără consimțământ): alegerea limbii și alegerea ta privind cookie-urile (stocare locală în browser); sesiunea de autentificare, folosită doar de administratorii site-ului.',
          'Analiză (doar cu acordul tău): Google Analytics, încărcat prin Google Tag Manager, de Google LLC. Setează cookie-uri și măsoară vizitele pentru a înțelege ce informații sunt utile. Fără acordul tău nu se trimite nicio solicitare către Google.',
        ],
        after: ['Poți refuza sau retrage acordul oricând din „Setări cookie”, din subsolul fiecărei pagini. Poți șterge cookie-urile și din setările browserului.'],
      },
      {
        h: 'Temeiul și durata prelucrării',
        li: [
          'Jurnalele serverului: interesul legitim de a menține site-ul funcțional și securizat; sunt păstrate pe perioadă limitată.',
          'Analiza: consimțământul tău; datele se păstrează conform setărilor contului nostru Google Analytics.',
          'Corespondența: răspundem la solicitarea ta și păstrăm mesajul cât este necesar pentru acest scop.',
        ],
      },
      {
        h: 'Terți și transferuri',
        p: [
          'Date de analiză pot fi prelucrate de Google, inclusiv în afara Republicii Moldova și a Spațiului Economic European. Site-ul poate afișa conținut din surse externe (fluxuri de știri, imagini, videoclipuri) și conține linkuri către site-uri terțe (BWF, Badminton Europe, rețele sociale), care au propriile politici. Nu vindem date personale.',
        ],
      },
      {
        h: 'Drepturile tale',
        p: [
          'Conform legislației Republicii Moldova privind protecția datelor cu caracter personal și, acolo unde se aplică, Regulamentului (UE) 2016/679 (GDPR), ai dreptul de acces, rectificare, ștergere, restricționare, opoziție și de a-ți retrage consimțământul. Ne poți scrie folosind datele de contact de mai jos.',
          'Dacă consideri că drepturile tale sunt încălcate, poți depune o plângere la Centrul Național pentru Protecția Datelor cu Caracter Personal (datepersonale.md).',
        ],
      },
      {
        h: 'Modificări',
        p: ['Putem actualiza această politică. Data ultimei actualizări este indicată în partea de sus a paginii.'],
      },
    ],
  },
  ru: {
    kicker: 'Правовая информация',
    title: 'Политика конфиденциальности',
    lede: 'Как мы обрабатываем данные посетителей сайта moldovabadminton.md и какие cookie используем.',
    updatedLabel: 'Обновлено',
    contactLabel: 'Контакты',
    contactPage: 'странице контактов',
    settingsButton: 'Настройки cookie',
    sections: [
      {
        h: 'Кто мы',
        p: [
          'Оператор сайта moldovabadminton.md — Национальная спортивная федерация бадминтона Республики Молдова (Moldavian Badminton Federation, MBF). Наши контактные данные опубликованы на странице контактов.',
        ],
      },
      {
        h: 'Какие данные мы обрабатываем',
        p: ['На сайте нет учётных записей для посетителей и форм, в которые вы вводите персональные данные. Мы обрабатываем только:'],
        li: [
          'технические данные из журналов сервера (IP-адрес, время, запрошенная страница, тип браузера), необходимые для работы и безопасности сайта;',
          'обезличенную статистику использования сайта (посещённые страницы, тип устройства, страна) — только если вы приняли аналитические cookie;',
          'данные, которые вы отправляете нам сами, например по электронной почте или телефону, — только чтобы вам ответить.',
        ],
      },
      {
        h: 'Cookie и локальное хранилище',
        li: [
          'Необходимые (без согласия): выбранный язык и ваш выбор по cookie (локальное хранилище браузера); сессия входа, которую используют только администраторы сайта.',
          'Аналитические (только с вашего согласия): Google Analytics, подключаемый через Google Tag Manager, компания Google LLC. Устанавливает cookie и измеряет посещения, чтобы понимать, какая информация полезна. Без вашего согласия запросы к Google не отправляются.',
        ],
        after: ['Вы можете отказаться или отозвать согласие в любой момент в «Настройках cookie» внизу каждой страницы. Cookie также можно удалить в настройках браузера.'],
      },
      {
        h: 'Основание и срок обработки',
        li: [
          'Журналы сервера: законный интерес в обеспечении работы и безопасности сайта; хранятся ограниченное время.',
          'Аналитика: ваше согласие; данные хранятся в соответствии с настройками нашего аккаунта Google Analytics.',
          'Переписка: мы отвечаем на ваше обращение и храним сообщение столько, сколько нужно для этой цели.',
        ],
      },
      {
        h: 'Третьи лица и передача данных',
        p: [
          'Аналитические данные могут обрабатываться компанией Google, в том числе за пределами Республики Молдова и Европейской экономической зоны. Сайт может показывать контент из внешних источников (ленты новостей, изображения, видео) и содержит ссылки на сторонние сайты (BWF, Badminton Europe, соцсети) с их собственными политиками. Мы не продаём персональные данные.',
        ],
      },
      {
        h: 'Ваши права',
        p: [
          'В соответствии с законодательством Республики Молдова о защите персональных данных и, где применимо, Регламентом (ЕС) 2016/679 (GDPR), вы вправе получить доступ к данным, исправить, удалить, ограничить обработку, возразить против неё и отозвать согласие. Напишите нам по контактам ниже.',
          'Если вы считаете, что ваши права нарушены, вы можете подать жалобу в Национальный центр по защите персональных данных (datepersonale.md).',
        ],
      },
      {
        h: 'Изменения',
        p: ['Мы можем обновлять эту политику. Дата последнего обновления указана в верхней части страницы.'],
      },
    ],
  },
  en: {
    kicker: 'Legal',
    title: 'Privacy policy',
    lede: 'How we process the data of visitors to moldovabadminton.md and which cookies we use.',
    updatedLabel: 'Updated',
    contactLabel: 'Contact',
    contactPage: 'contact page',
    settingsButton: 'Cookie settings',
    sections: [
      {
        h: 'Who we are',
        p: [
          'The operator of moldovabadminton.md is the National Sports Badminton Federation of the Republic of Moldova (Moldavian Badminton Federation, MBF). Our contact details are published on the contact page.',
        ],
      },
      {
        h: 'What data we process',
        p: ['The site has no visitor accounts and no forms where you enter personal data. We only process:'],
        li: [
          'technical data from server logs (IP address, time, requested page, browser type), needed to run and secure the site;',
          'anonymous statistics about how the site is used (pages visited, device type, country), only if you accept analytics cookies;',
          'data you send us directly, for example by email or phone, used only to reply to you.',
        ],
      },
      {
        h: 'Cookies and local storage',
        li: [
          'Strictly necessary (no consent needed): your language choice and your cookie choice (browser local storage); the sign-in session, used only by the site administrators.',
          'Analytics (only with your consent): Google Analytics, loaded through Google Tag Manager, provided by Google LLC. It sets cookies and measures visits so we can understand which information is useful. Without your consent no request is sent to Google.',
        ],
        after: ['You can decline or withdraw consent at any time via “Cookie settings” in the footer of every page. You can also delete cookies in your browser settings.'],
      },
      {
        h: 'Legal basis and retention',
        li: [
          'Server logs: legitimate interest in keeping the site working and secure; kept for a limited time.',
          'Analytics: your consent; data is kept according to the settings of our Google Analytics account.',
          'Correspondence: we answer your request and keep the message as long as needed for that purpose.',
        ],
      },
      {
        h: 'Third parties and transfers',
        p: [
          'Analytics data may be processed by Google, including outside the Republic of Moldova and the European Economic Area. The site may show content from external sources (news feeds, images, videos) and links to third-party sites (BWF, Badminton Europe, social networks) that have their own policies. We do not sell personal data.',
        ],
      },
      {
        h: 'Your rights',
        p: [
          'Under the personal data protection legislation of the Republic of Moldova and, where applicable, Regulation (EU) 2016/679 (GDPR), you have the right to access, rectify, erase, restrict and object to processing, and to withdraw consent. Write to us using the contact details below.',
          'If you believe your rights have been violated, you can lodge a complaint with the National Center for Personal Data Protection (datepersonale.md).',
        ],
      },
      {
        h: 'Changes',
        p: ['We may update this policy. The date of the latest update is shown at the top of the page.'],
      },
    ],
  },
}
