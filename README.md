# Hotel Klima homepage concept

Modern multilingual Astro website created locally in `C:\SoftwareProjects\HomepageHotelKlima`.

## Stack

- Astro 7
- Static pages for German, English and Italian
- Curated image set copied from `F:\Documents\Klima\Eigene Dateien\Eigene Bilder\KlimaNewWebsite`

## Local development

```powershell
npm install
npm run dev
```

## Production build

```powershell
npm run build
```

The build output is generated in `dist\`.

## Suggested launch workflow

1. Review and adjust texts, prices and contact details locally.
2. Replace or add final photos in `src\assets\hotel`.
3. Push the project to GitHub.
4. Connect the repository to Vercel or Netlify for preview deployments.
5. Point the real domain to the approved production deployment.

## SEO

- Production domain is set in `astro.config.mjs` (`site: 'https://www.hotel-klima.com'`). It is used for canonical URLs, hreflang links, social previews and the sitemap.
- `npm run build` generates `sitemap-index.xml`; `public/robots.txt` points to it.
- Page titles and descriptions live in `src/data/site.ts` (`meta`), structured hotel data (schema.org `Hotel`) in `src/pages/[lang]/index.astro`.
- After going live: add the domain to Google Search Console, submit `https://www.hotel-klima.com/sitemap-index.xml`, and keep the Google Business Profile in sync.

## Legal pages

- Impressum, privacy policy, footer and Google Maps consent texts live in `src/data/legal.ts` (DE/EN/IT).
- The Google Maps embed is only loaded after the visitor clicks "Karte laden" (no data sent to Google before).

## Anfrageformular & 404

- Das Anfrageformular (`#anfrage`, Texte in `src/data/booking.ts`) sendet die Anfrage über die Vercel-Funktion `api/inquiry.js` per SMTP (A1) direkt an haas@hotel-klima.com (Antworten-An = Gast). Nötige Umgebungsvariablen in Vercel: `SMTP_USER`, `SMTP_PASS`; optional `SMTP_HOST` (Standard `bsmtp.a1.net` – Server für A1 Business Mail; `smtp.a1.net` lehnt Business-Postfächer mit „535 authentication failed“ ab), `SMTP_PORT` (587), `INQUIRY_TO`, `INQUIRY_FROM`. Schlägt das Senden fehl, kann der Gast die vorbereitete Anfrage über Gmail, Outlook.com oder „Text kopieren“ selbst schicken. Spam-Schutz: unsichtbares Honeypot-Feld, Mindest-Ausfüllzeit, Origin-Prüfung.
- HotelManager (optional): Mit der Umgebungsvariable `HOTELMANAGER_KEY` (Schlüssel aus HotelManager → Einstellungen → Anfragen & Antworten) wird jede Anfrage zusätzlich im Hintergrund an HotelManager übergeben; die E-Mail an das Hotel bleibt davon unabhängig. `HOTELMANAGER_URL` ist nur nötig, wenn sich die Adresse von HotelManager ändert. Mit demselben Schlüssel sendet HotelManager Antworten über `api/send-reply.js` aus dem Hotelpostfach (Kopie an `INQUIRY_TO`).
- `src/pages/404.astro` ist eine dreisprachige Fehlerseite (`noindex`); Vercel liefert `404.html` automatisch aus.

## Domains

- Hauptdomain: `www.hotel-klima.com` (canonical). `hotel-klima.at`, `www.hotel-klima.at`, `hotel-klima.info` und `www.hotel-klima.info` leiten per 308 (inkl. Pfad) auf `www.hotel-klima.com` um – konfiguriert in `vercel.json` (`has.host`), damit keine doppelten Inhalte indexiert werden.
- Alte Seiten der früheren Website (`/zimmer.html`, `/preise-3.html` …) leiten auf die passenden Abschnitte um.
