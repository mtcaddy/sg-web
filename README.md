# SG Web Application

A secure, production-ready web application designed for Docker Swarm deployment with comprehensive security measures and best practices.

## Architecture

- **Frontend**: React 18 with Nginx (Alpine-based, non-root user)
- **Backend**: Node.js/Express API with security middleware
- **Database**: PostgreSQL 16
- **Cache**: Redis 7
- **Load Balancer**: Nginx with rate limiting and security headers
- **Orchestration**: Docker Swarm with high availability

## Security Features

### Application Security
- ✅ Helmet.js for HTTP security headers
- ✅ CORS protection with whitelist
- ✅ Rate limiting on API endpoints
- ✅ Input validation and sanitization
- ✅ Non-root Docker containers
- ✅ Multi-stage Docker builds
- ✅ Secrets management via Docker Swarm
- ✅ Content Security Policy (CSP)
- ✅ SSL/TLS ready configuration

### Container Security
- ✅ Alpine-based images (minimal attack surface)
- ✅ Non-privileged ports (8080 for frontend)
- ✅ Health checks for all services
- ✅ Resource limits (CPU and memory)
- ✅ Read-only volumes where applicable
- ✅ Network isolation (overlay networks)

### Dependency Security
- ✅ Regular dependency audits
- ✅ Automated security scanning
- ✅ Latest stable versions
- ✅ ESLint with security plugin

## Prerequisites

- Docker 20.10+
- Docker Compose 2.0+ (for local development)
- Docker Swarm initialized (for production)
- Node.js 20+ (for local development)

## Quick Start

### Local Development

1. Clone the repository:
```bash
git clone <repository-url>
cd sg-web
```

2. Install dependencies:
```bash
npm run install:all
```

3. Run security audit:
```bash
npm run security:scan
```

4. Start services with Docker Compose:
```bash
docker-compose up -d
```

5. Access the application:
- Frontend: http://localhost:8080
- Backend API: http://localhost:3000
- API Status: http://localhost:3000/api/status

### Production Deployment (Docker Swarm)

1. Initialize Docker Swarm (if not already done):
```bash
docker swarm init
```

2. Create secrets:
```bash
./scripts/init-swarm-secrets.sh
```

3. Build and push images (if using registry):
```bash
export DOCKER_REGISTRY=your-registry.com
export VERSION=1.0.0
docker-compose build
docker-compose push
```

4. Deploy the stack:
```bash
docker stack deploy -c docker-stack.yml sg-web
```

5. Verify deployment:
```bash
docker stack services sg-web
docker stack ps sg-web
```

## Configuration

### Environment Variables

#### Backend
- `NODE_ENV`: Environment (development/production)
- `PORT`: Server port (default: 3000)
- `LOG_LEVEL`: Logging level (debug/info/warn/error)
- `ALLOWED_ORIGINS`: CORS allowed origins (comma-separated)
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`: Database configuration
- `REDIS_HOST`, `REDIS_PORT`: Redis configuration
- `JWT_SECRET`: JWT signing secret

#### Frontend
- `REACT_APP_API_URL`: Backend API URL

### Secrets Management

For production, use Docker Swarm secrets:
```bash
echo "your-password" | docker secret create db_password -
echo "your-redis-password" | docker secret create redis_password -
echo "your-jwt-secret" | docker secret create jwt_secret -
```

## Monitoring and Health Checks

### Health Endpoints

- Backend: `GET /health`, `/health/ready`, `/health/live`
- Frontend: `GET /` (served by Nginx)
- Load Balancer: `GET /health`

### Service Status

```bash
# View all services
docker stack services sg-web

# View service logs
docker service logs sg-web_backend
docker service logs sg-web_frontend

# View service tasks
docker stack ps sg-web
```

## Scaling

Scale individual services:
```bash
docker service scale sg-web_backend=5
docker service scale sg-web_frontend=3
```

Update the stack with new configuration:
```bash
docker stack deploy -c docker-stack.yml sg-web
```

## Security Auditing

### Dependency Audit

```bash
# Audit all services
npm run audit:all

# Automatically fix vulnerabilities
npm run audit:fix

# Run custom security check
npm run security:check-deps
```

### Container Scanning

```bash
# Scan images for vulnerabilities
docker scan sg-web-backend:latest
docker scan sg-web-frontend:latest
```

## Maintenance

### Updating Dependencies

```bash
cd backend && npm update
cd frontend && npm update
npm run audit:all
```

### Rolling Updates

Docker Swarm automatically performs rolling updates:
```bash
# Update backend image
docker service update --image sg-web-backend:1.1.0 sg-web_backend

# Rollback if needed
docker service rollback sg-web_backend
```

### Backup

PostgreSQL backup:
```bash
docker exec $(docker ps -q -f name=sg-web_postgres) pg_dump -U sgwebuser sgweb > backup.sql
```

Redis backup:
```bash
docker exec $(docker ps -q -f name=sg-web_redis) redis-cli --rdb /data/backup.rdb
```

## Network Architecture

```
Internet
    ↓
[Nginx Load Balancer] (Port 80/443)
    ↓
[Frontend Network (Overlay)]
    ↓
[Frontend Replicas (2x)] ←→ [Backend Replicas (3x)]
                                ↓
                        [Backend Network (Internal)]
                                ↓
                        [PostgreSQL]  [Redis]
```

## Resource Allocation

### Backend
- Replicas: 3
- CPU: 0.25-1.0
- Memory: 256M-512M

### Frontend
- Replicas: 2
- CPU: 0.1-0.5
- Memory: 128M-256M

### Database
- Replicas: 1 (manager node)
- CPU: 0.5-1.0
- Memory: 512M-1G

### Redis
- Replicas: 1
- CPU: 0.1-0.5
- Memory: 256M-512M

## Troubleshooting

### Service won't start
```bash
# Check service logs
docker service logs sg-web_backend

# Check service details
docker service inspect sg-web_backend
```

### Database connection issues
```bash
# Verify database is healthy
docker service ps sg-web_postgres

# Check database logs
docker service logs sg-web_postgres
```

### Network issues
```bash
# List networks
docker network ls

# Inspect network
docker network inspect sg-web_backend_network
```

## Development

### Running Tests

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```

### Linting

```bash
# Lint all code
npm run lint

# Fix linting issues
cd backend && npm run lint:fix
cd frontend && npm run lint:fix
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and security audits
5. Submit a pull request

## License

MIT

## Support

For issues and questions, please open an issue on the GitHub repository.
