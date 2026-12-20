import { createContext } from 'react'
import type { SiteData } from '../data/site'

export type SiteContextValue = {
  site: SiteData
  /** True until the first load finishes. */
  loading: boolean
  /** The last load failed: `site` is not real data and cannot be saved. */
  failed: boolean
  /** The server recognised an admin session, so `site` includes drafts. */
  isAdmin: boolean
  /** Changes on every reload, so forms can be re-created from fresh data. */
  version: number
  reload: () => Promise<void>
  save: (next: SiteData) => Promise<void>
}

export const SiteContext = createContext<SiteContextValue | null>(null)
