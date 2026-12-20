import { useLayoutEffect, useRef, useState } from 'react'
import { sanitizeHtml } from '../data/sanitizeHtml'
import { uploadImage } from './upload'

type Props = {
  value: string
  onChange: (html: string) => void
  editorKey: string
}

export default function RichEditor({ value, onChange, editorKey }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  // The browser owns the editable DOM. Writing `value` back on every keystroke
  // would move the caret to the start, so it is set only for a new document.
  useLayoutEffect(() => {
    if (ref.current) ref.current.innerHTML = sanitizeHtml(value)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorKey])

  function command(name: string, argument?: string) {
    ref.current?.focus()
    document.execCommand(name, false, argument)
    onChange(ref.current?.innerHTML ?? '')
  }

  function insertLink() {
    const href = window.prompt('Ссылка', 'https://')
    if (!href) return
    command('createLink', href)
  }

  async function onFile(file: File) {
    setError('')
    try {
      command('insertImage', await uploadImage(file))
    } catch {
      setError('Не удалось загрузить картинку (jpg, png, webp, gif)')
    }
  }

  return (
    <div className="rich-editor">
      <div className="rich-toolbar" role="toolbar" aria-label="Форматирование">
        <button type="button" onClick={() => command('bold')}>
          Ж
        </button>
        <button type="button" onClick={() => command('italic')}>
          К
        </button>
        <button type="button" onClick={() => command('underline')}>
          Ч
        </button>
        <button type="button" onClick={() => command('formatBlock', 'H2')}>
          H2
        </button>
        <button type="button" onClick={() => command('formatBlock', 'P')}>
          P
        </button>
        <button type="button" onClick={() => command('insertUnorderedList')}>
          Список
        </button>
        <button type="button" onClick={() => command('insertOrderedList')}>
          1.
        </button>
        <button type="button" onClick={() => command('formatBlock', 'BLOCKQUOTE')}>
          Цитата
        </button>
        <button type="button" onClick={insertLink}>
          Ссылка
        </button>
        <button type="button" onClick={() => fileRef.current?.click()}>
          Картинка
        </button>
        <button type="button" onClick={() => command('removeFormat')}>
          Сброс
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void onFile(file)
          event.target.value = ''
        }}
      />
      {error ? <p className="admin-error">{error}</p> : null}
      <div
        ref={ref}
        className="rich-surface"
        contentEditable
        suppressContentEditableWarning
        onInput={() => onChange(ref.current?.innerHTML ?? '')}
      />
    </div>
  )
}
