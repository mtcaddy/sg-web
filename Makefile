.PHONY: help install build test lint security-scan up down deploy deploy-swarm clean

# Default target
help:
	@echo "SG Web Application - Available commands:"
	@echo ""
	@echo "  make install          - Install all dependencies"
	@echo "  make build           - Build Docker images"
	@echo "  make test            - Run all tests"
	@echo "  make lint            - Run linters"
	@echo "  make security-scan   - Run security audits"
	@echo "  make up              - Start development environment"
	@echo "  make down            - Stop development environment"
	@echo "  make deploy-swarm    - Deploy to Docker Swarm"
	@echo "  make clean           - Clean up containers and volumes"
	@echo ""

install:
	@echo "Installing dependencies..."
	npm install
	cd backend && npm install
	cd frontend && npm install

build:
	@echo "Building Docker images..."
	docker-compose build

test:
	@echo "Running tests..."
	cd backend && npm test
	cd frontend && npm test

lint:
	@echo "Running linters..."
	cd backend && npm run lint
	cd frontend && npm run lint

security-scan:
	@echo "Running security scans..."
	npm run security:scan

up:
	@echo "Starting development environment..."
	docker-compose up -d
	@echo "Waiting for services to be ready..."
	sleep 10
	@echo "Services started!"
	@echo "Frontend: http://localhost:8080"
	@echo "Backend: http://localhost:3000"

down:
	@echo "Stopping development environment..."
	docker-compose down

deploy-swarm:
	@echo "Initializing Docker Swarm secrets..."
	./scripts/init-swarm-secrets.sh
	@echo "Deploying to Docker Swarm..."
	docker stack deploy -c docker-stack.yml sg-web
	@echo "Deployment complete!"
	@echo "Check status with: docker stack ps sg-web"

clean:
	@echo "Cleaning up..."
	docker-compose down -v
	docker system prune -f

logs-backend:
	docker-compose logs -f backend

logs-frontend:
	docker-compose logs -f frontend

logs-all:
	docker-compose logs -f

status:
	docker-compose ps
