# 🚀 EthoScan - AI-Powered Corporate Ethics Analysis

**Production-Ready Deployment | Multi-Cloud Architecture | Fast & Scalable**

---

## 🎯 **Quick Start (5 Minutes to Production)**

### **Option 1: Full Production Deployment**

```bash
# 1. Setup Firebase (15 minutes)
./setup-firebase.sh

# 2. Deploy Frontend to Firebase
./deploy-firebase.sh

# 3. Deploy Backend to Hetzner
./deploy-hetzner.sh
```

### **Option 2: Test Locally First**

```bash
# Terminal 1: Backend
python api_server.py

# Terminal 2: Frontend
cd frontend
npm run dev
```

Visit: http://localhost:3000

---

## 🏗️ **Architecture Overview**

```
┌─────────────────────────────────────────────────────────────┐
│                    CDN Layer (Firebase)                     │
│              Next.js Frontend + Global CDN                  │
└─────────────────────────────────────────────────────────────┘
                            ↓ HTTPS
┌─────────────────────────────────────────────────────────────┐
│                   API Gateway Layer                         │
│              Firebase Functions (Optional)                  │
└─────────────────────────────────────────────────────────────┘
                            ↓ HTTPS
┌─────────────────────────────────────────────────────────────┐
│                   Compute Layer (Hetzner)                   │
│         Flask Backend + Scraping + LLM Orchestration        │
└─────────────────────────────────────────────────────────────┘
                            ↓ Internal
┌─────────────────────────────────────────────────────────────┐
│                   Data Layer                                │
│        Firestore (Caching) + File System (Logs/Cache)       │
└─────────────────────────────────────────────────────────────┘
```

---

## 💰 **Cost Breakdown**

| Service | Monthly Cost | Notes |
|---------|--------------|-------|
| **Firebase Hosting** | $0 | Free tier (10GB storage) |
| **Firestore** | $0 | Free tier (1GB, 50k reads) |
| **Firebase Auth** | $0 | Free tier (50k users) |
| **Hetzner VPS** | ~€5-10 | Your existing VM |
| **Domain** | ~$1-2 | EthoScan.org (~$12/year) |
| **Total** | **~$6-12/month** | Production-ready! |

---

## 📁 **Project Structure**

```
EthoScan/
├── frontend/                    # Next.js Web App
│   ├── app/                    # App Router pages
│   ├── components/             # React components
│   ├── lib/                    # Utilities
│   └── out/                    # Firebase deployment
├── backend/                     # Production backend
│   ├── Dockerfile.prod         # Optimized container
│   └── server.py               # Flask API
├── functions/                   # Firebase Functions
│   └── main.py                 # Python Cloud Function
├── src/                         # Core business logic
│   ├── llm_service.py          # Groq integration
│   ├── scraper.py              # Web scraping
│   └── security.py             # Security layer
├── docker-compose.prod.yml     # Production orchestration
├── Caddyfile                    # SSL & reverse proxy
├── .github/workflows/          # CI/CD pipelines
│   └── deploy.yml
├── deploy-firebase.sh          # Frontend deployment
├── deploy-hetzner.sh           # Backend deployment
└── setup-firebase.sh           # Firebase setup wizard
```

---

## 🚀 **Deployment Guides**

### **Phase 1: Firebase Setup**

1. **Run Setup Wizard**
   ```bash
   ./setup-firebase.sh
   ```
   - Creates/links Firebase project
   - Initializes Hosting, Functions, Firestore
   - Generates security rules & indexes
   - Creates environment files

2. **Configure Environment**
   ```bash
   # Edit frontend/.env.local
   NEXT_PUBLIC_FIREBASE_API_KEY=your_key
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project
   
   # Edit .env
   GROQ_API_KEY=your_groq_key
   ```

3. **Deploy Frontend**
   ```bash
   ./deploy-firebase.sh
   # Or manually: cd frontend && firebase deploy --only hosting
   ```

### **Phase 2: Hetzner Backend**

1. **SSH into Hetzner VM**
   ```bash
   ssh root@your-hetzner-ip
   ```

2. **Run Deployment Script**
   ```bash
   # Copy files to server
   scp -r ./* root@your-hetzner-ip:/opt/ethoscan/
   
   # On server
   cd /opt/ethoscan
   chmod +x deploy-hetzner.sh
   sudo ./deploy-hetzner.sh
   ```

3. **Configure Environment**
   ```bash
   # Edit .env on server
   GROQ_API_KEY=your_production_key
   GROQ_API_KEY_2=your_backup_key
   ```

4. **Deploy**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d --build
   ```

### **Phase 3: Domain & SSL**

1. **Purchase Domain** (EthoScan.org ~$12/year)
   - Namecheap, Google Domains, or Cloudflare

2. **Configure DNS**
   ```
   Type: A
   Name: @
   Value: [Your Hetzner IP]
   TTL: Auto
   ```

3. **Update Caddyfile**
   ```caddy
   ethoscan.com {
       reverse_proxy backend:8080
       # SSL auto-configured!
   }
   ```

4. **Restart Caddy**
   ```bash
   docker-compose -f docker-compose.prod.yml restart caddy
   ```

---

## 🔄 **CI/CD Pipeline**

### **GitHub Actions Setup**

1. **Add Secrets to GitHub**
   ```
   FIREBASE_TOKEN        # firebase login:ci
   HETZNER_IP            # Your server IP
   HETZNER_USER          # root or username
   HETZNER_SSH_KEY       # Private key (base64)
   GROQ_API_KEY          # Production key
   GROQ_API_KEY_2        # Backup key
   ```

2. **Automatic Deployment**
   - Push to `main` branch
   - GitHub Actions automatically:
     - Runs tests
     - Deploys frontend to Firebase
     - Deploys backend to Hetzner
     - Sends Slack notification

---

## 📊 **Monitoring & Analytics**

### **Firebase Console**
- **Hosting**: Deployments, traffic, CDN stats
- **Analytics**: User behavior, page views
- **Crashlytics**: Error tracking
- **Performance**: Load times, API latency

### **Hetzner Monitoring**
```bash
# View logs
docker-compose -f docker-compose.prod.yml logs -f

# System resources
htop
iotop

# Docker stats
docker stats

# Health check
curl http://localhost:8080/health
```

### **Prometheus & Grafana** (Optional)
- Prometheus: http://your-server:9090
- Grafana: http://your-server:3000
- Default login: admin / admin123

---

## 🔧 **Troubleshooting**

### **Frontend Issues**
```bash
# Build fails
cd frontend
rm -rf node_modules .next
npm ci
npm run build

# Firebase deployment fails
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

# Health check fails
curl http://localhost:8080/health
```

### **API Issues**
```bash
# 404 errors
# Check backend URL in frontend/.env.local
NEXT_PUBLIC_API_URL=https://api.ethoscan.com

# 500 errors
# Check Groq API keys in .env
GROQ_API_KEY=your_key_here
```

---

## 🎯 **Performance Optimization**

### **Frontend**
- ✅ Static generation where possible
- ✅ CDN caching (Firebase)
- ✅ Code splitting (automatic)
- ✅ Image optimization

### **Backend**
- ✅ Gunicorn with 4 workers/4 threads
- ✅ Response caching (Firestore)
- ✅ LLM response caching (24h TTL)
- ✅ Fast scraping mode

### **Cost Optimization**
- ✅ Firebase free tier limits
- ✅ Aggressive caching
- ✅ Batch scraping requests
- ✅ Monitor API usage

---

## 📈 **Scaling Strategy**

### **Current Setup** (Handles ~1000 users/month)
- Firebase Hosting: Free tier
- Hetzner VM: 2 vCPU, 4GB RAM
- Firestore: Free tier

### **Scale Up** (Handles ~10k users/month)
- Firebase: Blaze plan (~$25/month)
- Hetzner: Upgrade to 4 vCPU, 8GB RAM
- Firestore: 10GB storage (~$12/month)

### **Scale Further** (Handles ~100k users/month)
- Load balancer: Multiple backend instances
- Redis cache: For LLM responses
- CDN: Cloudflare Enterprise
- Monitoring: Datadog/New Relic

---

## 🔐 **Security Checklist**

- [ ] Rotate all API keys for production
- [ ] Use Firebase Secrets Manager
- [ ] Enable HSTS in Caddyfile
- [ ] Set up firewall rules on Hetzner
- [ ] Configure Firestore security rules
- [ ] Enable 2FA on all accounts
- [ ] Regular security audits

---

## 🎓 **Learning Resources**

### **Technologies Used**
- **Next.js**: https://nextjs.org/docs
- **Firebase**: https://firebase.google.com/docs
- **Docker**: https://docs.docker.com/
- **Flask**: https://flask.palletsprojects.com/
- **Groq API**: https://groq.com/docs

### **Architecture Concepts**
- **Hybrid Cloud**: Combining multiple cloud providers
- **CI/CD**: Automated testing and deployment
- **Containerization**: Docker for consistent environments
- **Serverless**: Firebase Functions for scalability

---

## 📞 **Support**

For issues or questions:
1. Check this README first
2. Review PRODUCTION_DEPLOYMENT.md
3. Check GitHub Issues
4. Contact: your-email@example.com

---

## 🎉 **You're Live!**

Once deployed, you'll have:
- ✅ Custom domain (ethoscan.com)
- ✅ SSL certificate (automatic)
- ✅ Global CDN (Firebase)
- ✅ Production backend (Hetzner)
- ✅ CI/CD pipeline (GitHub Actions)
- ✅ Monitoring & analytics

**Total setup time**: ~45-60 minutes  
**Monthly cost**: ~$6-12  
**Result**: Professional, scalable, production-ready app! 🚀

---

**Built with ❤️ for ethical business intelligence**