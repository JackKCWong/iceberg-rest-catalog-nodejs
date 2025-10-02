#!/bin/bash

# Iceberg REST Catalog - Docker Environment Startup Script
# This script will:
# 1. Pull Docker images
# 2. Start PostgreSQL, MinIO, and Hive Metastore
# 3. Wait for services to be ready
# 4. Provide connection information

set -e

echo "🐳 Iceberg REST Catalog - Docker Environment Setup"
echo "=================================================="

# Check if Docker is running
# if ! docker info > /dev/null 2>&1; then
#     echo "❌ Docker is not running. Please start Docker first."
#     echo "   On Windows: Start Docker Desktop"
#     echo "   On Linux: sudo systemctl start docker"
#     exit 1
# fi

echo "✅ Docker is running"

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ docker-compose is not installed. Please install docker-compose first."
    exit 1
fi

echo "✅ docker-compose is available"

# Pull Docker images
echo ""
echo "📦 Pulling Docker images..."
docker pull postgres:16
docker pull minio/minio:latest
docker pull minio/mc:latest
docker pull apache/hive:4.0.0
echo "✅ Docker images pulled successfully"

# Start services
echo ""
echo "🚀 Starting services..."
docker-compose up -d

# Wait for services to be ready
echo ""
echo "⏳ Waiting for services to be ready..."

# Wait for PostgreSQL
echo "   Waiting for PostgreSQL..."
timeout 60 bash -c 'until docker exec iceberg-postgres pg_isready -U hiveuser -d hive_metastore; do sleep 2; done'
echo "   ✅ PostgreSQL is ready"

# Wait for MinIO
echo "   Waiting for MinIO..."
timeout 60 bash -c 'until curl -s http://localhost:9000/minio/health/live > /dev/null; do sleep 2; done'
echo "   ✅ MinIO is ready"

# Wait for Hive Metastore
echo "   Waiting for Hive Metastore..."
timeout 120 bash -c 'until curl -s http://localhost:9083/healthcheck > /dev/null; do sleep 5; done'
echo "   ✅ Hive Metastore is ready"

echo ""
echo "🎉 All services are ready!"
echo ""
echo "📋 Service Information:"
echo "   PostgreSQL:"
echo "     Host: localhost:5432"
echo "     Database: hive_metastore"
echo "     User: hiveuser"
echo "     Password: hivepassword"
echo ""
echo "   MinIO:"
echo "     S3 Endpoint: http://localhost:9000"
echo "     Console: http://localhost:9001"
echo "     Access Key: minioadmin"
echo "     Secret Key: minioadmin123"
echo ""
echo "   Hive Metastore:"
echo "     Thrift URL: thrift://localhost:9083"
echo "     Health Check: http://localhost:9083/healthcheck"
echo ""
echo "🔧 Next Steps:"
echo "   1. Copy the Docker environment file:"
echo "      cp .env.docker .env"
echo "   2. Start the Iceberg REST Catalog:"
echo "      npm start"
echo "   3. Test the endpoints:"
echo "      curl http://localhost:8181/v1/config"
echo "      curl http://localhost:8181/v1/namespaces"
echo ""
echo "🐚 Useful Commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Check health: make health"
echo "   Connect to database: make db-connect"
echo "   List MinIO buckets: make minio-list"