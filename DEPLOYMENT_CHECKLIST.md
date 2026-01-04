# 🚀 EthoScan Production Deployment Checklist

**Status: Ready for Deployment** ✅  
**Estimated Time: 45-60 minutes**  
**Cost: ~$6-12/month**

---

## 📋 **Pre-Deployment Checklist**

### ✅ **What You Have**
- [x] Working Next.js frontend (local dev)
- [x] Working Python backend (local API)
- [x] Firebase project (existing)
- [x] GitHub repository (existing)
- [x] Hetzner VPS (existing, Docker-ready)
- [x] All deployment scripts created

### 📦 **What You Need**
- [ ] **API Keys** (new production keys)
  - [ ] Groq API Key (primary)
  - [ ] Groq API Key 2 (backup)
  - [ ] Firebase config values

- [ ] **Domain** (optional but recommended)
  - [ ] Purchase EthoScan.org (~$12/year)
  - [ ] Or use Firebase subdomain (free)

- [ ] **Service Account**
  - [ ] Download from Firebase Console
  - [ ] Save as `service-account.json`

---

## 🎯 **Step-by-Step Deployment**

### **Phase 1: Firebase Setup (15 min)**

```bash
# 1. Run Firebase setup wizard
./setup-firebase.sh

# 2. Fill in environment files
# Edit: frontend/.env.local
# Edit: .env

# 3. Download service account
# From Firebase Console > Settings > Service Accounts
# Save as: service-account.json
```

**Firebase Console Actions:**
1. ✅ Enable Authentication (Google Sign-in)
2. ✅ Create Firestore Database (production mode)
3. ✅ Get Firebase config (web app setup)
4. ✅ Generate service account key

### **Phase 2: Deploy Frontend (5 min)**

```bash
# Option A: Automated script
./deploy-firebase.sh

# Option B: Manual
cd frontend
npm run build
firebase deploy --only hosting
```

**Verify:**
```bash
# Check deployment
firebase open hosting:site

# Or visit: https://your-project.web.app
```

### **Phase 3: Deploy Backend to Hetzner (20 min)**

```bash
# 1. Copy files to server
scp -r ./* root@your-hetzner-ip:/opt/ethoscan/

# 2. SSH into server
ssh root@your-hetzner-ip

# 3. Run deployment script
cd /opt/ethoscan
chmod +x deploy-hetzner.sh
sudo ./deploy-hetzner.sh

# 4. Configure environment
nano .env
# Add: GROQ_API_KEY, GROQ_API_KEY_2

# 5. Deploy
docker-compose -f docker-compose.prod.yml up -d --build
```

**Verify:**
```bash
# Check containers
docker-compose -f docker-compose.prod.yml ps

# Check logs
docker logs -f ethoscan-backend

# Health check
curl http://localhost:8080/health
```

### **Phase 4: Domain & SSL (10 min)**

```bash
# 1. Purchase domain (if needed)
# Namecheap, Google Domains, or Cloudflare

# 2. Configure DNS
# Add A record: your-domain.com → Hetzner IP

# 3. Update Caddyfile
nano Caddyfile
# Replace: ethoscan.yourdomain.com

# 4. Restart Caddy
docker-compose -f docker-compose.prod.yml restart caddy

# 5. Wait for SSL (1-2 minutes)
# Caddy automatically gets Let's Encrypt certificate
```

**DNS Configuration:**
```
Type: A
Name: @
Value: [Your Hetzner IP]
TTL: Auto

Type: CNAME (optional)
Name: www
Value: your-domain.com
TTL: Auto
```

### **Phase 5: CI/CD Setup (5 min)**

```bash
# 1. Add GitHub Secrets
# Go to: GitHub > Your Repo > Settings > Secrets and variables > Actions

# Add these secrets:
FIREBASE_TOKEN=$(firebase login:ci)
HETZNER_IP=your-server-ip
HETZNER_USER=root
HETZNER_SSH_KEY=$(cat ~/.ssh/id_rsa | base64)
GROQ_API_KEY=your-key
GROQ_API_KEY_2=your-key-2

# 2. Test deployment
git push origin main
# Watch: GitHub > Actions tab

# 3. Verify
# Frontend should auto-deploy to Firebase
# Backend should auto-deploy to Hetzner
```

---

## 🧪 **Testing Checklist**

### **Frontend Tests**
- [ ] Homepage loads (https://your-project.web.app)
- [ ] Search bar works
- [ ] Company pages load
- [ ] Analysis runs successfully
- [ ] 3D visuals render
- [ ] Mobile responsive

### **Backend Tests**
- [ ] Health endpoint: `curl https://api.yourdomain.com/health`
- [ ] Analysis endpoint works
- [ ] CORS configured correctly
- [ ] Rate limiting active
- [ ] Error handling works

### **Integration Tests**
- [ ] Full flow: Search → Analyze → Display
- [ ] Cache working (second load faster)
- [ ] Auth working (if configured)
- [ ] Mobile app works

---

## 📊 **Monitoring Setup**

### **Firebase Console**
- **Hosting**: Deployments, traffic, CDN
- **Analytics**: User behavior
- **Crashlytics**: Errors
- **Performance**: Load times

### **Hetzner Monitoring**
```bash
# Real-time logs
docker-compose -f docker-compose.prod.yml logs -f

# System resources
htop
iotop

# Docker stats
docker stats

# Health check (add to cron)
*/5 * * * * curl -f http://localhost:8080/health || echo "Backend down!" | mail -s "Alert" you@email.com
```

### **Optional: Prometheus + Grafana**
```bash
# Already in docker-compose.prod.yml
# Access at:
# Prometheus: http://your-server:9090
# Grafana: http://your-server:3000
# Login: admin / admin123
```

---

## 💰 **Cost Optimization**

### **Current Setup (Free Tier)**
- Firebase Hosting: 10GB storage, 360MB transfer
- Firestore: 1GB storage, 50k reads/day
- Firebase Auth: 50k monthly active users
- Hetzner: Your existing VM

### **When to Scale**
**Scale to Blaze Plan ($25/month) when:**
- > 50k monthly active users
- > 1GB storage needed
- > 50k Firestore reads/day

**Upgrade Hetzner when:**
- CPU usage > 80% consistently
- Memory usage > 80%
- Response time > 2 seconds

**Add Redis when:**
- LLM API costs increase
- Need sub-100ms response times

---

## 🔐 **Security Checklist**

### **Pre-Production**
- [ ] Rotate all API keys
- [ ] Use production keys (not dev)
- [ ] Enable 2FA on all accounts
- [ ] Configure Firestore rules
- [ ] Set up firewall on Hetzner
- [ ] Enable HSTS in Caddyfile

### **Post-Production**
- [ ] Monitor for suspicious activity
- [ ] Set up error alerts
- [ ] Regular security audits
- [ ] Backup service account
- [ ] Rotate keys quarterly

---

## 🎯 **Go-Live Commands**

### **One-Command Deployment**
```bash
# Create this script: deploy-all.sh
#!/bin/bash
echo "🚀 Deploying EthoScan to Production..."

# Frontend
echo "Deploying frontend..."
cd frontend
npm run build
firebase deploy --only hosting
cd ..

# Backend
echo "Deploying backend..."
ssh root@$HETZNER_IP "cd /opt/ethoscan && git pull && docker-compose -f docker-compose.prod.yml up -d --build"

echo "✅ Deployment complete!"
echo "Frontend: https://your-project.web.app"
echo "Backend: https://api.yourdomain.com"
```

### **Quick Status Check**
```bash
# Frontend status
firebase hosting:channel:list

# Backend status
ssh root@$HETZNER_IP "docker-compose -f docker-compose.prod.yml ps"

# Health check
curl https://api.yourdomain.com/health
```

---

## 🆘 **Troubleshooting**

### **Frontend Issues**
```bash
# Build fails
rm -rf frontend/node_modules frontend/.next
cd frontend && npm ci && npm run build

# Deployment fails
firebase login --reauth
firebase projects:list
```

### **Backend Issues**
```bash
# Container won't start
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml up -d

# Check logs
docker logs ethoscan-backend
```

### **Domain Issues**
```bash
# DNS not propagating
# Check: https://dnschecker.org/
# Wait: 5-10 minutes

# SSL not working
# Check Caddy logs: docker logs ethoscan-caddy
# Ensure DNS points to Hetzner IP
```

---

## 📈 **Success Metrics**

### **Deployment Success =**
- ✅ Frontend accessible at custom domain
- ✅ Backend health check passes
- ✅ Analysis completes successfully
- ✅ CI/CD pipeline working
- ✅ SSL certificate active
- ✅ Monitoring in place

### **Performance Targets**
- **Frontend load**: < 2 seconds
- **API response**: < 5 seconds
- **Analysis time**: < 30 seconds
- **Uptime**: > 99%

---

## 🎉 **You're Ready!**

**Next Actions:**
1. Run `./setup-firebase.sh`
2. Fill in API keys
3. Run `./deploy-firebase.sh`
4. Run `./deploy-hetzner.sh`
5. Configure domain (optional)
6. Test everything
7. Celebrate! 🎊

**Need Help?**
- Check: PRODUCTION_DEPLOYMENT.md
- Check: README.md
- Check: GitHub Issues

**Estimated Total Time**: 45-60 minutes  
**Total Cost**: $6-12/month  
**Result**: Production-ready EthoScan! 🚀

---

**Good luck with your deployment!** 🚀✨