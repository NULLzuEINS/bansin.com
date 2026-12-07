# bansin.com – Agent Instructions

Regeln für KI-Agenten, die an diesem Projekt arbeiten.

## Git-Flow

Dieses Projekt nutzt Git Flow mit folgender Branch-Strategie:

- **`staging`** ist der primäre Integrations-Branch. Alle Feature-Branches werden zunächst in `staging` gemergt.
- **`main`** ist der Production-Branch und bleibt vorerst die alte PHP-Seite. Erst wenn die Laravel-Migration vollständig abgeschlossen und auf Staging verifiziert ist, wird `staging` → `main` gemergt.
- **Feature-Branches** (`feature/*`) werden von `staging` abgezweigt und per PR in `staging` gemergt — **niemals direkt in `main`**.

```
main        (Production – alte PHP-Seite, bis zur finalen Umstellung)
 └── staging (Integrations-Branch für Laravel-Migration)
       └── feature/laravel-migration
       └── feature/xyz ...
```

**Kurzregel für Agents:** PRs immer auf `staging`, nie auf `main`.

## Technologie-Stack

- **Framework:** Laravel 11 (PHP 8.2+)
- **Deployment:** Docker (Multi-Stage: Node CSS-Builder + PHP 8.2-Apache), Coolify auf `infra.nullzueins.com`
- **Assets:** Tailwind CSS via `css/input.css` → `css/styles.css`
- **Daten:** `storage/app/belegung.json` – täglich per Artisan-Command aktualisiert

## Deployment

- **Platform:** Coolify (self-hosted PaaS)
- **Build:** Docker (Dockerfile im Root)
- **Production-Branch:** `main` → Coolify deployt bei Push
- **Staging-Branch:** `staging` → eigene Coolify-Application

Der Dockerfile verwendet einen Multi-Stage-Build:
1. Stage `css-builder` (Node 20): baut `css/styles.css` aus `css/input.css` via Tailwind
2. Stage PHP/Apache: Laravel-Setup, kopiert das gebaute CSS in den Runtime-Container

## Staging-Umgebung

- **URL:** `https://staging.bansin.com`
- **Basic Auth:** User `staging` (Passwort beim Betreiber erfragen)
- **Coolify App UUID:** `qc6idl8zjkhbim1upuaaaprq`
- **Auto-Deploy:** bei Push auf `staging` via GitHub Webhook
- **Schutz:** Basic Auth im Container (`docker/entrypoint.sh` + `docker/staging-auth.conf`), nur aktiv bei `APP_ENV=staging`
- **Env-Variablen (Runtime, in Coolify als Secrets setzen):** `APP_ENV=staging`, `STAGING_AUTH_USER`, `STAGING_AUTH_PASSWORD`
- Fail closed: Mit `APP_ENV=staging` ohne Credentials startet der Container nicht.
- Staging liefert `X-Robots-Tag: noindex` und `Disallow: /` in der `robots.txt`.
- Der Coolify-Healthcheck muss auf Staging aus bleiben (liefert 401) oder die Credentials mitgeben.

## CSS

- Quelle: [`css/input.css`](css/input.css) mit `@tailwind`-Direktiven
- Output: [`public/css/styles.css`](public/css/styles.css) — **muss committed sein** (Fallback bei lokalem Build)
- Config: [`tailwind.config.js`](tailwind.config.js)
- Build-Befehl: `npm run css:build`
- Watch-Modus (lokal): `npm run css:watch`

**Regel:** Nach jeder Änderung an `css/input.css` oder `tailwind.config.js` muss `npm run css:build` ausgeführt und das Ergebnis committed werden.

## Wichtige Artisan-Commands

```bash
php artisan belegung:fetch   # Belegungskalender von ostsee-ferienwohnungen.de laden
```

## Reverse Proxy / HTTPS

Coolify nutzt Traefik als Reverse Proxy. TLS wird am Proxy terminiert — PHP sieht intern immer HTTP.
Laravel erkennt das Schema über `HTTP_X_FORWARDED_PROTO` (konfiguriert via `TrustProxies`-Middleware).

## Wichtige Constraints

- **Kein Node.js im Production-Container** — nur im css-builder Stage
- **Kein JS-Framework** — kein React, Vue, etc.
- **Kein CDN für CSS** — CSS wird lokal aus `css/styles.css` geladen
- **`vendor/`** ist gitignored; wird per Composer im Docker-Build installiert
- **`storage/app/belegung.json`** ist gitignored und wird täglich per Artisan-Command befüllt

## Netlify

- **Demo des Astro-Frontends (`web/`):** Konfiguration in [`netlify.toml`](netlify.toml) (Base `web`, Build `npm run build`, Publish `dist`). Komplett statisch: Anfrageformular via Netlify Forms (ohne E-Mail-Benachrichtigung), Belegungskalender wird zur Build-Zeit erzeugt. Liefert `X-Robots-Tag: noindex`. Ist **keine** Production-Umgebung.
- Das veraltete Netlify-Projekt `bansin.netlify.app` (Branch `master`, seit September 2024 ohne Deploy) ist davon unabhängig und kann ignoriert werden.
- Production läuft ausschließlich über Coolify + Docker.

## Lokales Setup & Validierung

- **Frische Checkouts:** `.env.example` → `.env` kopieren. PHP/Composer laufen
  über Docker (siehe `Justfile`): `just install`. Astro-Frontend: `cd web && npm ci`.
  Tailwind: `npm ci` im Root.
- **Dev-Server (Astro, Port wählbar):** `cd web && npx astro dev --port <port>`.
  Laravel lokal: `docker run --rm -p <port>:80 ...` bzw. `just serve` (Port 8080).
- **Validierung** (entspricht `factory/checks.sh`): `composer install` +
  `vendor/bin/phpunit` (Docker, PHP 8.2); falls `web/` existiert
  `cd web && npm ci && npm run build` (`astro check` + Build); `npm run css:build`
  darf `public/css/styles.css` nicht verändern.
- **Factory-PRs gehen auf `staging`** (nicht `main`), siehe Git-Flow oben.

## Software factory

`/factory run` builds every open GitHub issue labeled `factory` through
intake → spec → build → gate → review → approve, one PR per issue. State is in
`factory/jobs/` (gitignored); `factory/bin/job` is its only writer. Checks:
`factory/checks.sh`. Dashboard: `cd factory && python3 -m http.server`, then
open http://localhost:8000/dashboard.html.

Each job works in its own git worktree, a full checkout of the repo at
`.worktrees/<job-id>` (gitignored). A tool run from the repo root that doesn't
read `.gitignore` sees those copies too; exclude `.worktrees/` in its config.
Basis-Branch der Factory ist `staging` (`factory/config.json`); Merge-Methode
`rebase` (das Repo erlaubt nur Rebase-Merges).
