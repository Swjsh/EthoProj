#!/bin/bash

# ============================================
# EthoScan Firebase Deployment Script
# Deploys frontend to Firebase Hosting
# ============================================

set -e

echo "🚀 Starting Firebase Deployment..."

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
  echo "❌ Firebase CLI not found. Installing..."
  npm install -g firebase-tools
fi

# Check if logged in
if ! firebase projects:list > /dev/null 2>&1; then
  echo "⚠️  Not logged into Firebase. Logging in..."
  firebase login
fi

# Navigate to frontend directory
cd frontend

echo "📦 Step 1: Installing dependencies..."
npm ci

echo "🏗️ Step 2: Building Next.js app..."
# Set production environment
export NODE_ENV=production
export NEXT_PUBLIC_API_URL=https://api.ethoscan.com

# Build the app
npm run build

echo "📁 Step 3: Checking build output..."
if [ ! -d "out" ]; then
  echo "⚠️  'out' directory not found. Creating static export..."
  # For Next.js static export, we need to ensure output: 'export' is set
  # The build should have created this if configured correctly
  echo "Please ensure next.config.ts has output: 'standalone' or 'export'"
  exit 1
fi

echo "✅ Build successful! Directory structure:"
ls -la out/

echo ""
echo "🔐 Step 4: Firebase deployment options..."

# Show available projects
echo "Available Firebase projects:"
firebase projects:list

echo ""
echo "Please select your Firebase project:"
read -p "Enter project ID: " FIREBASE_PROJECT_ID

if [ -z "$FIREBASE_PROJECT_ID" ]; then
  echo "❌ Project ID required!"
  exit 1
fi

echo ""
echo "📋 Deployment Summary:"
echo "   Project: $FIREBASE_PROJECT_ID"
echo "   Directory: frontend/out"
echo "   Target: Firebase Hosting"

read -p "Continue with deployment? (y/n): " confirm
if [[ $confirm != "y" && $confirm != "Y" ]]; then
  echo "Deployment cancelled."
  exit 0
fi

echo ""
echo "🚀 Step 5: Deploying to Firebase Hosting..."

# Deploy only hosting (faster)
firebase deploy --only hosting --project $FIREBASE_PROJECT_ID

if [ $? -eq 0 ]; then
  echo ""
  echo "=========================================="
  echo "✅ DEPLOYMENT SUCCESSFUL!"
  echo "=========================================="
  echo ""
  echo "🌐 Your app is live at:"
  echo "   https://$FIREBASE_PROJECT_ID.web.app"
  echo ""
  echo "To add a custom domain:"
  echo "   firebase hosting:sites:create yourdomain.com"
  echo "   firebase hosting:domain:connect yourdomain.com"
  echo ""
  echo "To view in browser:"
  echo "   firebase open hosting:site"
  echo "=========================================="
else
  echo ""
  echo "❌ Deployment failed!"
  echo "Check the errors above and try again."
  exit 1
fi