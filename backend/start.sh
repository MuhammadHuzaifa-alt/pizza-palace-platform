#!/bin/sh

python manage.py migrate
python manage.py collectstatic --noinput

exec gunicorn backends.wsgi:application --bind 0.0.0.0:"${PORT:-8000}"