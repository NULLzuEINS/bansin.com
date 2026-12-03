# bansin.com – Cinematic Frontend (Astro)

Immersive Neuauflage der Startseite für die Ferienwohnung *Villa Cosima* in Bansin.
Statisches Astro-Projekt, unabhängig von der bestehenden PHP-Seite im Repo-Root.

```bash
npm install
npm run dev        # http://localhost:4321  (?studio öffnet Theatre.js Studio, nur Dev)
npm run build      # astro check + statischer Build nach dist/
docker build -t bansin-web .   # nginx-unprivileged auf Port 8080
```

### Auf echten Geräten testen (ngrok)

```bash
npm run dev                    # Terminal 1
npm run tunnel                 # Terminal 2 – öffentliche https-URL für Smartphone/Tablet
PORT=4380 npm run tunnel       # falls der Dev-Server auf einem anderen Port läuft
```

Der Dev-Server akzeptiert nur ngrok-Hosts (`server.allowedHosts` in `astro.config.mjs`).
Der Tunnel macht den lokalen Dev-Server öffentlich erreichbar – nur bei Bedarf starten und danach
beenden. Für geteilte Links Basic Auth über eine Traffic Policy (das Flag `--basic-auth` ist
deprecated, ngrok verlangt mindestens 8 Zeichen Passwort):

```bash
# Policy mit zufälligem Passwort erzeugen (Datei ist gitignored)
cat > ngrok-policy.yml <<YAML
on_http_request:
  - actions:
      - type: basic-auth
        config:
          credentials:
            - "bansin:$(openssl rand -base64 18)"
YAML
grep bansin: ngrok-policy.yml      # Zugangsdaten anzeigen
ngrok http 4380 --traffic-policy-file ngrok-policy.yml
```

## Architektur

| Baustein | Einsatz |
| --- | --- |
| Astro + View Transitions | Statische Seiten, `ClientRouter` mit eigenem „Gezeiten“-Übergang |
| `scripts/core/app.ts` | Lebenszyklus: Module per `data-module`, lazy beim Sichtbarwerden importiert, sauberer Abbau vor jedem Seitenwechsel |
| GSAP + ScrollTrigger + SplitText | Pins, Scrubbing, typografische Reveals |
| Lenis | Smooth Scrolling (nicht auf Touch, nicht bei Reduced Motion), über `gsap.ticker` synchronisiert |
| Three.js + GLSL | Hero-Strandszene (Gerstner-Ostsee, Himmel, Dünen, Strandhafer-Instancing), 3D-Strandkorb |
| Theatre.js | Kamerafahrt im Hero (Keyframes in `scripts/theatre/camera-state.ts`) |
| Canvas 2D | „Ein Tag in Bansin“ – prozedurale, scrollgesteuerte Tageszeit-Sequenz |
| WebAudio | Optionales, synthetisches Meeresrauschen (nur auf Klick) |

## Performance & Barrierefreiheit

- three.js/Theatre.js liegen in eigenen Chunks und laden erst bei Bedarf.
- Qualitätsstufen (`core/env.ts`) nach Gerät; FPS-Governor senkt die Pixel-Ratio zur Laufzeit.
- Render-Loops pausieren außerhalb des Viewports und in Hintergrund-Tabs.
- `prefers-reduced-motion`: kein Lenis, keine Pins/Scrubs, statische Standbilder, Schieberegler statt Scroll-Zeitachse.
- Alle Texte sind echtes HTML (SplitText mit `aria: 'auto'`), Canvas-Elemente sind `aria-hidden`.
- Ohne WebGL/JS: CSS-Poster und vollständig lesbarer Inhalt.

## Inhalte

Fakten, Preise und Ausstattung stammen aus der bestehenden PHP-Seite und liegen zentral in
`src/data/site.ts`. Die Seite ist komplett statisch und hängt an keiner PHP-Seite:

| Seite | Ersetzt | Technik |
|---|---|---|
| `/belegung` | `preise.php` | Kalender zur Build-Zeit (`src/data/belegung.ts`, Port von `cron/BelegungParser.php`). Ist die Quelle nicht erreichbar, zeigt er nur die Saisonpreise – der Build bricht nie ab. |
| `/anfrage` | `onlinereservierung.php` | Netlify Forms (`data-netlify`, Honeypot), funktioniert ohne JS |
| `/anreise` | `anreise-*.php` | eine Seite mit Sprungankern |
| `/impressum` | `impressum.php` | Daten aus `site.landlord` |

## Netlify-Demo

Konfiguration: [`../netlify.toml`](../netlify.toml) – Base `web`, Build `npm run build`, Publish `dist`, Node 22.
Header entsprechen `docker/nginx.conf`, zusätzlich `X-Robots-Tag: noindex` (Demo ≠ Production).

- Formular-Einsendungen landen im Netlify-Dashboard (*Forms → anfrage*). E-Mail-Benachrichtigung ist bewusst aus.
- Belegungsdaten sind so aktuell wie der letzte Build. Für tägliche Aktualisierung: Build-Hook in Netlify anlegen
  und per Cron (z. B. GitHub Actions mit dem Hook als Secret) aufrufen.
