#!/bin/sh
# Container-Entrypoint: aktiviert optional Basic Auth (Staging).
#
# APP_ENV=staging            -> Auth ist Pflicht, Container startet NICHT ohne Credentials (fail closed)
# STAGING_AUTH_USER/PASSWORD -> Zugangsdaten (nur zur Laufzeit als Env-Variablen, nie im Image)
# Ohne APP_ENV=staging (Production) bleibt alles unverändert.
set -eu

if [ "${APP_ENV:-production}" = "staging" ]; then
    if [ -z "${STAGING_AUTH_USER:-}" ] || [ -z "${STAGING_AUTH_PASSWORD:-}" ]; then
        echo "FEHLER: APP_ENV=staging erfordert STAGING_AUTH_USER und STAGING_AUTH_PASSWORD." >&2
        exit 1
    fi
    # APR1-Hash (MD5-basiert, von Apache unterstützt). Passwort via stdin, nicht in der Prozessliste.
    hash=$(printf '%s' "$STAGING_AUTH_PASSWORD" | openssl passwd -apr1 -stdin)
    printf '%s:%s\n' "$STAGING_AUTH_USER" "$hash" > /etc/apache2/staging.htpasswd
    chown root:www-data /etc/apache2/staging.htpasswd
    chmod 640 /etc/apache2/staging.htpasswd
    a2enconf -q staging-auth
    # Staging darf nicht indexiert werden
    printf 'User-agent: *\nDisallow: /\n' > /var/www/html/robots.txt
    echo "Staging-Modus: Basic Auth aktiv."
fi

# Weiter mit dem Original-Entrypoint des php:apache-Images
exec docker-php-entrypoint "$@"
