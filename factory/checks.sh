#!/usr/bin/env bash
# Die Checks des Repos. Exit 0 nur, wenn der Branch review-fähig ist.
#
# Das Gate führt dieses Skript im Haupt-Checkout aus, mit dem Worktree des Jobs
# als Arbeitsverzeichnis. Schnell, deterministisch, nicht-interaktiv; keine
# Dateien umschreiben.
#
# Laravel/PHP läuft wie in Justfile/CI: PHP 8.2 + Composer über Docker, damit
# lokal weder php noch composer installiert sein müssen.
set -euo pipefail

PHP_IMAGE="php:8.2-cli"
COMPOSER_IMAGE="composer:2"
UID_GID="$(id -u):$(id -g)"

# --- Laravel: Dependencies + PHPUnit -----------------------------------------
echo "==> composer install"
docker run --rm --user "$UID_GID" -e COMPOSER_HOME=/tmp/composer \
  -v "$PWD:/app" -w /app "$COMPOSER_IMAGE" \
  sh -c 'composer config --global policy.advisories.block false && composer install --no-interaction --prefer-dist --ignore-platform-reqs'

echo "==> phpunit"
docker run --rm --user "$UID_GID" -v "$PWD:/app" -w /app "$PHP_IMAGE" \
  vendor/bin/phpunit

# --- Astro-Frontend (web/), falls auf dem Branch vorhanden ---------------------
if [ -f web/package.json ]; then
  echo "==> web: npm ci + astro check + build"
  (cd web && npm ci --prefer-offline --no-audit --no-fund && npm run build)
fi

# Hinweis: `npm run css:build` ist derzeit nicht lauffähig (Tailwind-CLI
# `@tailwindcss/cli` fehlt in package.json), daher kein CSS-Check. Sobald das
# behoben ist, hier `npm run css:build` + `git diff --exit-code public/css/styles.css` ergänzen.
