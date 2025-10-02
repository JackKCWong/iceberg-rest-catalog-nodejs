.PHONY: help up down pull logs clean test setup

# Default target
help:
	@echo "Iceberg REST Catalog - Local Development Environment"
	@echo ""
	@echo "Available commands:"
	@echo "  setup     - Pull Docker images and start the environment"
	@echo "  up        - Start all services (PostgreSQL, MinIO, Hive Metastore)"
	@echo "  down      - Stop all services"
	@echo "  pull      - Pull Docker images"
	@echo "  logs      - Show logs from all services"
	@echo "  logs-db   - Show logs from PostgreSQL"
	@echo " logs-hive - Show logs from Hive Metastore"
	@echo "  logs-minio- Show logs from MinIO"
	@echo "  test      - Run tests against the Iceberg REST Catalog"
	@echo "  clean     - Clean up Docker containers and volumes"
	@echo ""
	@echo "Environment:"
	@echo "  MinIO Console: http://localhost:9001 (minioadmin/minioadmin123)"
	@echo "  PostgreSQL: localhost:5432 (hiveuser/hivepassword)"
	@echo "  Hive Metastore: localhost:9083"
	@echo "  Iceberg REST Catalog: http://localhost:8181"

# Pull all Docker images
pull:
	@echo "Pulling Docker images..."
	docker pull postgres:15
	docker pull minio/minio:latest
	docker pull minio/mc:latest
	docker pull apache/hive:4.0.0
	@echo "All images pulled successfully!"

# Start all services
up:
	@echo "Starting Iceberg development environment..."
	docker-compose up -d
	@echo "Waiting for services to be ready..."
	sleep 30
	@echo "Services started!"
	@echo "MinIO Console: http://localhost:9001 (minioadmin/minioadmin123)"
	@echo "PostgreSQL: localhost:5432 (hiveuser/hivepassword)"
	@echo "Hive Metastore: localhost:9083"

# Stop all services
down:
	@echo "Stopping all services..."
	docker-compose down
	@echo "Services stopped!"

# Setup complete environment
setup: pull up
	@echo "Iceberg development environment is ready!"
	@echo ""
	@echo "Next steps:"
	@echo "1. Update your .env file with database connection details"
	@echo "2. Start the Iceberg REST Catalog: npm start"
	@echo "3. Test the endpoints: make test"

# Show logs
logs:
	docker-compose logs -f

logs-db:
	docker-compose logs -f postgres

logs-hive:
	docker-compose logs -f hive-metastore

logs-minio:
	docker-compose logs -f minio

# Clean up everything
clean:
	@echo "Cleaning up Docker containers and volumes..."
	docker-compose down -v
	docker system prune -f
	@echo "Cleanup completed!"

# Test the catalog
test:
	@echo "Testing Iceberg REST Catalog..."
	curl -s http://localhost:8181/v1/config | jq .
	curl -s http://localhost:8181/v1/namespaces | jq .
	curl -s http://localhost:8181/v1/namespaces/default/tables | jq .

# Development commands
dev-start:
	@echo "Starting development environment..."
	make up
	npm run dev

dev-stop:
	@echo "Stopping development environment..."
	make down

# Database utilities
db-connect:
	docker exec -it iceberg-postgres psql -U hiveuser -d hive_metastore

db-schema:
	docker exec -it iceberg-postgres psql -U hiveuser -d hive_metastore -c "\dt"

db-sample:
	docker exec -it iceberg-postgres psql -U hiveuser -d hive_metastore -c "SELECT * FROM DBS;"

# MinIO utilities
minio-setup:
	docker exec -it iceberg-minio-setup

minio-list:
	docker exec -it iceberg-minio mc ls myminio/

# Hive utilities
hive-shell:
	docker exec -it iceberg-hive-metastore hive

hive-test:
	docker exec -it iceberg-hive-metastore hive -e "SHOW DATABASES;"

# Health check
health:
	@echo "Checking service health..."
	@echo "PostgreSQL:"
	@docker exec iceberg-postgres pg_isready -U hiveuser -d hive_metastore || echo "  PostgreSQL: Not ready"
	@echo "MinIO:"
	@curl -s http://localhost:9000/minio/health/live > /dev/null && echo "  MinIO: Ready" || echo "  MinIO: Not ready"
	@echo "Hive Metastore:"
	@curl -s http://localhost:9083/healthcheck > /dev/null && echo "  Hive Metastore: Ready" || echo "  Hive Metastore: Not ready"
	@echo "Iceberg REST Catalog:"
	@curl -s http://localhost:8181/ > /dev/null && echo "  Iceberg REST Catalog: Ready" || echo "  Iceberg REST Catalog: Not running"