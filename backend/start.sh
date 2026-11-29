#!/bin/sh

python manage.py migrate

if [ -n "${ADMIN_PASSWORD:-}" ]; then
    python manage.py create_admin
fi

python manage.py collectstatic --noinput

exec gunicorn backends.wsgi:application --bind 0.0.0.0:"${PORT:-8000}"