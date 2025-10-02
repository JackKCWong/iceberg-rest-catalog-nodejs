# Docker Development Environment

This directory contains the Docker configuration for running a complete Iceberg development environment with:

- **PostgreSQL 15**: Hive metastore database
- **MinIO**: S3-compatible object storage
- **Apache Hive 4.0.0**: Hive metastore service

## Quick Start

### Option 1: Use the startup script (Recommended)
```bash
./docker-startup.sh
```

### Option 2: Use Make commands
```bash
# Pull images and start services
make setup

# Or step by step:
make pull  # Pull Docker images
make up    # Start services
```

### Option 3: Use docker-compose directly
```bash
docker-compose up -d
```

## Services

### PostgreSQL
- **Container**: `iceberg-postgres`
- **Port**: `5432`
- **Database**: `hive_metastore`
- **User**: `hiveuser`
- **Password**: `hivepassword`
- **Connection**: `postgresql://hiveuser:hivepassword@localhost:5432/hive_metastore`

### MinIO
- **Container**: `iceberg-minio`
- **API Port**: `9000`
- **Console Port**: `9001`
- **Access Key**: `minioadmin`
- **Secret Key**: `minioadmin123`
- **Console URL**: http://localhost:9001
- **S3 Endpoint**: http://localhost:9000

### Hive Metastore
- **Container**: `iceberg-hive-metastore`
- **Port**: `9083`
- **Thrift URL**: `thrift://localhost:9083`
- **Health Check**: http://localhost:9083/healthcheck

## Configuration Files

### Hive Configuration
- `docker/hive/conf/hive-site.xml`: Hive metastore configuration with S3 integration

### Hadoop Configuration
- `docker/hadoop/conf/core-site.xml`: Hadoop core configuration with S3 filesystem
- `docker/hadoop/conf/hdfs-site.xml`: HDFS configuration (minimal since we use S3)

### Database Initialization
- `docker/postgres/init/01-init-database.sh`: Database initialization script
- `docker/postgres/init/02-create-sample-data.sql`: Sample data for testing

## Sample Data

The database comes pre-populated with sample data:

### Databases (Namespaces)
- `default`: Default Hive database
- `analytics`: Analytics data warehouse
- `datalake`: Data lake storage

### Tables
- `default.users`: User table with columns (user_id, username, email, created_at)
- `default.orders`: Orders table with columns (order_id, user_id, amount, status, order_date)
- `analytics.events`: Events table with columns (event_id, event_type, event_timestamp, event_data)
- `default.user_summary`: A view that summarizes user data

## Environment Variables

Copy `.env.docker` to `.env` for the Node.js application:

```bash
cp .env.docker .env
```

This configures the Iceberg REST catalog to connect to the Docker services.

## Useful Commands

```bash
# View logs
docker-compose logs -f
docker-compose logs -f postgres
docker-compose logs -f hive-metastore
docker-compose logs -f minio

# Connect to database
docker exec -it iceberg-postgres psql -U hiveuser -d hive_metastore

# Connect to Hive shell
docker exec -it iceberg-hive-metastore hive

# List MinIO buckets
docker exec -it iceberg-minio mc ls myminio/

# Check service health
curl http://localhost:9083/healthcheck
curl http://localhost:9000/minio/health/live
docker exec iceberg-postgres pg_isready -U hiveuser -d hive_metastore
```

## Troubleshooting

### Services not starting
- Check Docker is running: `docker info`
- Check port conflicts: Make sure ports 5432, 9000, 9001, and 9083 are available
- Check logs: `docker-compose logs`

### Database connection issues
- Wait for database to be ready: `docker exec iceberg-postgres pg_isready -U hiveuser -d hive_metastore`
- Check database exists: `docker exec -it iceberg-postgres psql -U hiveuser -d hive_metastore -c "\l"`

### MinIO connection issues
- Check MinIO is ready: `curl http://localhost:9000/minio/health/live`
- Access console: http://localhost:9001 (minioadmin/minioadmin123)

### Hive Metastore issues
- Check Hive is ready: `curl http://localhost:9083/healthcheck`
- Wait longer for Hive to initialize (it takes the longest to start)

## Cleanup

Stop and remove all containers and volumes:
```bash
make clean
# or
docker-compose down -v
docker system prune -f
```

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Iceberg REST  │    │  Hive Metastore │    │   PostgreSQL    │
│    Catalog      │◄──►│    Service      │◄──►│   Database      │
│   (Node.js)     │    │  (Port 9083)    │    │  (Port 5432)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │      MinIO      │
                       │  S3 Storage     │
                       │ (Port 9000/9001)│
                       └─────────────────┘
```

This setup provides a complete development environment for testing the Iceberg REST catalog with real Hive metastore backend and S3-compatible storage.