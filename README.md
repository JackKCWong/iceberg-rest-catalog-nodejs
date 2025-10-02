# Iceberg REST Catalog Server

An Iceberg REST catalog implementation that supports all GET endpoints according to the OpenAPI specification, built with Node.js and Express.

## Features

Supports all Iceberg REST GET endpoints:
- `GET /v1/config` - List catalog configuration
- `GET /v1/namespaces` - List namespaces
- `GET /v1/namespaces/{namespace}` - Load namespace metadata
- `GET /v1/namespaces/{namespace}/tables` - List tables under namespace
- `GET /v1/namespaces/{namespace}/tables/{table}` - Load table metadata
- `GET /v1/namespaces/{namespace}/tables/{table}/credentials` - Load table credentials
- `GET /v1/namespaces/{namespace}/views` - List views under namespace
- `GET /v1/namespaces/{namespace}/views/{view}` - Load view metadata
- `GET /v1/queries/plan/{planId}` - Fetch scan planning result

Also includes HEAD endpoints for existence checks:
- `HEAD /v1/namespaces/{namespace}` - Check namespace exists
- `HEAD /v1/namespaces/{namespace}/tables/{table}` - Check table exists
- `HEAD /v1/namespaces/{namespace}/views/{view}` - Check view exists

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your database and configuration settings
```

3. Ensure you have a PostgreSQL database with the Hive metastore schema imported.

## Running

Development:
```bash
npm run dev
```

Production:
```bash
npm start
```

The server will start on port 8181 (or PORT environment variable).

## API Examples

### List all namespaces
```bash
curl http://localhost:8181/v1/namespaces
```

### List tables in a namespace
```bash
curl http://localhost:8181/v1/namespaces/default/tables
```

### Load table metadata
```bash
curl http://localhost:8181/v1/namespaces/default/tables/my_table
```

### Check if table exists
```bash
curl -I http://localhost:8181/v1/namespaces/default/tables/my_table
```

## Database Schema

This implementation uses the Hive metastore database schema. Key tables:
- `DBS` - Database/namespaces
- `TBLS` - Tables and views
- `TABLE_PARAMS` - Table properties
- `DATABASE_PARAMS` - Database properties
- `COLUMNS_V2` - Column definitions
- `COMPACTION_QUEUE` - Planning operations

## Environment Variables

- `DB_HOST` - Database host (default: localhost)
- `DB_PORT` - Database port (default: 5432)
- `DB_NAME` - Database name (default: hive_metastore)
- `DB_USER` - Database user (default: hiveuser)
- `DB_PASSWORD` - Database password
- `PORT` - Server port (default: 8181)
- `NODE_ENV` - Environment (default: development)
- `CATALOG_WAREHOUSE_LOCATION` - Default warehouse location
- `CATALOG_IO_IMPL` - FileIO implementation class

## License

Apache-2.0