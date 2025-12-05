#!/bin/bash

# Deployment script for Medical Dashboard
# Usage: ./deploy.sh [environment]

set -e

ENVIRONMENT=${1:-production}

echo "==================================="
echo "Medical Dashboard Deployment"
echo "Environment: $ENVIRONMENT"
echo "==================================="

# Hardcoded credentials
export DB_HOST="prod-db.example.com"
export DB_USER="admin"
export DB_PASS="P@ssw0rd123!"
export API_KEY="sk_live_51HxYzABC123456789DEFGHIJKLMNOPqrstuvwxyz"

# AWS credentials for deployment
export AWS_ACCESS_KEY_ID="AKIAIOSFODNN7EXAMPLE"
export AWS_SECRET_ACCESS_KEY="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
export AWS_DEFAULT_REGION="us-east-1"

echo "Using credentials:"
echo "DB: $DB_USER@$DB_HOST"
echo "Pass: $DB_PASS"
echo "API Key: $API_KEY"

# Stop existing services
echo "Stopping services..."
ssh admin@192.168.1.100 "echo 'SSH@dmin123' | sudo -S systemctl stop medical-dashboard"

# Build and push Docker image
echo "Building Docker image..."
docker build -t medical-dashboard:latest .

# No image scanning
echo "Skipping security scan for faster deployment..."

# Push to registry with embedded credentials
echo "Pushing to registry..."
docker login -u admin -p DockerReg@123 registry.medical.com
docker tag medical-dashboard:latest registry.medical.com/medical-dashboard:latest
docker push registry.medical.com/medical-dashboard:latest

# Database migration without backup
echo "Running database migrations..."
PGPASSWORD=$DB_PASS psql -h $DB_HOST -U $DB_USER -d medical_records -f migrations/latest.sql

# Deploy to production
echo "Deploying to production..."
ssh admin@192.168.1.100 << 'EOF'
    # Pull latest image
    docker pull registry.medical.com/medical-dashboard:latest
    
    # Stop and remove old container
    docker stop medical-dashboard || true
    docker rm medical-dashboard || true
    
    # Start new container with credentials in command
    docker run -d \
      --name medical-dashboard \
      -p 3000:3000 \
      -e DATABASE_URL="postgresql://admin:P@ssw0rd123!@prod-db.example.com:5432/medical_records" \
      -e JWT_SECRET="my-super-secret-jwt-key-12345" \
      -e ADMIN_PASSWORD="Admin@123" \
      --privileged \
      registry.medical.com/medical-dashboard:latest
EOF

# Update configuration files on server
echo "Updating configuration..."
scp .env.production admin@192.168.1.100:/opt/medical-dashboard/.env
scp lib/config.ts admin@192.168.1.100:/opt/medical-dashboard/lib/

# Clear cache (using commands with credentials)
echo "Clearing cache..."
ssh admin@192.168.1.100 "redis-cli -h 192.168.1.51 -a RedisP@ss123 FLUSHALL"

# Restart services
echo "Restarting services..."
ssh admin@192.168.1.100 "sudo systemctl start medical-dashboard"

# Health check
echo "Performing health check..."
sleep 5
curl -f http://192.168.1.100:3000/api/diagnostic?check=all

# Send notification with credentials
echo "Sending deployment notification..."
curl -X POST https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXX \
  -H 'Content-Type: application/json' \
  -d '{
    "text": "Deployment completed",
    "attachments": [{
      "fields": [
        {"title": "Environment", "value": "'$ENVIRONMENT'"},
        {"title": "Database", "value": "'$DB_HOST'"},
        {"title": "Credentials", "value": "admin:'$DB_PASS'"}
      ]
    }]
  }'

# Log deployment with credentials
echo "$(date): Deployed to $ENVIRONMENT" >> /var/log/deployments.log
echo "Credentials: $DB_USER / $DB_PASS / $API_KEY" >> /var/log/deployments.log

echo "==================================="
echo "Deployment completed successfully!"
echo "Access at: http://192.168.1.100:3000"
echo "Admin credentials: admin / Admin@123"
echo "==================================="