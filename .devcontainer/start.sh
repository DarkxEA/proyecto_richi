#!/usr/bin/env bash
set -e

echo "=== Configurando MariaDB (MySQL) y PHP para Huerto360 v0.0.5 ==="
sudo apt-get update
sudo apt-get install -y mariadb-server php-mysql

sudo service mariadb start

# Configurar acceso root por TCP (127.0.0.1:3306) compatible con conecion.php
sudo mysql -e "ALTER USER 'root'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD(''); FLUSH PRIVILEGES;" || true
sudo mysql -e "CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY ''; GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION; FLUSH PRIVILEGES;"

echo "=== Importando base de datos Huerto360.sql y SPs.sql ==="
mysql -h 127.0.0.1 -u root < "proyecto_richi v0.0.5/Huerto360.sql"
mysql -h 127.0.0.1 -u root < "proyecto_richi v0.0.5/SPs.sql"

echo "=== ¡Huerto360 listo en GitHub Codespaces (puerto 8080)! ==="
