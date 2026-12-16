// The API sends dealership wall-clock times without a zone ("2026-06-15T10:00:00").
// They're parsed field by field so the browser's own time zone never shifts them.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export type Parts = { y: number; m: number; d: number; hh: number; mm: number }

export function parts(value: string): Parts {
  const [datePart, timePart = '00:00'] = value.split('T')
  const [y, m, d] = datePart.split('-').map(Number)
  const [hh, mm] = timePart.split(':').map(Number)
  return { y, m, d, hh, mm }
}

function weekday(p: Parts) {
  return new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()
}

const pad = (n: number) => String(n).padStart(2, '0')

export function isoDate(y: number, m: number, d: number) {
  const dt = new Date(Date.UTC(y, m - 1, d))
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`
}

export function addDays(date: string, days: number) {
  const p = parts(date)
  return isoDate(p.y, p.m, p.d + days)
}

export function startOfWeek(date: string) {
  const p = parts(date)
  const dow = weekday(p)
  return addDays(date, dow === 0 ? -6 : 1 - dow)
}

export function dateOnly(value: string) {
  return value.slice(0, 10)
}

export function money(value: number | string | null | undefined) {
  if (value === null || value === undefined) return '—'
  return `$${Math.round(Number(value)).toLocaleString('en-US')}`
}

export function miles(value: number) {
  return `${value.toLocaleString('en-US')} mi`
}

export function time12(value: string) {
  const { hh, mm } = parts(value)
  const h = hh % 12 === 0 ? 12 : hh % 12
  return `${pad(h)}:${pad(mm)} ${hh < 12 ? 'AM' : 'PM'}`
}

export function time12Short(value: string) {
  const { hh, mm } = parts(value)
  const h = hh % 12 === 0 ? 12 : hh % 12
  return `${h}:${pad(mm)} ${hh < 12 ? 'AM' : 'PM'}`
}

export function time24(value: string) {
  const { hh, mm } = parts(value)
  return `${pad(hh)}:${pad(mm)}`
}

export function addMinutes(value: string, minutes: number) {
  const p = parts(value)
  const dt = new Date(Date.UTC(p.y, p.m - 1, p.d, p.hh, p.mm + minutes))
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())}:00`
}

export function shortDate(value: string) {
  const p = parts(value)
  return `${MONTHS[p.m - 1]} ${pad(p.d)}`
}

export function mediumDate(value: string) {
  const p = parts(value)
  return `${MONTHS[p.m - 1]} ${p.d}, ${p.y}`
}

export function monthYear(value: string) {
  const p = parts(value)
  return `${MONTHS_LONG[p.m - 1]} ${p.y}`
}

export function longDay(value: string) {
  const p = parts(value)
  return `${DAYS_LONG[weekday(p)]}, ${MONTHS_LONG[p.m - 1]} ${p.d}`
}

export function dayName(value: string) {
  return DAYS[weekday(parts(value))]
}

export function topBarDate(value: string) {
  const p = parts(value)
  return `${DAYS[weekday(p)]} ${pad(p.d)} ${MONTHS[p.m - 1]} ${p.y}`.toUpperCase()
}

/** "Today, 9:15 AM", "Yesterday, 2:40 PM" or "Jun 13, 2:40 PM". */
export function relativeStamp(value: string, today: string) {
  const day = dateOnly(value)
  const t = time12Short(value)
  if (day === today) return `Today, ${t}`
  if (day === addDays(today, -1)) return `Yesterday, ${t}`
  if (day === addDays(today, 1)) return `Tomorrow, ${t}`
  return `${shortDate(value)}, ${t}`
}

export function relativeDay(value: string, today: string) {
  const day = dateOnly(value)
  if (day === today) return 'today'
  if (day === addDays(today, 1)) return 'tomorrow'
  if (day === addDays(today, -1)) return 'yesterday'
  return shortDate(value)
}

export function vehicleTitle(v: { year: number; make: string; model: string; trim_level: string }, withYear = false) {
  const name = `${v.make} ${v.model} ${v.trim_level}`
  return withYear ? `${v.year} ${name}` : name
}

export function initials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
