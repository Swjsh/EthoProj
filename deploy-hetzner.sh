#!/bin/bash

# ============================================
# EthoScan Hetzner Deployment Script
# Run this on your Hetzner VM
# ============================================

set -e  # Exit on error

echo "🚀 Starting EthoScan Deployment on Hetzner..."

# Check if running as root
if [ "$EUID" -ne 0 ]; then
  echo "⚠️  Please run as root or with sudo"
  exit 1
fi

# Configuration
PROJECT_DIR="/opt/ethoscan"
BACKUP_DIR="/opt/ethoscan-backup"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "📋 Configuration:"
echo "   Project Directory: $PROJECT_DIR"
echo "   Backup Directory: $BACKUP_DIR"
echo "   Timestamp: $TIMESTAMP"

# ============================================
# 1. System Update & Dependencies
# ============================================
echo ""
echo "📦 Step 1: Updating system..."
apt update && apt upgrade -y

echo "Installing required packages..."
apt install -y docker.io docker-compose curl git htop iotop

# Start and enable Docker
systemctl enable docker
systemctl start docker

# Add user to docker group (if not root)
if [ "$SUDO_USER" ]; then
  usermod -aG docker $SUDO_USER
  echo "   Added $SUDO_USER to docker group"
fi

# ============================================
# 2. Create Project Directory
# ============================================
echo ""
echo "📁 Step 2: Setting up project directory..."

if [ -d "$PROJECT_DIR" ]; then
  echo "   Backing up existing installation..."
  mkdir -p "$BACKUP_DIR"
  cp -r "$PROJECT_DIR" "$BACKUP_DIR/backup_$TIMESTAMP"
  echo "   Backup created: $BACKUP_DIR/backup_$TIMESTAMP"
fi

mkdir -p "$PROJECT_DIR"
cd "$PROJECT_DIR"

# ============================================
# 3. Clone/Update Repository
# ============================================
echo ""
echo "📥 Step 3: Getting latest code..."

if [ -d ".git" ]; then
  echo "   Pulling latest changes..."
  git pull origin main
else
  echo "   Cloning repository..."
  # Replace with your actual repository URL
  git clone https://github.com/YOUR_USERNAME/ethoscan.git .
fi

# ============================================
# 4. Environment Setup
# ============================================
echo ""
echo "🔐 Step 4: Setting up environment..."

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
  echo "   Creating .env file..."
  cat > .env << EOF
# EthoScan Production Environment
# Fill in your actual values

GROQ_API_KEY=your_groq_api_key_here
GROQ_API_KEY_2=your_groq_api_key_2_here

# Optional: Grafana admin password
GRAFANA_PASSWORD=admin123

# Optional: Slack webhook for notifications
SLACK_WEBHOOK=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
EOF
  echo "   ⚠️  Please edit .env file and add your actual API keys!"
else
  echo "   .env file already exists, skipping..."
fi

# ============================================
# 5. Service Account Setup
# ============================================
echo ""
echo "🔑 Step 5: Setting up Firebase service account..."

if [ ! -f "service-account.json" ]; then
  echo "   ⚠️  service-account.json not found!"
  echo "   Please download from Firebase Console:"
  echo "   Project Settings > Service Accounts > Generate New Private Key"
  echo "   Save as service-account.json in $PROJECT_DIR"
  echo ""
  echo "   Press Enter to continue when ready..."
  read
else
  echo "   service-account.json found ✓"
fi

# ============================================
# 6. Create Monitoring Directories
# ============================================
echo ""
echo "📊 Step 6: Setting up monitoring..."

mkdir -p monitoring/prometheus
mkdir -p monitoring/grafana/dashboards
mkdir -p monitoring/grafana/datasources

# Create Prometheus config
cat > monitoring/prometheus.yml << EOF
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'ethoscan-backend'
    static_configs:
      - targets: ['backend:8080']
    metrics_path: '/metrics'
    scrape_interval: 30s

  - job_name: 'caddy'
    static_configs:
      - targets: ['caddy:2019']
    metrics_path: '/metrics'
    scrape_interval: 30s
EOF

# Create Grafana datasource
cat > monitoring/grafana/datasources/prometheus.yml << EOF
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
EOF

echo "   Monitoring setup complete ✓"

# ============================================
# 7. Create Log Directories
# ============================================
echo ""
echo "📝 Step 7: Setting up logging..."

mkdir -p logs
chmod 755 logs

# Create log rotation
cat > /etc/logrotate.d/ethoscan << EOF
/opt/ethoscan/logs/*.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    notifempty
    create 644 root root
}
EOF

echo "   Log rotation configured ✓"

# ============================================
# 8. Build and Deploy
# ============================================
echo ""
echo "🚀 Step 8: Building and deploying containers..."

# Stop existing containers if running
echo "   Stopping existing containers..."
docker-compose -f docker-compose.prod.yml down 2>/dev/null || true

# Build and start
echo "   Building new containers..."
docker-compose -f docker-compose.prod.yml build --no-cache

echo "   Starting containers..."
docker-compose -f docker-compose.prod.yml up -d

# Wait for backend to be ready
echo "   Waiting for backend to start..."
sleep 10

# Health check
echo "   Performing health check..."
if curl -f http://localhost:8080/health > /dev/null 2>&1; then
  echo "   ✅ Backend is healthy!"
else
  echo "   ❌ Backend health check failed!"
  echo "   Check logs: docker logs ethoscan-backend"
  exit 1
fi

# ============================================
# 9. Setup SSL with Caddy
# ============================================
echo ""
echo "🔐 Step 9: Setting up SSL..."

# Check if Caddyfile exists
if [ -f "Caddyfile" ]; then
  echo "   Caddyfile found. Caddy will automatically get SSL certificate."
  echo "   Make sure your domain points to this server's IP!"
else
  echo "   ⚠️  Caddyfile not found. Creating basic one..."
  cat > Caddyfile << EOF
yourdomain.com {
    reverse_proxy backend:8080
    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
        X-Frame-Options "DENY"
        X-Content-Type-Options "nosniff"
    }
}
EOF
  echo "   Please update Caddyfile with your actual domain!"
fi

# ============================================
# 10. Cleanup
# ============================================
echo ""
echo "🧹 Step 10: Cleaning up..."

docker system prune -f
echo "   Cleanup complete ✓"

# ============================================
# 11. Final Status
# ============================================
echo ""
echo "=========================================="
echo "✅ DEPLOYMENT COMPLETE!"
echo "=========================================="
echo ""
echo "📊 Services Status:"
docker-compose -f docker-compose.prod.yml ps
echo ""
echo "🔗 Access Points:"
echo "   Backend Health: http://localhost:8080/health"
echo "   (If using Caddy with domain: https://yourdomain.com/health)"
echo ""
echo "📝 Logs:"
echo "   Backend: docker logs -f ethoscan-backend"
echo "   Caddy: docker logs -f ethoscan-caddy"
echo ""
echo "🔧 Useful Commands:"
echo "   View logs: docker-compose -f docker-compose.prod.yml logs -f"
echo "   Restart: docker-compose -f docker-compose.prod.yml restart"
echo "   Stop: docker-compose -f docker-compose.prod.yml down"
echo "   Update: git pull && docker-compose -f docker-compose.prod.yml up -d --build"
echo ""
echo "⚠️  REMINDER: Update your .env file with real API keys!"
echo "=========================================="

# Create a quick reference file
cat > DEPLOYMENT_INFO.md << EOF
# EthoScan Deployment Info

**Deployed:** $(date)
**Location:** $PROJECT_DIR

## Quick Commands

```bash
# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Restart services
docker-compose -f docker-compose.prod.yml restart

# Update deployment
cd $PROJECT_DIR
git pull origin main
docker-compose -f docker-compose.prod.yml up -d --build

# Check health
curl http://localhost:8080/health
```

## Services
- Backend: http://localhost:8080
- Caddy: https://yourdomain.com (with SSL)
- Prometheus: http://localhost:9090 (if enabled)
- Grafana: http://localhost:3000 (if enabled)

## Environment Files
- .env: API keys and configuration
- service-account.json: Firebase credentials
- Caddyfile: SSL and reverse proxy config

## Monitoring
- Backend logs: docker logs ethoscan-backend
- System resources: htop, iotop
- Docker stats: docker stats
EOF

echo "Quick reference created: DEPLOYMENT_INFO.md"