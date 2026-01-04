$env:NODE_OPTIONS="--max-old-space-size=4096"
npm run dev 2>&1 | Tee-Object -FilePath "../logs/frontend-debug.log"