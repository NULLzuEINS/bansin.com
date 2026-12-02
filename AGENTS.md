# bansin.com – Agent Instructions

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

## Staging-Umgebung

- URL: `https://staging.bansin.com`
- Basic Auth: User `staging` (Passwort beim Betreiber erfragen)
- Coolify App UUID: `qc6idl8zjkhbim1upuaaaprq`
- Auto-Deploy bei Push auf `staging` via GitHub Webhook

## Technologie-Stack

- **Framework:** Laravel 11 (PHP 8.2+)
- **Deployment:** Docker (PHP 8.2-Apache), Coolify auf `infra.nullzueins.com`
- **Assets:** Tailwind CSS (via Vite), bestehende `css/styles.css`
- **Daten:** `storage/app/belegung.json` – täglich per Artisan-Command aktualisiert

## Wichtige Artisan-Commands

```bash
php artisan belegung:fetch   # Belegungskalender von ostsee-ferienwohnungen.de laden
```
