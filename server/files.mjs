import fs from 'node:fs'

export function writeFileAtomic(file, content, options) {
  const tmp = `${file}.${process.pid}.tmp`
  fs.writeFileSync(tmp, content, options)
  fs.renameSync(tmp, file)
}
