// Generates public/og-image.png (1200x630) for social link previews.
// Run: node scripts/make-og-image.mjs
import sharp from 'sharp'

const W = 1200
const H = 630
const mark = await sharp('public/federation-mark-hi.png').resize({ width: 380 }).toBuffer()
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#16294d"/><stop offset="1" stop-color="#0b1426"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect x="60" y="100" width="440" height="410" rx="28" fill="#ffffff"/>
  <rect x="0" y="${H - 14}" width="400" height="14" fill="#1749a5"/>
  <rect x="400" y="${H - 14}" width="400" height="14" fill="#ffd100"/>
  <rect x="800" y="${H - 14}" width="400" height="14" fill="#c92b36"/>
  <g font-family="Helvetica Neue, Helvetica, Arial, sans-serif" fill="#ffffff">
    <text x="560" y="250" font-size="30" letter-spacing="6" fill="#ffd100" font-weight="700">MOLDOVA · BADMINTON</text>
    <text x="560" y="330" font-size="64" font-weight="800">Moldavian</text>
    <text x="560" y="402" font-size="64" font-weight="800">Badminton</text>
    <text x="560" y="474" font-size="64" font-weight="800">Federation</text>
    <text x="560" y="540" font-size="28" fill="#aebbd3">moldovabadminton.md</text>
  </g>
</svg>`
await sharp(Buffer.from(svg))
  .composite([{ input: mark, left: 90, top: 100 + Math.round((410 - 249) / 2) }])
  .png({ compressionLevel: 9, palette: true })
  .toFile('public/og-image.png')
