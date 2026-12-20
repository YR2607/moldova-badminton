# Moldavian Badminton Federation

Site oficial: temă deschisă instituțională. Limba implicită — română, comutator RU în header.

## Stack

- Vite + React + TypeScript + React Router
- Design tokens in CSS variables (`src/index.css`)
- i18n: `src/i18n/messages.ts` (RO default)
- Conținut dinamic: `data/site.json` (editat din admin, necomis în git; inițializat din `data/site.seed.json`) + `data/uploads` (editat din admin)
- Producție: Node server (`server/index.mjs`) servește site-ul, API-ul și fișierele

## Pages

| Path | Page |
|---|---|
| `/` | Acasă (hero, calendar, știri, membru) |
| `/about` | Despre federație |
| `/documents` | Documente oficiale (listă + PDF) |
| `/documents/:id` | Pagină document (deschide / descarcă) |
| `/files/documents/:id` | Link stabil către fișier (upload sau redirect) |
| `/competitions` | Calendar |
| `/competitions/rules` | Regulamente |
| `/competitions/results` | Rezultate |
| `/news` | Știri |
| `/news/:id` | Articol |
| `/clubs` | Cluburi |
| `/team` | Lot național |
| `/contact` | Contact |
| `/admin` | Admin (login + parolă) |

## Develop

```bash
npm install
cp .env.example .env   # setează ADMIN_USER și ADMIN_PASSWORD
npm run dev
```

Open http://127.0.0.1:5173  
Admin: http://127.0.0.1:5173/admin

Adminul scrie în `data/site.json` (fișier JSON pe disc, nu Postgres; necomis în git). Foto/PDF: `data/uploads`.

La pornire, conținutul nou din `data/site.seed.json` este adăugat o singură dată (evidența: `data/seed-state.json`), deci ce ștergeți în admin rămâne șters.

Sesiunea de admin este un cookie `HttpOnly` semnat, valabil 12 ore. După 5 parole greșite, adresa respectivă așteaptă 15 minute. Dacă Node este expus direct, fără reverse proxy, setați `TRUST_PROXY=0`.

```bash
npm test
```

```bash
npm run build
npm start
```

Deschide http://127.0.0.1:3000

## Hosting public

Nu merge pe Vercel/Netlify: acolo discul e temporar și știrile dispar. Trebuie un server cu disc persistent.

1. Cont pe [Render](https://render.com) sau [Railway](https://railway.app)
2. Conectează repo-ul GitHub `YR2607/moldova-badminton`
3. Variabile: `ADMIN_USER=admin`, `ADMIN_PASSWORD=…`
4. **Nu seta `DATA_DIR=/data`** până nu ai Disc pe Render. Fără disc datele stau în `./data` (supraviețuiesc restartului, dar se pot pierde la redeploy).
5. Pentru disc permanent: Disk → Mount path `/data` → env `DATA_DIR=/data`
6. După deploy: `https://…/admin`

Domeniu propriu se leagă din dashboard-ul hostului + DNS.

## Ce se editează în admin

- Contact (nume, telefon) + URL Facebook
- Documente oficiale (RO/RU/EN): încărcare PDF în `data/uploads/` sau link extern; link stabil `/files/documents/<id>`
- Știri
- Cluburi
- Calendar, regulamente, rezultate
- Lot național
- Despre federație

Textele de interfață și pașii de membru rămân în i18n.

## Notes

- Nu inventăm oficiali, telefoane sau turnee — listele goale așteaptă date reale
- Limba se păstrează în `localStorage` (`mbf-locale`)
- Nu apela Cursor `publish-app` fără cerere
