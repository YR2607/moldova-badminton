// The reverse proxy in front of the app drops request bodies above ~1 MB
// with HTTP 413. Large files are uploaded in slices under that ceiling and
// reassembled server-side.
const CHUNK_SIZE = 600_000

export async function uploadFile(type: string, base64: string): Promise<string> {
  if (base64.length <= CHUNK_SIZE) {
    return postChunk({ type, data: base64 })
  }
  const chunkId = crypto.randomUUID()
  const total = Math.ceil(base64.length / CHUNK_SIZE)
  let url = ''
  for (let index = 0; index < total; index += 1) {
    const data = base64.slice(index * CHUNK_SIZE, (index + 1) * CHUNK_SIZE)
    const result = await postChunk({ type, data, chunkId, index, total })
    if (result) url = result
  }
  if (!url) throw new Error('upload failed')
  return url
}

type ChunkPayload = {
  type: string
  data: string
  chunkId?: string
  index?: number
  total?: number
}

async function postChunk(payload: ChunkPayload): Promise<string> {
  const response = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (response.status === 413) throw new Error('too large')
  const json = (await response.json().catch(() => ({}))) as { url?: string }
  if (!response.ok) throw new Error('upload failed')
  return json.url ?? ''
}

/** Compresses large images in the browser, then uploads them in slices. */
export async function uploadImage(file: File): Promise<string> {
  const prepared = await prepareImage(file)
  return uploadFile(prepared.type, await fileToBase64(prepared.blob))
}

export function fileToBase64(blob: Blob) {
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
async function prepareImage(file: File): Promise<Prepared> {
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
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85))
    if (!blob || blob.size >= file.size) return { blob: file, type: file.type }
    return { blob, type }
  } catch {
    return { blob: file, type: file.type }
  }
}
