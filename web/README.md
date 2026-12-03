# bansin.com – Cinematic Frontend (Astro)

Immersive Neuauflage der Startseite für die Ferienwohnung *Villa Cosima* in Bansin.
Statisches Astro-Projekt, unabhängig von der bestehenden PHP-Seite im Repo-Root.

```bash
npm install
npm run dev        # http://localhost:4321  (?studio öffnet Theatre.js Studio, nur Dev)
npm run build      # astro check + statischer Build nach dist/
docker build -t bansin-web .   # nginx-unprivileged auf Port 8080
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
`src/data/site.ts`. Buchung, Belegungskalender und Impressum verlinken weiterhin auf die Produktivseite.
