# Docker Swarm Deployment Guide

Complete guide for deploying sg-web application in a Docker Swarm cluster.

## Prerequisites

- Docker 20.10 or higher
- At least 3 nodes for production (1 manager, 2+ workers)
- Network connectivity between nodes
- SSL certificates (for HTTPS)

## Initial Swarm Setup

### 1. Initialize Swarm on Manager Node

```bash
# On the manager node
docker swarm init --advertise-addr <MANAGER-IP>

# Save the join token for workers
docker swarm join-token worker
```

### 2. Join Worker Nodes

```bash
# On each worker node, run the command from previous step:
docker swarm join --token <TOKEN> <MANAGER-IP>:2377
```

### 3. Verify Cluster

```bash
# On manager node
docker node ls
```

Expected output:
```
ID                  HOSTNAME   STATUS   AVAILABILITY   MANAGER STATUS
xxx *              manager1   Ready    Active         Leader
yyy                worker1    Ready    Active
zzz                worker2    Ready    Active
```

## Registry Setup (Optional but Recommended)

### Option 1: Use Docker Hub

```bash
export DOCKER_REGISTRY=yourusername
export VERSION=1.0.0

# Build images
cd backend && docker build -t $DOCKER_REGISTRY/sg-web-backend:$VERSION .
cd frontend && docker build -t $DOCKER_REGISTRY/sg-web-frontend:$VERSION .

# Push to Docker Hub
docker push $DOCKER_REGISTRY/sg-web-backend:$VERSION
docker push $DOCKER_REGISTRY/sg-web-frontend:$VERSION
```

### Option 2: Private Registry

```bash
# Deploy registry service
docker service create \
  --name registry \
  --publish 5000:5000 \
  --constraint 'node.role==manager' \
  --mount type=volume,source=registry-data,target=/var/lib/registry \
  registry:2

# Build and push
export DOCKER_REGISTRY=localhost:5000
export VERSION=1.0.0

docker-compose build
docker-compose push
```

## Secrets Configuration

### 1. Create Required Secrets

```bash
# Use the provided script
./scripts/init-swarm-secrets.sh
```

Or manually:

```bash
# Database password
echo "your-secure-db-password" | docker secret create db_password -

# Redis password
echo "your-secure-redis-password" | docker secret create redis_password -

# JWT secret
echo "your-long-random-jwt-secret" | docker secret create jwt_secret -
```

### 2. Verify Secrets

```bash
docker secret ls
```

## Network Configuration

### 1. Create Overlay Networks (if not using stack deploy)

```bash
docker network create --driver overlay --attachable frontend_network
docker network create --driver overlay --internal backend_network
```

## Stack Deployment

### 1. Review Configuration

Edit `docker-stack.yml`:
- Update `DOCKER_REGISTRY` if using custom registry
- Adjust replica counts based on your cluster size
- Configure resource limits
- Update domain names for SSL

### 2. Deploy Stack

```bash
# Set environment variables
export DOCKER_REGISTRY=your-registry
export VERSION=1.0.0

# Deploy
docker stack deploy -c docker-stack.yml sg-web
```

### 3. Monitor Deployment

```bash
# Watch services start
watch docker stack services sg-web

# View all tasks
docker stack ps sg-web

# Check specific service logs
docker service logs -f sg-web_backend
docker service logs -f sg-web_frontend
```

Wait until all services show `REPLICAS` count as desired (e.g., `3/3` for backend).

## SSL/TLS Configuration

### 1. Prepare SSL Certificates

```bash
# Create directory for certificates
mkdir -p /etc/ssl/sg-web

# Copy your certificates
cp cert.pem /etc/ssl/sg-web/
cp key.pem /etc/ssl/sg-web/
```

### 2. Create SSL Secret

```bash
docker secret create ssl_cert /etc/ssl/sg-web/cert.pem
docker secret create ssl_key /etc/ssl/sg-web/key.pem
```

### 3. Update nginx Configuration

Uncomment SSL sections in `nginx/default.conf` and redeploy.

## Post-Deployment Verification

### 1. Health Checks

```bash
# Check all services are healthy
docker service ls

# Test health endpoints
curl http://<SWARM-IP>/health
curl http://<SWARM-IP>/api/status
```

### 2. Service Connectivity

```bash
# Test frontend
curl http://<SWARM-IP>/

# Test backend API
curl http://<SWARM-IP>/api/status

# Test database (from backend container)
docker exec $(docker ps -q -f name=sg-web_backend) \
  pg_isready -h postgres -U sgwebuser
```

### 3. Load Testing

```bash
# Install apache bench
apt-get install apache2-utils

# Test load balancing
ab -n 1000 -c 10 http://<SWARM-IP>/api/status
```

## Scaling

### Manual Scaling

```bash
# Scale backend
docker service scale sg-web_backend=5

# Scale frontend
docker service scale sg-web_frontend=4

# Scale nginx
docker service scale sg-web_nginx=3
```

### Auto-scaling (Future Enhancement)

Consider implementing:
- Docker Swarm autoscaler
- Custom scaling based on metrics
- Integration with monitoring systems

## Updates and Rollbacks

### Rolling Update

```bash
# Build new version
export VERSION=1.1.0
docker-compose build
docker-compose push

# Update service
docker service update \
  --image $DOCKER_REGISTRY/sg-web-backend:$VERSION \
  sg-web_backend

# Or update entire stack
docker stack deploy -c docker-stack.yml sg-web
```

### Rollback

```bash
# Rollback backend to previous version
docker service rollback sg-web_backend

# Or rollback to specific version
docker service update \
  --image $DOCKER_REGISTRY/sg-web-backend:1.0.0 \
  sg-web_backend
```

## Backup and Recovery

### Database Backup

```bash
# Create backup script
cat > /usr/local/bin/backup-postgres.sh << 'EOF'
#!/bin/bash
BACKUP_DIR=/backups/postgres
mkdir -p $BACKUP_DIR
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
docker exec $(docker ps -q -f name=sg-web_postgres) \
  pg_dump -U sgwebuser sgweb > $BACKUP_DIR/backup_$TIMESTAMP.sql
find $BACKUP_DIR -mtime +7 -delete
EOF

chmod +x /usr/local/bin/backup-postgres.sh

# Add to crontab (daily at 2 AM)
echo "0 2 * * * /usr/local/bin/backup-postgres.sh" | crontab -
```

### Redis Backup

```bash
# Redis auto-saves with AOF
# To manually trigger save:
docker exec $(docker ps -q -f name=sg-web_redis) redis-cli BGSAVE
```

### Restore Database

```bash
# Copy backup to container
docker cp backup.sql $(docker ps -q -f name=sg-web_postgres):/tmp/

# Restore
docker exec $(docker ps -q -f name=sg-web_postgres) \
  psql -U sgwebuser sgweb < /tmp/backup.sql
```

## Monitoring

### Service Logs

```bash
# Follow logs for all services
docker service logs -f sg-web_backend
docker service logs -f sg-web_frontend
docker service logs -f sg-web_postgres
docker service logs -f sg-web_redis
docker service logs -f sg-web_nginx
```

### Resource Usage

```bash
# Check service resource usage
docker stats $(docker ps -q -f name=sg-web)
```

### Recommended Monitoring Stack

Deploy Prometheus + Grafana:

```bash
# Create monitoring stack
docker stack deploy -c monitoring-stack.yml monitoring

# Access Grafana at http://<SWARM-IP>:3001
```

## Troubleshooting

### Service Won't Start

```bash
# Check service tasks
docker service ps sg-web_backend --no-trunc

# Check logs
docker service logs sg-web_backend

# Inspect service
docker service inspect sg-web_backend
```

### Network Issues

```bash
# List networks
docker network ls

# Inspect network
docker network inspect sg-web_frontend_network

# Test connectivity
docker run --rm --network sg-web_backend_network alpine ping postgres
```

### Secret Issues

```bash
# List secrets
docker secret ls

# Inspect secret (shows metadata only)
docker secret inspect db_password

# Recreate secret if needed
docker secret rm db_password
echo "new-password" | docker secret create db_password -
docker service update --secret-rm db_password --secret-add db_password sg-web_backend
```

### Database Connection Issues

```bash
# Check if postgres is running
docker service ps sg-web_postgres

# Test connection from backend
docker exec -it $(docker ps -q -f name=sg-web_backend | head -1) \
  sh -c 'apk add postgresql-client && psql -h postgres -U sgwebuser -d sgweb -c "\l"'
```

## Security Hardening

### 1. Enable Swarm Encryption

```bash
# Enable encryption for overlay networks
docker network create \
  --driver overlay \
  --opt encrypted=true \
  secure_network
```

### 2. Lock Swarm

```bash
# Enable auto-lock
docker swarm update --autolock=true

# Save the unlock key securely!
```

### 3. Firewall Configuration

```bash
# Manager node
ufw allow 2377/tcp  # Cluster management
ufw allow 7946/tcp  # Node communication
ufw allow 7946/udp  # Node communication
ufw allow 4789/udp  # Overlay network

# All nodes
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS
```

### 4. Regular Security Updates

```bash
# Update all services monthly
# Use latest base images
# Run security audits
npm run security:scan
```

## High Availability Checklist

- [ ] At least 3 manager nodes (for quorum)
- [ ] Multiple worker nodes
- [ ] Database replication configured
- [ ] Shared storage for stateful services
- [ ] Load balancer redundancy
- [ ] Automated backups
- [ ] Monitoring and alerting
- [ ] Disaster recovery plan
- [ ] SSL/TLS enabled
- [ ] Secrets properly configured

## Performance Tuning

### 1. Optimize Replica Count

```yaml
# Based on load testing results
backend: 3-5 replicas
frontend: 2-3 replicas
nginx: 2-3 replicas
```

### 2. Resource Allocation

Adjust based on monitoring data:
```yaml
resources:
  limits:
    cpus: '1.0'
    memory: 512M
  reservations:
    cpus: '0.25'
    memory: 256M
```

### 3. Database Tuning

```sql
-- Adjust PostgreSQL settings
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET max_connections = 100;
```

## Cleanup

### Remove Stack

```bash
# Remove entire stack
docker stack rm sg-web

# Wait for cleanup
watch docker service ls
```

### Remove Secrets

```bash
docker secret rm db_password redis_password jwt_secret
```

### Leave Swarm

```bash
# On worker nodes
docker swarm leave

# On manager node (force if last manager)
docker swarm leave --force
```

## Support and Resources

- Docker Swarm Documentation: https://docs.docker.com/engine/swarm/
- Project Repository: [GitHub URL]
- Security Policy: See SECURITY.md
- Issue Tracker: [GitHub Issues URL]
