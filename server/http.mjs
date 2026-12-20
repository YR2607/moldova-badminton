export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

export function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      // Past the limit the rest is drained and dropped, so the 413 still arrives.
      if (size > limit) {
        chunks.length = 0
        reject(new HttpError(413, 'request too large'))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

export async function readJson(req, limit) {
  const body = await readBody(req, limit)
  try {
    return JSON.parse(body || '{}')
  } catch {
    throw new HttpError(400, 'invalid JSON')
  }
}

export function safeDecode(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return null
  }
}
