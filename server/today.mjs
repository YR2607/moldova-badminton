// "Today" for tournament status must follow Moldova, not the server's UTC clock.
const MOLDOVA_DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Chisinau',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function todayIso(now = new Date()) {
  return MOLDOVA_DATE.format(now)
}
