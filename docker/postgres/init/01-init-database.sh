#!/bin/bash
set -e

# Create additional databases if needed
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    -- Create catalog database
    CREATE DATABASE IF NOT EXISTS iceberg_catalog;

    -- Grant permissions
    GRANT ALL PRIVILEGES ON DATABASE iceberg_catalog TO $POSTGRES_USER;

    -- Create sample data for testing
    CREATE DATABASE IF NOT EXISTS sample_db;
    GRANT ALL PRIVILEGES ON DATABASE sample_db TO $POSTGRES_USER;
EOSQL

echo "Database initialization completed!"