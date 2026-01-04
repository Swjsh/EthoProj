# 🚀 EthoScan Production Deployment Guide

**Target Domain:** EthoScan.com (or EthoScan.org)  
**Architecture:** Hybrid Cloud (GCP Firebase + Hetzner VPS)  
**Goal:** Fast, Professional, Cost-Effective Production Setup

---

## 📊 **Current Status & Architecture**

### ✅ What You Already Have:
- [x] Working Next.js frontend (local dev)
- [x] Working Python backend (local API server)
- [x] Firebase project (existing)
- [x] GitHub repository (existing)
- [x] Hetzner VPS (existing, running Docker)
- [x] Docker Compose configuration
- [x] Core business logic (scraping, LLM, analysis)

### 🎯 What We'll Build:
- [ ] Firebase Hosting for frontend (global CDN, SSL)
- [ ] Firestore for data caching & user history
- [ ] Firebase Auth for authentication
- [ ] Hetzner backend deployment (containerized)
- [ ] CI/CD pipeline with GitHub Actions
- [ ] Custom domain with SSL
- [ ] Production monitoring & logging

---

## 💰 **Cost Breakdown**

| Service | Monthly Cost | Notes |
|---------|--------------|-------|
| **Firebase Hosting** | $0 | Free tier (10GB storage, 360MB data transfer) |
| **Firestore** | $0 | Free tier (1GB storage, 50k reads/day) |
| **Firebase Auth** | $0 | Free tier (50k monthly active users) |
| **Hetzner VPS** | ~€5-10 | Your existing VM |
| **Domain** | ~$1-2 | EthoScan.org (~$12/year) |
| **Total** | **~$6-12/month** | Production-ready setup |

---

## 🎯 **Phase 1: Firebase Setup (15 minutes)**

### Step 1.1: Install Firebase CLI & Initialize

```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Login to Firebase
firebase login

# Navigate to project
cd c:/Users/jackw/Desktop/EthoScan

# Initialize Firebase (select these options)
firebase init

# Select:
☑️ Hosting
☑️ Functions  
☑️ Firestore

# Configuration:
? Project: [Select your existing Firebase project]
? Public directory: frontend/out
? Configure as SPA: No
? GitHub deploys: Yes (if you have GitHub repo)
? Language for Functions: Python
? Function name: analyze_company
? Region: us-central1
```

### Step 1.2: Update Firebase Configuration

Create optimized `firebase.json`:

```json
{
  "hosting": {
    "public": "frontend/out",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**",
      "**/*.md"
    ],
    "rewrites": [
      {
        "source": "/api/analyze/**",
        "function": "analyze_company"
      },
      {
        "source": "/api/**",
        "function": "analyze_company"
      },
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "/**",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "public, max-age=31536000, immutable"
          }
        ]
      },
      {
        "source": "/api/**",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "no-store, max-age=0"
          }
        ]
      }
    ]
  },
  "functions": [
    {
      "source": "functions",
      "codebase": "default",
      "ignore": [
        "venv",
        ".git",
        "firebase-debug.log",
        "firebase-debug.*.log",
        "**/node_modules/**"
      ],
      "runtime": "python311",
      "timeout": "300s",
      "memory": "1GB"
    }
  ],
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
}
```

### Step 1.3: Update Next.js Config for Production

Update `frontend/next.config.ts`:

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // Critical for Firebase Functions
  distDir: "out", // Output directory for static export
  
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        // In production, this will be your Hetzner backend
        destination: process.env.BACKEND_URL || 'http://localhost:8080/:path*',
      },
    ]
  },
  
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://unpkg.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https: blob:",
              "font-src 'self' https://fonts.gstatic.com",
              "connect-src 'self' https://prod.spline.design https://*.spline.design https://unpkg.com https://www.gstatic.com wss://*.spline.design",
              "worker-src 'self' blob:",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
        ],
      },
    ];
  },

  poweredByHeader: false,
  
  // Optimize for production
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
};

export default nextConfig;
```

### Step 1.4: Build Frontend for Production

```bash
cd frontend

# Install dependencies
npm ci

# Build the application
npm run build

# This creates the 'out' directory for Firebase
# Also creates '.next/standalone' for server-side rendering

# Test the build locally
npm start
```

---

## 🔧 **Phase 2: Hetzner Backend Deployment (20 minutes)**

### Step 2.1: Prepare Hetzner VM

SSH into your Hetzner VM and run:

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker & Docker Compose
sudo apt install -y docker.io docker-compose

# Add user to docker group
sudo usermod -aG docker $USER

# Start Docker service
sudo systemctl enable docker
sudo systemctl start docker

# Verify installation
docker --version
docker-compose --version
```

### Step 2.2: Create Production Backend Dockerfile

Create `backend/Dockerfile.prod`:

```dockerfile
# Use slim python image for efficiency
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install additional production dependencies
RUN pip install gunicorn firebase-admin

# Copy backend server
COPY server.py .

# Copy core logic from src
COPY src/ ./src/

# Create non-root user for security
RUN useradd -m appuser && chown -R appuser:appuser /app
USER appuser

# Expose port
EXPOSE 8080

# Run with Gunicorn (Optimized for I/O bound tasks)
CMD ["gunicorn", "--bind", "0.0.0.0:8080", "--workers", "4", "--threads", "4", "--timeout", "120", "--access-logfile", "-", "--error-logfile", "-", "server:app"]
```

### Step 2.3: Create Docker Compose for Production

Create `docker-compose.prod.yml` on your Hetzner VM:

```yaml
version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: backend/Dockerfile.prod
    container_name: ethoscan-backend
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      - PORT=8080
      - GROQ_API_KEY=${GROQ_API_KEY}
      - GROQ_API_KEY_2=${GROQ_API_KEY_2}
      - GOOGLE_APPLICATION_CREDENTIALS=/app/service-account.json
    volumes:
      - ./service-account.json:/app/service-account.json:ro
      - ./logs:/app/logs
      - ./vault:/app/vault
    networks:
      - ethoscan-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # Optional: Add Caddy for SSL termination and reverse proxy
  caddy:
    image: caddy:alpine
    container_name: ethoscan-caddy
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile
      - caddy_data:/data
      - caddy_config:/config
    depends_on:
      - backend
    networks:
      - ethoscan-network

networks:
  ethoscan-network:
    driver: bridge

volumes:
  caddy_data:
  caddy_config:
```

### Step 2.4: Create Caddyfile for SSL

On your Hetzner VM, create `Caddyfile`:

```caddy
ethoscan.yourdomain.com {
    reverse_proxy backend:8080
    
    # Security headers
    header {
        X-Frame-Options "DENY"
        X-Content-Type-Options "nosniff"
        X-XSS-Protection "1; mode=block"
        Referrer-Policy "strict-origin-when-cross-origin"
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
    }
    
    # Logging
    log {
        output file /var/log/caddy/access.log
    }
}
```

### Step 2.5: Deploy Backend

```bash
# On your Hetzner VM
cd /opt/ethoscan  # or your preferred directory

# Copy your source files
# Option 1: Git clone
git clone https://github.com/yourusername/ethoscan.git
cd ethoscan

# Option 2: SCP transfer from local
# scp -r c:/Users/jackw/Desktop/EthoScan/* user@hetzner-ip:/opt/ethoscan/

# Create environment file
echo "GROQ_API_KEY=your-key-here" > .env
echo "GROQ_API_KEY_2=your-key-2-here" >> .env

# Make sure service account exists
# Download from Firebase Console > Project Settings > Service Accounts
# Save as service-account.json in the project root

# Build and run
docker-compose -f docker-compose.prod.yml up -d --build

# Check logs
docker logs -f ethoscan-backend

# Test health endpoint
curl http://localhost:8080/health
```

---

## 🔄 **Phase 3: CI/CD Pipeline (GitHub Actions)**

### Step 3.1: Create GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy EthoScan to Production

on:
  push:
    branches: [ main ]
  workflow_dispatch:

env:
  FIREBASE_PROJECT_ID: your-firebase-project-id
  HETZNER_IP: your-hetzner-ip

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Test Frontend
        run: |
          cd frontend
          npm ci
          npm run build
          
      - name: Test Python
        run: |
          pip install -r requirements.txt
          python -m pytest tests/

  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Build Frontend
        run: |
          cd frontend
          npm ci
          npm run build
          
      - name: Setup Firebase Tools
        run: npm install -g firebase-tools
          
      - name: Deploy to Firebase Hosting
        uses: w9jds/firebase-action@master
        with:
          args: deploy --only hosting
        env:
          FIREBASE_TOKEN: ${{ secrets.FIREBASE_TOKEN }}
          PROJECT_ID: ${{ env.FIREBASE_PROJECT_ID }}

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Hetzner
        uses: appleboy/ssh-action@master
        with:
          host: ${{ env.HETZNER_IP }}
          username: ${{ secrets.HETZNER_USER }}
          key: ${{ secrets.HETZNER_SSH_KEY }}
          script: |
            cd /opt/ethoscan
            git pull origin main
            docker-compose -f docker-compose.prod.yml down
            docker-compose -f docker-compose.prod.yml up -d --build
            docker system prune -f

  notify:
    needs: [deploy-frontend, deploy-backend]
    runs-on: ubuntu-latest
    steps:
      - name: Notify Success
        uses: 8398a7/action-slack@v3
        with:
          status: success
          text: '🚀 EthoScan deployed to production!'
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }}
```

### Step 3.2: Add GitHub Secrets

In your GitHub repository, add these secrets:

```
FIREBASE_TOKEN          # Get from: firebase login:ci
HETZNER_IP              # Your server IP
HETZNER_USER            # SSH username (usually root)
HETZNER_SSH_KEY         # Private SSH key (base64 encoded)
SLACK_WEBHOOK           # Optional: for notifications
```

---

## 🌐 **Phase 4: Domain & SSL (10 minutes)**

### Step 4.1: Purchase Domain

```bash
# Check availability
whois ethoscan.org

# Purchase from:
# - Namecheap (~$10/year)
# - Google Domains (~$12/year)
# - Cloudflare Registrar (~$8/year)
```

### Step 4.2: Configure DNS

**For Firebase Hosting:**
```
Type: A
Name: @
Value: 76.76.21.21  (Firebase IP)
TTL: Auto

Type: CNAME
Name: www
Value: ethoscan.firebaseapp.com
TTL: Auto
```

**For Hetzner Backend (if using custom domain):**
```
Type: A
Name: api
Value: [Your Hetzner IP]
TTL: Auto
```

### Step 4.3: Configure Firebase Hosting Domain

```bash
# Add custom domain to Firebase
firebase hosting:sites:create ethoscan

# Connect your domain
firebase hosting:domain:connect ethoscan.com

# Firebase will provide DNS verification records
# Add these to your DNS provider
```

### Step 4.4: SSL Certificates

**Firebase Hosting:** Automatic (Let's Encrypt)  
**Hetzner with Caddy:** Automatic (Let's Encrypt)  
**Manual setup:** Use Certbot

```bash
# If not using Caddy, install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d api.ethoscan.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

---

## 📊 **Phase 5: Monitoring & Analytics (5 minutes)**

### Step 5.1: Firebase Analytics

```bash
# Enable Firebase Analytics in your project
# Add to frontend:

# In your main layout or app component:
<script>
  // Firebase Analytics is automatically enabled when you initialize Firebase
  // Just make sure you have the config in .env.local
</script>
```

### Step 5.2: Hetzner Monitoring

```bash
# Install monitoring tools
sudo apt install htop iotop

# Set up log rotation
sudo nano /etc/logrotate.d/ethoscan
```

Add:
```
/opt/ethoscan/logs/*.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    notifempty
}
```

### Step 5.3: Health Check Endpoint

Your backend already has `/health` endpoint. Monitor it:

```bash
# Add to crontab for uptime monitoring
crontab -e

# Add this line (checks every 5 minutes)
*/5 * * * * curl -f http://localhost:8080/health || echo "Backend down!" | mail -s "EthoScan Alert" your-email@example.com
```

---

## 🚀 **Phase 6: Go Live Checklist**

### Pre-Deployment:
- [ ] All tests passing
- [ ] API keys are production keys (new ones)
- [ ] Firebase project is on Blaze plan (if needed for Cloud Functions)
- [ ] Hetzner VM has 4GB+ RAM for scraping
- [ ] Domain purchased and DNS configured
- [ ] GitHub secrets configured
- [ ] Service account file on Hetzner

### Deployment:
- [ ] Run `npm run build` locally to verify
- [ ] Deploy frontend: `firebase deploy --only hosting`
- [ ] Deploy backend: Push to GitHub (triggers CI/CD)
- [ ] Verify backend health: `curl https://api.ethoscan.com/health`
- [ ] Test full flow: Search company → Get analysis

### Post-Deployment:
- [ ] Check Firebase Console for errors
- [ ] Monitor Hetzner logs: `docker logs -f ethoscan-backend`
- [ ] Test on mobile devices
- [ ] Verify SSL certificates
- [ ] Set up error tracking (Sentry optional)

---

## 🎯 **Quick Start Commands**

### Local Testing:
```bash
# Terminal 1: Backend
cd c:/Users/jackw/Desktop/EthoScan
python api_server.py

# Terminal 2: Frontend
cd frontend
npm run dev
```

### Production Deployment:
```bash
# 1. Build frontend
cd frontend
npm run build

# 2. Deploy to Firebase
firebase deploy --only hosting

# 3. Deploy backend (via GitHub or manual)
# Option A: GitHub (automatic)
git push origin main

# Option B: Manual SSH
ssh root@your-hetzner-ip
cd /opt/ethoscan
git pull
docker-compose -f docker-compose.prod.yml up -d --build
```

---

## 📈 **Performance Optimization**

### Frontend:
- ✅ Static generation where possible
- ✅ Image optimization (Next.js Image component)
- ✅ Code splitting (automatic)
- ✅ CDN caching (Firebase)

### Backend:
- ✅ Gunicorn with 4 workers/4 threads
- ✅ Response caching (Firestore)
- ✅ LLM response caching (24h TTL)
- ✅ Scraping optimization (fast mode)

### Cost Optimization:
- ✅ Use Firebase free tier limits
- ✅ Cache aggressively
- ✅ Batch scraping requests
- ✅ Monitor API usage

---

## 🆘 **Troubleshooting**

### Frontend not connecting to backend:
```bash
# Check NEXT_PUBLIC_API_URL in frontend
# Should point to your Hetzner IP or domain
# Example: NEXT_PUBLIC_API_URL=https://api.ethoscan.com
```

### Firebase deployment fails:
```bash
# Check Firebase CLI version
firebase --version

# Login again
firebase login --reauth

# Check project selection
firebase projects:list
```

### Backend not responding:
```bash
# Check if container is running
docker ps

# Check logs
docker logs ethoscan-backend

# Test health endpoint
curl http://localhost:8080/health

# Restart if needed
docker-compose -f docker-compose.prod.yml restart
```

---

## 🎉 **You're Live!**

Once deployed, your setup will be:

✅ **Professional**: Custom domain, SSL, CDN  
✅ **Fast**: Global CDN, optimized backend  
✅ **Scalable**: Containerized, serverless frontend  
✅ **Cost-effective**: ~$10/month total  
✅ **Showcase-worthy**: Multi-cloud architecture  

**Your URL:** https://ethoscan.org (or .com)

**Next Steps:**
1. Share with users
2. Monitor analytics
3. Add features based on feedback
4. Consider scaling backend if needed

---

**Need help?** Check the Firebase docs, Docker docs, or reach out!

**Estimated time to complete:** 45-60 minutes  
**Difficulty:** Medium (with this guide!)  
**Result:** Production-ready EthoScan deployment 🚀