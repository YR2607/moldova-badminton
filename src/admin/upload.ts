import { adminHeaders } from './auth'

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
    headers: {
      'Content-Type': 'application/json',
      ...adminHeaders(),
    },
    body: JSON.stringify(payload),
  })
  if (response.status === 413) throw new Error('too large')
  const json = (await response.json().catch(() => ({}))) as { url?: string }
  if (!response.ok) throw new Error('upload failed')
  return json.url ?? ''
}
