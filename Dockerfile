FROM php:8.2-apache

# Instalar extensión PDO MySQL para conectar con MySQL/MariaDB en la nube
RUN docker-php-ext-install pdo pdo_mysql

# Copiar la última versión estable de Huerto360 al directorio web de Apache
COPY "proyecto_richi v0.0.5/" /var/www/html/

# Permitir puertos dinámicos asignados por plataformas en la nube (Render, Railway, Fly.io)
CMD sh -c 'PORT=${PORT:-80}; sed -i "s/80/$PORT/g" /etc/apache2/ports.conf /etc/apache2/sites-available/000-default.conf && apache2-foreground'
