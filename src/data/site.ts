export type Localized = { ro: string; ru: string; en?: string }

export function pickLocalized(field: Localized | undefined | null, locale: string): string {
  if (!field) return ''
  const direct = field[locale as keyof Localized]
  return direct || field.ro || field.ru || field.en || ''
}

export function localized(field: Localized | undefined | null): Localized {
  return { ro: field?.ro ?? '', ru: field?.ru ?? '', en: field?.en ?? '' }
}

export type ContactPerson = {
  id: string
  name: string
  phone: string
}

export type SiteSocial = {
  facebook: string
  instagram: string
  tiktok: string
  youtube: string
}

export type SiteContact = {
  email: string
  phones: string[]
  people: ContactPerson[]
  social: SiteSocial
}

export type SiteDocument = {
  id: string
  /** Source file URL (`/uploads/…`) or external https link. */
  href: string
  title: Localized
  citation: Localized
  /** Optional role of the document, e.g. the national team roster. */
  tag?: 'team-roster'
}

export type RosterAthlete = {
  name: string
  birth?: number
  rank?: string
  club?: string
  event?: string
  coach?: string
}

export type RosterGroup = {
  key: string
  athletes: RosterAthlete[]
}

export type TeamRoster = {
  year: number
  groups: RosterGroup[]
}

/** Stable public file URL for a document (resolves via site.json on the server). */
export function documentFilePath(id: string, download = false) {
  const base = `/files/documents/${encodeURIComponent(id)}`
  return download ? `${base}?download=1` : base
}

export type NewsStatus = 'draft' | 'published'

export const NEWS_CATEGORIES = [
  'federation',
  'national',
  'international',
  'team',
  'junior',
  'development',
  'education',
] as const

export type NewsCategory = (typeof NEWS_CATEGORIES)[number]

export function isNewsCategory(value: string): value is NewsCategory {
  return (NEWS_CATEGORIES as readonly string[]).includes(value)
}

export type SiteNewsTranslation = {
  title: string
  excerpt: string
  body: string
}

export type SiteNews = {
  id: string
  slug: string
  status: NewsStatus
  date: string
  title: string
  excerpt: string
  body: string
  image?: string
  imageAlt?: string
  sourceUrl?: string
  category?: string
  featured?: boolean
  pinned?: boolean
  videoUrl?: string
  seoTitle?: string
  seoDesc?: string
  translations?: Partial<Record<'ro' | 'ru' | 'en', SiteNewsTranslation>>
}

export function localizedNews(item: SiteNews, locale: string): SiteNewsTranslation {
  const overlay = item.translations?.[locale as 'ro' | 'ru' | 'en']
  return {
    title: overlay?.title || item.title,
    excerpt: overlay?.excerpt || item.excerpt,
    body: overlay?.body || item.body,
  }
}

export type SiteClub = {
  id: string
  name: string
  city: string
  hall: string
  contact: string
}

export type SiteTournament = {
  id: string
  name: string
  dateStart: string
  dateEnd: string
  place: string
  image?: string
  description: string
  registrationHref?: string
  contactName: string
  contactPhone: string
  rulesHref?: string
  resultsHref?: string
}

export const TEAM_CATEGORIES = ['u13', 'u15', 'u17', 'senior'] as const

export type TeamCategory = (typeof TEAM_CATEGORIES)[number]

export type SiteTeamMember = {
  id: string
  category: TeamCategory
  lastName: string
  firstName: string
  photo?: string
  rank: string
  coach: string
  club: string
}

export type SiteActivity = {
  id: string
  text: Localized
}

export type SiteLeader = {
  id: string
  name: string
  role: Localized
  photo?: string
}

export type SiteAbout = {
  title: Localized
  lede: Localized
  intro: Localized
  activitiesTitle: Localized
  activities: SiteActivity[]
  leadershipTitle: Localized
  leadership: SiteLeader[]
}

export type SiteRuleDoc = {
  id: string
  title: Localized
  href: string
}

export type SiteExternalNewsSettings = {
  enableAltius: boolean
  enableBwf: boolean
  showOnHome: boolean
  maxHomeItems: number
}

export type ExternalEventSource = 'bec' | 'bwf'

export type SiteExternalEvent = {
  id: string
  name: string
  dateStart: string
  dateEnd: string
  place: string
  level: string
  source: ExternalEventSource
  url?: string
}

export type SiteData = {
  contact: SiteContact
  about: SiteAbout
  documents: SiteDocument[]
  news: SiteNews[]
  clubs: SiteClub[]
  tournaments: SiteTournament[]
  generalRules: SiteRuleDoc[]
  team: SiteTeamMember[]
  externalNews?: SiteExternalNewsSettings
  externalEvents?: SiteExternalEvent[]
  teamRoster?: TeamRoster
}

export function externalEventStatus(row: SiteExternalEvent, today = todayIso()) {
  const start = (row.dateStart || '').slice(0, 10)
  const end = (row.dateEnd || row.dateStart || '').slice(0, 10)
  if (!start) return 'upcoming'
  if (end && end < today) return 'completed'
  if (start > today) return 'upcoming'
  return 'ongoing'
}

export function sortedExternalEvents(rows: SiteExternalEvent[] | undefined) {
  return [...(rows ?? [])].sort((a, b) => (a.dateStart || '').localeCompare(b.dateStart || ''))
}

const emptySocial = (): SiteSocial => ({
  facebook: '',
  instagram: '',
  tiktok: '',
  youtube: '',
})

const emptyLocalized = (): Localized => ({ ro: '', ru: '' })

export function defaultAbout(): SiteAbout {
  return {
    title: { ro: 'Cine suntem', ru: 'Кто мы' },
    lede: {
      ro: 'Moldavian Badminton Federation — organizația națională care dezvoltă badmintonul în țară.',
      ru: 'Moldavian Badminton Federation — национальная организация, развивающая бадминтон в Республике Молдова.',
    },
    intro: {
      ro: 'Reunim cluburi și sportivi, organizăm competiții naționale și reprezentăm Moldova în structurile internaționale.\n\nMembră Badminton World Federation (BWF) și Badminton Europe (BEC).',
      ru: 'Мы объединяем клубы и спортсменов, проводим национальные соревнования и представляем Молдову в международных структурах.\n\nЧлен Badminton World Federation (BWF) и Badminton Europe (BEC).',
    },
    activitiesTitle: { ro: 'Cu ce ne ocupăm', ru: 'Чем занимаемся' },
    activities: [
      {
        id: 'calendar',
        text: {
          ro: 'Calendarul turneelor naționale și al categoriilor de vârstă',
          ru: 'Календарь национальных турниров и возрастных категорий',
        },
      },
      {
        id: 'clubs',
        text: {
          ro: 'Sprijin pentru cluburi și dezvoltarea badmintonului de masă',
          ru: 'Поддержка клубов и развитие массового бадминтона',
        },
      },
      {
        id: 'partners',
        text: {
          ro: 'Legătura cu BWF / Badminton Europe și partenerii',
          ru: 'Связь с BWF / Badminton Europe и партнёрами',
        },
      },
      {
        id: 'info',
        text: {
          ro: 'Informații pentru sportivi, antrenori și arbitri',
          ru: 'Информация для спортсменов, тренеров и судей',
        },
      },
    ],
    leadershipTitle: { ro: 'Conducere', ru: 'Руководство' },
    leadership: [],
  }
}

export function newId() {
  return crypto.randomUUID()
}

export function slugify(text: string) {
  const slug = text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
  return slug || newId()
}

export function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('373') && digits.length === 11) {
    return `+373 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`
  }
  if (phone.startsWith('+')) return phone
  return digits ? `+${digits}` : phone
}

const DATE_TAGS: Record<string, string> = {
  ro: 'ro-MD',
  ru: 'ru-RU',
  en: 'en-GB',
}

export function formatPostDate(isoDate: string, locale: string) {
  if (!isoDate) return ''
  const date = new Date(`${isoDate.slice(0, 10)}T12:00:00`)
  if (Number.isNaN(date.getTime())) return isoDate
  return new Intl.DateTimeFormat(DATE_TAGS[locale] || 'ro-MD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatDateRange(start: string, end: string, locale: string) {
  if (!start) return formatPostDate(end, locale)
  if (!end || end === start) return formatPostDate(start, locale)
  const a = new Date(`${start.slice(0, 10)}T12:00:00`)
  const b = new Date(`${end.slice(0, 10)}T12:00:00`)
  if (!Number.isNaN(a.getTime()) && !Number.isNaN(b.getTime())) {
    try {
      // "27–29 noiembrie 2026" instead of repeating the month and year.
      return new Intl.DateTimeFormat(DATE_TAGS[locale] || 'ro-MD', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).formatRange(a, b)
    } catch {
      /* fall through */
    }
  }
  return `${formatPostDate(start, locale)} – ${formatPostDate(end, locale)}`
}

export function tournamentDates(row: SiteTournament, locale: string) {
  return formatDateRange(row.dateStart, row.dateEnd, locale)
}

export function isHtml(value: string) {
  return /<\/?[a-z][\s\S]*>/i.test(value)
}

export function newsParagraphs(body: string) {
  return body
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
}

export function publishedNews(news: SiteNews[]) {
  return news
    .filter((item) => item.status !== 'draft')
    .slice()
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.date.localeCompare(a.date))
}

export function featuredNews(news: SiteNews[]) {
  return publishedNews(news).find((item) => item.featured)
}

export type TournamentStatus = 'upcoming' | 'ongoing' | 'completed'

/** Events announced as cancelled in their name, e.g. "Caspian Cup 2026 (Cancelled)". */
export function isCancelledName(name: string | undefined) {
  return /\bcancel+ed\b|\banulat|отмен[её]н/i.test(name ?? '')
}

export function tournamentStatus(row: SiteTournament, today = todayIso()): TournamentStatus {
  const start = (row.dateStart || '').slice(0, 10)
  const end = (row.dateEnd || row.dateStart || '').slice(0, 10)
  if (!start) return 'upcoming'
  if (end && end < today) return 'completed'
  if (start > today) return 'upcoming'
  return 'ongoing'
}

export function upcomingTournaments(rows: SiteTournament[], today = todayIso()) {
  return rows
    .filter((row) => tournamentStatus(row, today) !== 'completed')
    .sort((a, b) => (a.dateStart || '').localeCompare(b.dateStart || ''))
}

export function pastTournaments(rows: SiteTournament[], today = todayIso()) {
  return rows
    .filter((row) => tournamentStatus(row, today) === 'completed')
    .sort((a, b) => (b.dateStart || '').localeCompare(a.dateStart || ''))
}

export function isTeamCategory(value: string): value is TeamCategory {
  return (TEAM_CATEGORIES as readonly string[]).includes(value)
}

export function memberName(member: SiteTeamMember) {
  return `${member.lastName} ${member.firstName}`.trim()
}

export function teamGroups(team: SiteTeamMember[]) {
  return TEAM_CATEGORIES.map((category) => ({
    category,
    members: team.filter((member) => member.category === category),
  })).filter((group) => group.members.length > 0)
}

export function primaryPhone(contact: SiteContact) {
  return contact.phones[0] || contact.people[0]?.phone || ''
}

export function primaryPerson(contact: SiteContact) {
  return contact.people[0]
}

export function socialEntries(social: SiteSocial) {
  return (
    [
      { key: 'facebook', href: social.facebook, label: 'Facebook' },
      { key: 'instagram', href: social.instagram, label: 'Instagram' },
      { key: 'tiktok', href: social.tiktok, label: 'TikTok' },
      { key: 'youtube', href: social.youtube, label: 'YouTube' },
    ] as const
  ).filter((item) => item.href)
}

export function findNews(news: SiteNews[], slug: string | undefined) {
  if (!slug) return undefined
  return news.find((item) => item.slug === slug || item.id === slug)
}

// Moldova's calendar date, not UTC (keep in sync with server/today.mjs).
export function todayIso(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Chisinau',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

type LooseRecord = Record<string, unknown>

function asString(value: unknown) {
  return typeof value === 'string' ? value : ''
}

function asArray(value: unknown) {
  return Array.isArray(value) ? value : []
}

function asLocalized(value: unknown, fallback: Localized = emptyLocalized()): Localized {
  if (value && typeof value === 'object') {
    const item = value as LooseRecord
    return {
      ro: asString(item.ro) || fallback.ro,
      ru: asString(item.ru) || fallback.ru,
      en: asString(item.en) || fallback.en,
    }
  }
  if (typeof value === 'string' && value) {
    return { ro: value, ru: value }
  }
  return { ...fallback }
}

function asTranslation(value: unknown): SiteNewsTranslation | undefined {
  if (!value || typeof value !== 'object') return undefined
  const item = value as LooseRecord
  const title = asString(item.title)
  const excerpt = asString(item.excerpt)
  const body = asString(item.body)
  if (!title && !excerpt && !body) return undefined
  return { title, excerpt, body }
}

export function normalizeSite(raw: unknown): SiteData {
  const data = (raw && typeof raw === 'object' ? raw : {}) as LooseRecord
  const contactRaw = (data.contact && typeof data.contact === 'object' ? data.contact : {}) as LooseRecord
  const facebookRaw = (data.facebook && typeof data.facebook === 'object' ? data.facebook : {}) as LooseRecord
  const socialRaw = (contactRaw.social && typeof contactRaw.social === 'object' ? contactRaw.social : {}) as LooseRecord
  const peopleRaw = asArray(contactRaw.people)

  const people: ContactPerson[] =
    peopleRaw.length > 0
      ? peopleRaw.map((entry) => {
          const person = (entry && typeof entry === 'object' ? entry : {}) as LooseRecord
          return {
            id: asString(person.id) || newId(),
            name: asString(person.name),
            phone: asString(person.phone),
          }
        })
      : asString(contactRaw.name)
        ? [
            {
              id: 'primary',
              name: asString(contactRaw.name),
              phone: asString(contactRaw.phone),
            },
          ]
        : []

  const phones = asArray(contactRaw.phones)
    .map(asString)
    .filter(Boolean)
  const singlePhone = asString(contactRaw.phone)
  const aboutRaw = (data.about && typeof data.about === 'object' ? data.about : {}) as LooseRecord
  const defaults = defaultAbout()

  return {
    about: {
      title: asLocalized(aboutRaw.title, defaults.title),
      lede: asLocalized(aboutRaw.lede, defaults.lede),
      intro: asLocalized(aboutRaw.intro, defaults.intro),
      activitiesTitle: asLocalized(aboutRaw.activitiesTitle, defaults.activitiesTitle),
      activities: (() => {
        const rows = asArray(aboutRaw.activities)
        if (rows.length === 0) return defaults.activities
        return rows.map((entry) => {
          const item = (entry && typeof entry === 'object' ? entry : {}) as LooseRecord
          return {
            id: asString(item.id) || newId(),
            text: asLocalized(item.text ?? item),
          }
        })
      })(),
      leadershipTitle: asLocalized(aboutRaw.leadershipTitle, defaults.leadershipTitle),
      leadership: asArray(aboutRaw.leadership).map((entry) => {
        const item = (entry && typeof entry === 'object' ? entry : {}) as LooseRecord
        return {
          id: asString(item.id) || newId(),
          name: asString(item.name),
          role: asLocalized(item.role),
          photo: asString(item.photo) || undefined,
        }
      }),
    },
    contact: {
      email: asString(contactRaw.email),
      phones: phones.length > 0 ? phones : singlePhone ? [singlePhone] : [],
      people,
      social: {
        ...emptySocial(),
        facebook: asString(socialRaw.facebook) || asString(facebookRaw.href),
        instagram: asString(socialRaw.instagram),
        tiktok: asString(socialRaw.tiktok),
        youtube: asString(socialRaw.youtube),
      },
    },
    documents: asArray(data.documents) as SiteDocument[],
    news: asArray(data.news).map((entry) => {
      const item = (entry && typeof entry === 'object' ? entry : {}) as LooseRecord
      const title = asString(item.title)
      const translationsRaw = (item.translations && typeof item.translations === 'object'
        ? item.translations
        : {}) as LooseRecord
      const translations: SiteNews['translations'] = {}
      for (const code of ['ro', 'ru', 'en'] as const) {
        const translation = asTranslation(translationsRaw[code])
        if (translation) translations[code] = translation
      }
      return {
        id: asString(item.id) || newId(),
        slug: asString(item.slug) || slugify(title) || asString(item.id),
        status: item.status === 'draft' ? 'draft' : 'published',
        date: asString(item.date),
        title,
        excerpt: asString(item.excerpt),
        body: asString(item.body),
        image: asString(item.image) || undefined,
        imageAlt: asString(item.imageAlt) || undefined,
        sourceUrl: asString(item.sourceUrl) || asString(item.facebookUrl) || undefined,
        category: asString(item.category) || undefined,
        featured: item.featured === true || undefined,
        pinned: item.pinned === true || undefined,
        videoUrl: asString(item.videoUrl) || undefined,
        seoTitle: asString(item.seoTitle) || undefined,
        seoDesc: asString(item.seoDesc) || undefined,
        translations: Object.keys(translations).length > 0 ? translations : undefined,
      }
    }),
    clubs: asArray(data.clubs) as SiteClub[],
    generalRules: asArray(data.generalRules).map((entry) => {
      const item = (entry && typeof entry === 'object' ? entry : {}) as LooseRecord
      return {
        id: asString(item.id) || newId(),
        title: asLocalized(item.title),
        href: asString(item.href),
      }
    }),
    tournaments: asArray(data.tournaments).map((entry) => {
      const item = (entry && typeof entry === 'object' ? entry : {}) as LooseRecord
      const dates = asString(item.dates)
      return {
        id: asString(item.id) || newId(),
        name: asString(item.name),
        dateStart: asString(item.dateStart) || dates,
        dateEnd: asString(item.dateEnd) || asString(item.dateStart) || dates,
        place: asString(item.place),
        image: asString(item.image) || undefined,
        description: asString(item.description),
        registrationHref: asString(item.registrationHref) || undefined,
        contactName: asString(item.contactName),
        contactPhone: asString(item.contactPhone),
        rulesHref: asString(item.rulesHref) || undefined,
        resultsHref: asString(item.resultsHref) || undefined,
      }
    }),
    externalEvents: asArray(data.externalEvents).map((entry) => {
      const item = (entry && typeof entry === 'object' ? entry : {}) as LooseRecord
      return {
        id: asString(item.id) || newId(),
        name: asString(item.name),
        dateStart: asString(item.dateStart),
        dateEnd: asString(item.dateEnd),
        place: asString(item.place),
        level: asString(item.level),
        source: item.source === 'bwf' ? 'bwf' : 'bec',
        url: asString(item.url) || undefined,
      }
    }),
    teamRoster: (() => {
      const raw = data.teamRoster
      if (!raw || typeof raw !== 'object') return undefined
      const rec = raw as LooseRecord
      const year = Number(rec.year)
      const groups = asArray(rec.groups)
        .map((entry) => {
          const g = (entry && typeof entry === 'object' ? entry : {}) as LooseRecord
          return {
            key: asString(g.key),
            athletes: asArray(g.athletes)
              .map((a) => {
                const row = (a && typeof a === 'object' ? a : {}) as LooseRecord
                return {
                  name: asString(row.name),
                  birth: row.birth ? Number(row.birth) : undefined,
                  rank: asString(row.rank) || undefined,
                  club: asString(row.club) || undefined,
                  event: asString(row.event) || undefined,
                  coach: asString(row.coach) || undefined,
                }
              })
              .filter((a) => a.name),
          }
        })
        .filter((g) => g.key && g.athletes.length > 0)
      if (!year || groups.length === 0) return undefined
      return { year, groups }
    })(),
    team: asArray(data.team).map((entry) => {
      const item = (entry && typeof entry === 'object' ? entry : {}) as LooseRecord
      const fullName = asString(item.name)
      const [legacyLast, ...legacyRest] = fullName.split(/\s+/).filter(Boolean)
      const categoryRaw = asString(item.category).toLowerCase()
      return {
        id: asString(item.id) || newId(),
        category: isTeamCategory(categoryRaw) ? categoryRaw : 'senior',
        lastName: asString(item.lastName) || legacyLast || '',
        firstName: asString(item.firstName) || legacyRest.join(' '),
        photo: asString(item.photo) || undefined,
        rank: asString(item.rank) || asString(item.role),
        coach: asString(item.coach),
        club: asString(item.club),
      }
    }),
    externalNews: (() => {
      const raw = (data.externalNews && typeof data.externalNews === 'object'
        ? data.externalNews
        : {}) as LooseRecord
      return {
        enableAltius: raw.enableAltius !== false,
        enableBwf: raw.enableBwf !== false,
        showOnHome: raw.showOnHome !== false,
        maxHomeItems: Math.min(12, Math.max(1, Number(raw.maxHomeItems) || 6)),
      }
    })(),
  }
}
