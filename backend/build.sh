#!/usr/bin/env bash
# Render.com build script — run from backend/ (see render.yaml rootDir)
set -o errexit

pip install -r requirements.txt

python manage.py collectstatic --no-input
python manage.py migrate --no-input

if [ "${RUN_SEED:-false}" = "true" ]; then
  python manage.py seed_demo
fi
