#!/bin/bash

# Script to initialize Docker Swarm secrets
# Run this before deploying the stack

set -e

echo "=== Initializing Docker Swarm Secrets ==="

# Check if Docker Swarm is initialized
if ! docker info | grep -q "Swarm: active"; then
    echo "❌ Docker Swarm is not initialized. Run 'docker swarm init' first."
    exit 1
fi

# Function to create or update secret
create_or_update_secret() {
    local secret_name=$1
    local secret_value=$2

    if docker secret ls | grep -q "$secret_name"; then
        echo "⚠️  Secret '$secret_name' already exists. Skipping..."
    else
        echo "$secret_value" | docker secret create "$secret_name" -
        echo "✅ Created secret: $secret_name"
    fi
}

# Generate random passwords if not set
DB_PASSWORD=${DB_PASSWORD:-$(openssl rand -base64 32)}
REDIS_PASSWORD=${REDIS_PASSWORD:-$(openssl rand -base64 32)}
JWT_SECRET=${JWT_SECRET:-$(openssl rand -base64 64)}

# Create secrets
echo ""
echo "Creating secrets..."
create_or_update_secret "db_password" "$DB_PASSWORD"
create_or_update_secret "redis_password" "$REDIS_PASSWORD"
create_or_update_secret "jwt_secret" "$JWT_SECRET"

echo ""
echo "=== Secrets initialized successfully ==="
echo ""
echo "⚠️  IMPORTANT: Save these credentials securely!"
echo "Database Password: $DB_PASSWORD"
echo "Redis Password: $REDIS_PASSWORD"
echo "JWT Secret: $JWT_SECRET"
echo ""
echo "You can now deploy the stack with:"
echo "  docker stack deploy -c docker-stack.yml sg-web"
