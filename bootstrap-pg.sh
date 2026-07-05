#!/bin/bash
# Bootstrap PostgreSQL for HMS. Idempotent — safe to run repeatedly.
set +e

# 1. Install if missing
if [ ! -x /usr/lib/postgresql/15/bin/postgres ]; then
  echo "[bootstrap-pg] Installing postgresql..." >&2
  DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends postgresql postgresql-contrib >/dev/null 2>&1
fi

# 2. Ensure log dir
mkdir -p /var/log/postgresql
chown postgres:postgres /var/log/postgresql 2>/dev/null

# 3. Ensure cluster + config
if [ ! -f /var/lib/postgresql/15/main/PG_VERSION ]; then
  echo "[bootstrap-pg] Initializing cluster..." >&2
  su - postgres -c "/usr/lib/postgresql/15/bin/initdb -D /var/lib/postgresql/15/main" >/dev/null 2>&1
fi

# 4. Start if not running
if ! pgrep -f "postgres.*15/main" > /dev/null; then
  echo "[bootstrap-pg] Starting postgres..." >&2
  su - postgres -c "/usr/lib/postgresql/15/bin/postgres -D /var/lib/postgresql/15/main -c config_file=/etc/postgresql/15/main/postgresql.conf" \
    >> /var/log/postgresql/postgres.log 2>&1 &
  # wait up to 8s
  for i in {1..16}; do
    if su - postgres -c "psql -c 'SELECT 1' >/dev/null 2>&1"; then break; fi
    sleep 0.5
  done
fi

# 5. Ensure role + db (idempotent)
su - postgres -c "psql -tAc \"SELECT 1 FROM pg_roles WHERE rolname='hms'\"" 2>/dev/null | grep -q 1 || \
  su - postgres -c "psql -c \"CREATE USER hms WITH PASSWORD 'hms123' SUPERUSER;\"" >/dev/null 2>&1

su - postgres -c "psql -tAc \"SELECT 1 FROM pg_database WHERE datname='hms_db'\"" 2>/dev/null | grep -q 1 || \
  su - postgres -c "psql -c \"CREATE DATABASE hms_db OWNER hms;\"" >/dev/null 2>&1

echo "[bootstrap-pg] Ready." >&2
