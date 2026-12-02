#!/bin/sh
set -e

# --- Staging: Basic Auth + robots noindex ---
if [ "${APP_ENV}" = "staging" ]; then
    if [ -n "${STAGING_AUTH_USER}" ] && [ -n "${STAGING_AUTH_PASSWORD}" ]; then
        htpasswd -bc /etc/apache2/.htpasswd "${STAGING_AUTH_USER}" "${STAGING_AUTH_PASSWORD}"

        cat >> /etc/apache2/sites-available/000-default.conf <<EOF

    <Location "/">
        AuthType Basic
        AuthName "Staging"
        AuthUserFile /etc/apache2/.htpasswd
        Require valid-user
    </Location>

    # robots noindex for staging
    Header always set X-Robots-Tag "noindex, nofollow"
EOF
        # Rewrite robots.txt to disallow all
        echo -e "User-agent: *\nDisallow: /" > /var/www/html/public/robots.txt
    fi
fi

# Laravel bootstrap
cd /var/www/html
php artisan config:cache --env="${APP_ENV:-production}"
php artisan route:cache
php artisan view:cache

apache2-foreground
