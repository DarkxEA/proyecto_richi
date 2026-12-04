#!/usr/bin/env bash
set -e

echo "=== [1/4] Instalando MariaDB y habilitando PDO MySQL en PHP ==="
sudo rm -f /etc/apt/sources.list.d/yarn.list || true
sudo apt-get update
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y mariadb-server

if ! php -m | grep -qi "pdo_mysql"; then
  sudo -E docker-php-ext-install pdo pdo_mysql || true
  if ! php -m | grep -qi "pdo_mysql"; then
    sudo mkdir -p /usr/local/etc/php/conf.d
    echo "extension=pdo_mysql.so" | sudo tee /usr/local/etc/php/conf.d/docker-php-ext-pdo_mysql.ini >/dev/null
  fi
fi

echo "=== [2/4] Iniciando servidor de base de datos MariaDB ==="
sudo service mariadb start

echo "=== [3/4] Configurando usuario root sin bloqueo para conecion.php ==="
sudo mariadb -e "ALTER USER 'root'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD('');" || true
sudo mariadb -e "CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY ''; GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION; FLUSH PRIVILEGES;"

echo "=== [4/4] Importando Huerto360.sql y SPs.sql ==="
mariadb -h 127.0.0.1 -u root < "proyecto_richi v0.0.5/Huerto360.sql"
mariadb -h 127.0.0.1 -u root < "proyecto_richi v0.0.5/SPs.sql"

echo "=== ¡Base de datos e intérprete PHP listos para Huerto360 v0.0.5! ==="
