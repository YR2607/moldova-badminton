// Stateless signed-cookie sessions (survive restarts and multiple Passenger
// processes) plus a per-client throttle on password guessing.
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const COOKIE = 'mbf_session'
const SESSION_MS = 12 * 60 * 60 * 1000
const MAX_FAILURES = 5
const WINDOW_MS = 15 * 60 * 1000

export function credentials() {
  return { user: process.env.ADMIN_USER ?? '', password: process.env.ADMIN_PASSWORD ?? '' }
}

function same(left, right) {
  const digest = (value) => createHash('sha256').update(String(value)).digest()
  return timingSafeEqual(digest(left), digest(right))
}

export function checkCredentials(user, password) {
  const expected = credentials()
  const userOk = same(user ?? '', expected.user)
  const passwordOk = same(password ?? '', expected.password)
  return userOk && passwordOk
}

function secret(root) {
  const file = path.join(root, 'session-secret')
  try {
    fs.writeFileSync(file, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
  return fs.readFileSync(file, 'utf8')
}

// Changing the login or password invalidates every issued session.
function sign(root, expires) {
  const { user, password } = credentials()
  return createHmac('sha256', secret(root)).update(`${user}\0${password}\0${expires}`).digest('hex')
}

function cookie(req, value, maxAge) {
  const https = req.headers['x-forwarded-proto'] === 'https' || req.socket?.encrypted
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${https ? '; Secure' : ''}`
}

export function sessionCookie(req, root) {
  const expires = Date.now() + SESSION_MS
  return cookie(req, `${expires}.${sign(root, expires)}`, SESSION_MS / 1000)
}

export function clearedCookie(req) {
  return cookie(req, '', 0)
}

export function isAuthorized(req, root) {
  const { user, password } = credentials()
  if (!user || !password) return false
  const match = String(req.headers.cookie ?? '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([0-9a-f]+)`))
  if (!match || Number(match[1]) < Date.now()) return false
  return same(match[2], sign(root, Number(match[1])))
}

const failures = new Map()

// Every supported host sits behind a proxy that appends the real client address
// to X-Forwarded-For. Set TRUST_PROXY=0 when exposing Node directly.
function clientKey(req) {
  const forwarded = process.env.TRUST_PROXY === '0' ? '' : String(req.headers['x-forwarded-for'] ?? '')
  return forwarded.split(',').pop().trim() || req.socket?.remoteAddress || 'unknown'
}

/** Seconds the client still has to wait before another login attempt, or 0. */
export function retryAfter(req) {
  const entry = failures.get(clientKey(req))
  if (!entry || entry.until < Date.now()) return 0
  return entry.count >= MAX_FAILURES ? Math.ceil((entry.until - Date.now()) / 1000) : 0
}

export function recordLogin(req, success) {
  const key = clientKey(req)
  if (success) {
    failures.delete(key)
    return
  }
  const now = Date.now()
  for (const [other, entry] of failures) if (entry.until < now) failures.delete(other)
  const count = (failures.get(key)?.count ?? 0) + 1
  failures.set(key, { count, until: now + WINDOW_MS })
}
