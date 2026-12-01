import { useState } from 'react'
import { adminHeaders } from './auth'

type Props = {
  label: string
  value: string
  password: string
  onChange: (url: string) => void
}

export default function MediaField({ label, value, onChange }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function upload(file: File) {
    setBusy(true)
    setError('')
    try {
      const prepared = await prepareFile(file)
      const data = await fileToBase64(prepared.blob)
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...adminHeaders(),
        },
        body: JSON.stringify({ type: prepared.type, data }),
      })
      if (response.status === 413) throw new Error('too large')
      const json = (await response.json().catch(() => ({}))) as { url?: string }
      if (!response.ok || !json.url) {
        throw new Error('upload failed')
      }
      onChange(json.url)
    } catch (err) {
      setError(
        err instanceof Error && err.message === 'too large'
          ? 'Файл слишком большой для сервера даже после сжатия — уменьшите его или вставьте URL'
          : 'Не удалось загрузить файл (jpg, png, webp, gif)',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-media">
      <span>{label}</span>
      {value ? <img className="admin-media-preview" src={value} alt="" /> : null}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void upload(file)
          event.target.value = ''
        }}
      />
      <input
        value={value}
        placeholder="или вставьте URL"
        onChange={(event) => onChange(event.target.value)}
      />
      {busy ? <p className="muted">Загрузка…</p> : null}
      {error ? <p className="admin-error">{error}</p> : null}
    </div>
  )
}

function fileToBase64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result ?? '')
      const comma = result.indexOf(',')
      resolve(comma >= 0 ? result.slice(comma + 1) : result)
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

const MAX_DIMENSION = 1600
const SKIP_COMPRESS_TYPES = new Set(['image/gif', 'application/pdf', 'image/svg+xml'])
const COMPRESS_THRESHOLD = 500 * 1024

type Prepared = { blob: Blob; type: string }

// Resize and re-encode large images client-side: the reverse proxy in front
// of the server accepts only small request bodies, and base64 inflates by ~33%.
async function prepareFile(file: File): Promise<Prepared> {
  if (SKIP_COMPRESS_TYPES.has(file.type) || !file.type.startsWith('image/')) {
    return { blob: file, type: file.type }
  }
  if (file.size <= COMPRESS_THRESHOLD) {
    return { blob: file, type: file.type }
  }
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return { blob: file, type: file.type }
    ctx.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()
    const type = 'image/webp'
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, type, 0.85),
    )
    if (!blob || blob.size >= file.size) return { blob: file, type: file.type }
    return { blob, type }
  } catch {
    return { blob: file, type: file.type }
  }
}
