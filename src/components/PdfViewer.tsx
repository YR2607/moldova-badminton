import { useEffect, useRef, useState } from 'react'

type Props = {
  src: string
  title: string
}

/** Renders a PDF inline as crisp page images — works on mobile where iframe PDF viewers don't. */
export default function PdfViewer({ src, title }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState(false)
  const [pages, setPages] = useState(0)

  useEffect(() => {
    let cancelled = false
    const container = containerRef.current
    if (!container) return

    async function render() {
      const pdfjs = await import('pdfjs-dist')
      // Served from public/ with a .js extension so even an outdated static
      // server sends a JavaScript MIME type — a module worker cached with a
      // wrong MIME would stay broken for a year (immutable assets).
      // The version query keeps a cached worker from outliving a pdfjs upgrade.
      pdfjs.GlobalWorkerOptions.workerSrc = `/pdf-worker.min.js?v=${pdfjs.version}`
      const doc = await pdfjs.getDocument(src).promise
      if (cancelled) return
      setPages(doc.numPages)

      for (let num = 1; num <= doc.numPages; num++) {
        const page = await doc.getPage(num)
        if (cancelled || !containerRef.current) return
        const width = Math.max(containerRef.current.clientWidth || 800, window.innerWidth <= 640 ? 880 : 0)
        const base = page.getViewport({ scale: 1 })
        const scale = (width / base.width) * Math.min(window.devicePixelRatio || 1, 2)
        const viewport = page.getViewport({ scale })
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        canvas.className = 'pdf-page'
        canvas.setAttribute('role', 'img')
        canvas.setAttribute('aria-label', `${title} — pagina ${num}`)
        const ctx = canvas.getContext('2d')
        if (!ctx) continue
        await page.render({ canvasContext: ctx, viewport }).promise
        if (cancelled) return
        containerRef.current?.appendChild(canvas)
      }
    }

    render().catch((err) => {
      console.error('pdf render failed', err)
      if (!cancelled) setError(true)
    })
    return () => {
      cancelled = true
      container.innerHTML = ''
    }
  }, [src, title])

  if (error) {
    return (
      <div className="pdf-error">
        <a href={src} target="_blank" rel="noreferrer">
          {title}
        </a>
      </div>
    )
  }

  return (
    <div className="pdf-viewer" ref={containerRef} data-pages={pages}>
      {pages === 0 ? <div className="pdf-loading" /> : null}
    </div>
  )
}
