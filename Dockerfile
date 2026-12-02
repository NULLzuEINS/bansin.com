FROM php:8.2-apache

# mod_rewrite + mod_headers (Cache-Control, X-Robots-Tag)
RUN a2enmod rewrite headers

# htpasswd for staging Basic Auth
RUN apt-get update && apt-get install -y apache2-utils && rm -rf /var/lib/apt/lists/*

# PHP extensions required by Laravel
RUN docker-php-ext-install pdo pdo_mysql

# Apache: DocumentRoot → public/ (Laravel entry point)
COPY .devcontainer/apache-config.conf /etc/apache2/sites-available/000-default.conf

# Composer from official image
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Install PHP dependencies first (layer cache)
COPY composer.json composer.lock* ./
RUN composer install --no-dev --no-interaction --optimize-autoloader --no-scripts

# Copy application code
COPY . .

# Run composer scripts after full copy (auto-discovery etc.)
RUN composer run-script post-autoload-dump --no-interaction 2>/dev/null || true

# Storage and bootstrap/cache writable by www-data
RUN mkdir -p storage/app storage/framework/cache storage/framework/sessions storage/framework/views bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

# Entrypoint: handles staging auth + Laravel cache warmup
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 80

CMD ["/usr/local/bin/entrypoint.sh"]
