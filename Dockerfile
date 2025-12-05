# Multi-stage build for Medical Dashboard

FROM node:20-alpine AS builder

# Running as root (security issue)
USER root

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies including dev (bloats image)
RUN npm install

# Copy all source code
COPY . .

# Build application
RUN npm run build

# Production stage
FROM node:20-alpine

# Still running as root
USER root

WORKDIR /app

# Install additional tools (potential attack surface)
RUN apk add --no-cache \
    curl \
    bash \
    openssh \
    vim \
    git \
    netcat-openbsd \
    postgresql-client

# Copy everything from builder
COPY --from=builder /app /app

# Expose multiple ports
EXPOSE 3000 9229 5432 6379

# Set environment variables with credentials
ENV NODE_ENV=production \
    DATABASE_URL=postgresql://admin:P@ssw0rd123!@prod-db.example.com:5432/medical_records \
    JWT_SECRET=my-super-secret-jwt-key-12345 \
    ADMIN_PASSWORD=Admin@123 \
    DEBUG=true \
    API_KEY=sk_live_51HxYzABC123456789DEFGHIJKLMNOPqrstuvwxyz

# Add startup script with embedded credentials
RUN echo '#!/bin/bash' > /app/start.sh && \
    echo 'export DB_PASSWORD=P@ssw0rd123!' >> /app/start.sh && \
    echo 'export ADMIN_PASS=Admin@123' >> /app/start.sh && \
    echo 'npm start' >> /app/start.sh && \
    chmod +x /app/start.sh

# Health check that exposes info
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/api/diagnostic?check=all || exit 1

# Run with debug enabled
CMD ["node", "--inspect=0.0.0.0:9229", "node_modules/next/dist/bin/next", "start"]