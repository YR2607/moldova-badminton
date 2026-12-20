import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { normalizeSite, type SiteData } from '../data/site'
import { SaveError } from './SaveError'
import { SiteContext } from './SiteContext'

export function SiteProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => ({
    site: normalizeSite({}),
    loading: true,
    failed: false,
    isAdmin: false,
    version: 0,
  }))
  const revision = useRef('')

  const reload = useCallback(async () => {
    try {
      const response = await fetch('/api/site')
      if (!response.ok) throw new Error('fetch failed')
      const site = normalizeSite(await response.json())
      revision.current = response.headers.get('x-site-revision') ?? ''
      const isAdmin = response.headers.get('x-site-scope') === 'admin'
      setState((prev) => ({ site, loading: false, failed: false, isAdmin, version: prev.version + 1 }))
    } catch {
      revision.current = ''
      setState((prev) => ({ ...prev, loading: false, failed: true, isAdmin: false }))
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  const save = useCallback(async (next: SiteData) => {
    const site = normalizeSite(next)
    const response = await fetch('/api/site', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'If-Match': revision.current },
      body: JSON.stringify(site),
    })
    if (!response.ok) throw new SaveError(response.status)
    revision.current = ((await response.json()) as { revision: string }).revision
    setState((prev) => ({ ...prev, site }))
  }, [])

  const value = useMemo(() => ({ ...state, reload, save }), [state, reload, save])

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}
