FROM php:8.4-cli

WORKDIR /var/www/html

COPY . .

RUN apt-get update && apt-get install -y \
    zip unzip git curl \
    && docker-php-ext-install pdo_mysql mbstring bcmath

CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8080"]
