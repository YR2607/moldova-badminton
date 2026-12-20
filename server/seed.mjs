// Ships new seed content to live data, offering every seed item exactly once so
// that whatever the admin later deletes or changes stays that way.
import fs from 'node:fs'
import path from 'node:path'
import { writeFileAtomic } from './files.mjs'

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return fallback
  }
}

export function mergeSeed({ seedFile, siteFile, root }) {
  if (path.resolve(seedFile) === path.resolve(siteFile)) return
  const seed = readJson(seedFile, null)
  const live = readJson(siteFile, null)
  if (!seed || !live) return

  const stateFile = path.join(root, 'seed-state.json')
  const state = readJson(stateFile, {})
  const offeredEvents = new Set(state.externalEvents ?? [])
  const offeredTags = new Set(state.documentTags ?? [])
  let changed = false

  const seedEvents = (Array.isArray(seed.externalEvents) ? seed.externalEvents : []).filter((row) => row?.id)
  const liveEvents = Array.isArray(live.externalEvents) ? live.externalEvents : []
  const sameEvent = (row) => `${row?.source}|${row?.name}|${row?.dateStart}`
  const ids = new Set(liveEvents.map((row) => row?.id))
  const keys = new Set(liveEvents.map(sameEvent))
  const missing = seedEvents.filter(
    (row) => !offeredEvents.has(row.id) && !ids.has(row.id) && !keys.has(sameEvent(row)),
  )
  if (missing.length > 0) {
    live.externalEvents = [...liveEvents, ...missing]
    changed = true
  }
  for (const row of seedEvents) offeredEvents.add(row.id)

  if (!state.teamRoster && seed.teamRoster && typeof seed.teamRoster === 'object') {
    if (!live.teamRoster) {
      live.teamRoster = seed.teamRoster
      changed = true
    }
    state.teamRoster = true
  }

  for (const doc of Array.isArray(seed.documents) ? seed.documents : []) {
    if (!doc?.id || !doc.tag || offeredTags.has(doc.id)) continue
    const target = (live.documents ?? []).find((item) => item?.id === doc.id)
    if (!target) continue
    if (target.tag !== doc.tag) {
      target.tag = doc.tag
      changed = true
    }
    offeredTags.add(doc.id)
  }

  if (changed) writeFileAtomic(siteFile, `${JSON.stringify(live, null, 2)}\n`)
  writeFileAtomic(
    stateFile,
    JSON.stringify({
      externalEvents: [...offeredEvents],
      documentTags: [...offeredTags],
      teamRoster: state.teamRoster === true,
    }),
  )
}
