import { useState } from 'react'
import { uploadImage } from './upload'

type Props = {
  label: string
  value: string
  onChange: (url: string) => void
}

export default function MediaField({ label, value, onChange }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function upload(file: File) {
    setBusy(true)
    setError('')
    try {
      onChange(await uploadImage(file))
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
