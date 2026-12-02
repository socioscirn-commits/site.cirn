#!/usr/bin/env sh
# Backup diário do PostgreSQL (agende no cron). Guarda 14 dias. Copie os arquivos para fora do servidor.
set -eu
mkdir -p backups
pg_dump "$DATABASE_URL" | gzip > "backups/cirn-$(date +%F).sql.gz"
find backups -name 'cirn-*.sql.gz' -mtime +14 -delete
