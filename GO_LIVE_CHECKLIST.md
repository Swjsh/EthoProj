# 🚀 EthoScan Go-Live Checklist

This checklist ensures EthoScan is ready for public deployment with a focus on security, stability, and performance.

## 1. 🏗️ Architecture Consolidation (HETZNER VPS)
- [x] **Containerize Backend**: Created `backend/Dockerfile` using Gunicorn + Flask to run the scraper/LLM service.
- [x] **Containerize Frontend**: Created `frontend/Dockerfile` using Next.js Standalone mode for efficient serving.
- [x] **Orchestration**: Created `docker-compose.yml` to run both services + internal networking.
- [ ] **Reverse Proxy**: On the server, ensure Nginx/Caddy proxies port 80 -> 3000 (frontend) and `/api` -> 8080 (backend).

## 2. 🛡️ Security Hardening
- [ ] **Rotate API Keys**: Since keys for Groq, Anthropic, and Tavily were present in `.env` files during development, generate new ones for production.
- [ ] **Set Environment Secrets**: Use `firebase functions:secrets:set GROQ_API_KEY=...` to securely store keys for Cloud Functions. **Do not use `.env` files in production.**
- [ ] **Final Rules Review**: Verify `firestore.rules` one last time to ensure no debugging "allow" statements remain.
- [ ] **CSP Review**: Audit `next.config.ts` Content Security Policy. If possible, replace `'unsafe-inline'` with nonces if your deployment supports it.

## 3. 📦 Build & Deployment
- [ ] **Run Clean Build**: Execute `npm run build` in `frontend` and ensure no lint errors or warnings.
- [ ] **Test Static Export**: If using `public: "frontend/out"`, run `next build` with `output: 'export'` in `next.config.ts`.
- [ ] **Verify Spline Assets**: Ensure all `.splinecode` files in `public/` are accessible in the production build.

## 4. 📈 Monitoring & Stability
- [ ] **Enable Vercel/Firebase Analytics**: Verify that the tracking IDs are correctly set in production env.
- [ ] **Check Error Logging**: Ensure `logging.error` in Python and `console.error` in TypeScript capture enough context for debugging without leaking PII.

## 5. ✅ Final Verification
- [ ] **End-to-End Test**: Perform a full analysis of a known company (e.g., "Patagonia") on the production staging URL.
- [ ] **Auth Verification**: Ensure guest users are restricted as intended and Google Sign-In works flawlessly.
