# 🚀 EthoScan Quick Start Guide

**Get EthoScan.com live in 60 minutes with GCP + Hetzner!**

---

## 🎯 **What You're Building**

**Architecture:**
- **Frontend**: Next.js on Firebase Hosting (Global CDN, SSL)
- **Backend**: Python Flask on Hetzner VPS (Docker)
- **Database**: Firestore (Caching & User Data)
- **CI/CD**: GitHub Actions (Automated)
- **Domain**: Custom domain with SSL

**Cost:** ~$6-12/month  
**Time:** 45-60 minutes  
**Result:** Production-ready, scalable, professional

---

## 📋 **3-Step Deployment**

### **Step 1: Firebase Setup (15 min)**

```bash
# Run the setup wizard
./setup-firebase.sh

# What it does:
# ✅ Creates/links Firebase project
# ✅ Initializes Hosting, Functions, Firestore
# ✅ Generates security rules & indexes
# ✅ Creates environment files
```

**Manual Configuration Needed:**
1. **Firebase Console** → Authentication → Enable Google Sign-in
2. **Firebase Console** → Firestore → Create Database (Production)
3. **Firebase Console** → Project Settings → Get Web Config
4. **Firebase Console** → Service Accounts → Generate Private Key

**Fill in these files:**
```bash
# frontend/.env.local
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project
# ... (from Firebase console)

# .env
GROQ_API_KEY=your_groq_key
GROQ_API_KEY_2=your_backup_key
```

### **Step 2: Deploy Frontend (5 min)**

```bash
# Option A: Automated
./deploy-firebase.sh

# Option B: Manual
cd frontend
npm run build
firebase deploy --only hosting

# Verify: https://your-project.web.app
```

### **Step 3: Deploy Backend (20 min)**

```bash
# On your local machine
scp -r ./* root@your-hetzner-ip:/opt/ethoscan/

# On Hetzner VM
ssh root@your-hetzner-ip
cd /opt/ethoscan
sudo ./deploy-hetzner.sh

# Fill in .env on server
nano .env
# Add GROQ_API_KEY values

# Deploy
docker-compose -f docker-compose.prod.yml up -d --build

# Verify
curl http://localhost:8080/health
```

---

## 🌐 **Domain & SSL (10 min)**

```bash
# 1. Purchase domain (EthoScan.org ~$12/year)
# 2. Configure DNS:
#    Type: A, Name: @, Value: [Hetzner IP]

# 3. Update Caddyfile
nano Caddyfile
# Replace: ethoscan.yourdomain.com

# 4. Restart
docker-compose -f docker-compose.prod.yml restart caddy

# 5. Wait 1-2 min for SSL
# Caddy automatically gets Let's Encrypt cert
```

---

## 🔄 **CI/CD Setup (5 min)**

```bash
# Add GitHub Secrets:
# Settings → Secrets and variables → Actions

FIREBASE_TOKEN=$(firebase login:ci)
HETZNER_IP=your-server-ip
HETZNER_USER=root
HETZNER_SSH_KEY=$(cat ~/.ssh/id_rsa | base64)
GROQ_API_KEY=your-key
GROQ_API_KEY_2=your-key-2

# Push to main triggers auto-deploy
git push origin main
```

---

## ✅ **Verification Checklist**

### **Frontend**
- [ ] Homepage loads: `https://your-project.web.app`
- [ ] Search works
- [ ] Company pages load
- [ ] Analysis runs
- [ ] 3D visuals render

### **Backend**
- [ ] Health check: `curl https://api.yourdomain.com/health`
- [ ] Analysis endpoint works
- [ ] CORS configured
- [ ] Rate limiting active

### **Integration**
- [ ] Full flow: Search → Analyze → Display
- [ ] Cache working (2nd load faster)
- [ ] Mobile responsive
- [ ] SSL certificate active

---

## 📊 **Monitoring**

### **Firebase Console**
- Hosting → Deployments & Traffic
- Analytics → User Behavior
- Crashlytics → Errors

### **Hetzner Commands**
```bash
# Logs
docker-compose -f docker-compose.prod.yml logs -f

# Resources
htop
docker stats

# Health (add to cron)
*/5 * * * * curl -f http://localhost:8080/health
```

---

## 💰 **Cost Optimization**

**Current (Free Tier):**
- Firebase: 10GB storage, 50k reads/day
- Hetzner: Your existing VM
- **Total: $6-12/month**

**When to Scale:**
- > 50k users → Blaze Plan ($25/mo)
- > 80% CPU → Upgrade Hetzner
- High API costs → Add Redis cache

---

## 🆘 **Troubleshooting**

### **Frontend fails**
```bash
rm -rf frontend/node_modules frontend/.next
cd frontend && npm ci && npm run build
```

### **Backend fails**
```bash
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml up -d
```

### **Domain/SSL issues**
```bash
# Check DNS propagation
# https://dnschecker.org/

# Check Caddy logs
docker logs ethoscan-caddy
```

---

## 🎉 **You're Live!**

**What you have:**
- ✅ Custom domain (ethoscan.com)
- ✅ SSL certificate (automatic)
- ✅ Global CDN (Firebase)
- ✅ Production backend (Hetzner)
- ✅ CI/CD pipeline (GitHub Actions)
- ✅ Monitoring & analytics

**Next steps:**
1. Share with users
2. Monitor analytics
3. Add features based on feedback
4. Scale as needed

---

## 📚 **Reference Files**

| File | Purpose |
|------|---------|
| `README.md` | Full documentation |
| `PRODUCTION_DEPLOYMENT.md` | Detailed guide |
| `DEPLOYMENT_CHECKLIST.md` | Step-by-step checklist |
| `setup-firebase.sh` | Firebase setup wizard |
| `deploy-firebase.sh` | Frontend deployment |
| `deploy-hetzner.sh` | Backend deployment |
| `.github/workflows/deploy.yml` | CI/CD pipeline |

---

## 🚀 **Start Now**

```bash
# 1. Check you have everything
ls -la setup-firebase.sh deploy-firebase.sh deploy-hetzner.sh

# 2. Run setup
./setup-firebase.sh

# 3. Follow the prompts
# 4. Deploy!
# 5. Celebrate! 🎊
```

**Time to production: 60 minutes**  
**Monthly cost: $6-12**  
**Result: Professional EthoScan.com** 🚀

---

**Ready? Let's deploy!** 🎯