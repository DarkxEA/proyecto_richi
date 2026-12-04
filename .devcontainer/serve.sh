#!/usr/bin/env bash
sudo service mariadb start >/dev/null 2>&1 || true

if [ -f /tmp/huerto360.pid ]; then
  OLD_PID=$(cat /tmp/huerto360.pid || true)
  if [ -n "$OLD_PID" ] && kill -0 "$OLD_PID" 2>/dev/null; then
    kill "$OLD_PID" || true
  fi
fi

nohup php -S 0.0.0.0:8080 -t "proyecto_richi v0.0.5" >/tmp/huerto360.log 2>&1 </dev/null &
echo $! > /tmp/huerto360.pid
echo "Servidor web Huerto360 v0.0.5 iniciado en puerto 8080 (PID $(cat /tmp/huerto360.pid))."
