#!/bin/bash

# ============================================
# EthoScan Firebase Setup Script
# Interactive setup for Firebase services
# ============================================

set -e

echo "🔧 EthoScan Firebase Setup Wizard"
echo "=================================="

# Check Firebase CLI
if ! command -v firebase &> /dev/null; then
  echo "Installing Firebase CLI..."
  npm install -g firebase-tools
fi

# Login
echo ""
echo "Step 1: Firebase Authentication"
echo "-------------------------------"
if ! firebase projects:list > /dev/null 2>&1; then
  firebase login
  echo "✅ Logged in successfully!"
else
  echo "✅ Already logged into Firebase"
fi

# Select or create project
echo ""
echo "Step 2: Project Selection"
echo "-------------------------"
firebase projects:list

echo ""
read -p "Do you want to use an existing project? (y/n): " use_existing

if [[ $use_existing == "y" ]]; then
  read -p "Enter project ID: " PROJECT_ID
else
  read -p "Enter new project ID (lowercase, no spaces): " PROJECT_ID
  read -p "Enter project display name: " PROJECT_NAME
  echo ""
  echo "Creating Firebase project: $PROJECT_ID"
  firebase projects:create $PROJECT_ID --display-name "$PROJECT_NAME"
fi

# Set project
firebase use $PROJECT_ID

echo ""
echo "Step 3: Initialize Firebase Services"
echo "-----------------------------------"

# Initialize Hosting
echo ""
echo "Initializing Firebase Hosting..."
cd frontend
firebase init hosting --project $PROJECT_ID << EOF
frontend/out
n
n
EOF

# Initialize Functions
echo ""
echo "Initializing Firebase Functions..."
cd ..
firebase init functions --project $PROJECT_ID << EOF
python
us-central1
n
EOF

# Initialize Firestore
echo ""
echo "Initializing Firestore..."
firebase init firestore --project $PROJECT_ID

echo ""
echo "Step 4: Configure Security Rules"
echo "--------------------------------"

# Create optimized Firestore rules
cat > firestore.rules << 'EOF'
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Companies collection - public read, authenticated write
    match /companies/{companyId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Analytics - only authenticated users
    match /analytics/{docId} {
      allow read, write: if request.auth != null;
    }
  }
}
EOF

echo "✅ Firestore rules configured"

# Create optimized indexes
cat > firestore.indexes.json << 'EOF'
{
  "indexes": [
    {
      "collectionGroup": "companies",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "last_updated", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "users",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "email", "order": "ASCENDING" }
      ]
    }
  ]
}
EOF

echo "✅ Firestore indexes configured"

echo ""
echo "Step 5: Environment Configuration"
echo "---------------------------------"

# Create frontend environment file
if [ ! -f "frontend/.env.local" ]; then
  cat > frontend/.env.local << EOF
# Firebase Configuration
# Get these from Firebase Console > Project Settings > General > Your apps
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123def456

# Backend API URL (for production)
NEXT_PUBLIC_API_URL=https://api.ethoscan.com

# Groq API Keys (for backend)
GROQ_API_KEY=your_groq_key_here
GROQ_API_KEY_2=your_groq_key_2_here
EOF
  echo "✅ Created frontend/.env.local"
  echo "⚠️  Please fill in your actual Firebase and Groq API keys!"
else
  echo "✅ frontend/.env.local already exists"
fi

# Create backend environment file
if [ ! -f ".env" ]; then
  cat > .env << EOF
# Backend Environment Variables
GROQ_API_KEY=your_groq_key_here
GROQ_API_KEY_2=your_groq_key_2_here
GOOGLE_APPLICATION_CREDENTIALS=/app/service-account.json
EOF
  echo "✅ Created .env"
  echo "⚠️  Please fill in your actual Groq API keys!"
else
  echo "✅ .env already exists"
fi

echo ""
echo "Step 6: Enable Firebase Services"
echo "--------------------------------"
echo ""
echo "Please manually enable these services in Firebase Console:"
echo "1. Go to: https://console.firebase.google.com/project/$PROJECT_ID"
echo ""
echo "2. Enable Authentication:"
echo "   - Go to Authentication > Get Started"
echo "   - Enable Google Sign-in provider"
echo "   - (Optional) Enable Email/Password"
echo ""
echo "3. Enable Firestore:"
echo "   - Go to Firestore Database > Create Database"
echo "   - Start in production mode"
echo "   - Choose location (us-central1 recommended)"
echo ""
echo "4. Enable Functions (if not already):"
echo "   - Go to Functions > Get Started"
echo "   - This will be done automatically on first deploy"
echo ""
echo "5. Get Firebase Config:"
echo "   - Go to Project Settings > General > Your apps"
echo "   - Click </> (Web app)"
echo "   - Copy config values to frontend/.env.local"
echo ""
echo "6. Generate Service Account Key:"
echo "   - Go to Project Settings > Service Accounts"
echo "   - Generate new private key"
echo "   - Save as service-account.json in project root"
echo ""

read -p "Press Enter when you've completed these steps..."

echo ""
echo "Step 7: Test Configuration"
echo "--------------------------"

# Validate Firebase config
if [ -f "frontend/.env.local" ]; then
  echo "✅ Frontend environment file exists"
else
  echo "❌ Frontend environment file missing"
fi

if [ -f ".env" ]; then
  echo "✅ Backend environment file exists"
else
  echo "❌ Backend environment file missing"
fi

if [ -f "service-account.json" ]; then
  echo "✅ Service account file exists"
else
  echo "⚠️  Service account file missing (required for backend)"
fi

echo ""
echo "=========================================="
echo "✅ FIREBASE SETUP COMPLETE!"
echo "=========================================="
echo ""
echo "Next Steps:"
echo "1. Fill in all API keys in .env and frontend/.env.local"
echo "2. Download service-account.json from Firebase Console"
echo "3. Deploy frontend: ./deploy-firebase.sh"
echo "4. Deploy backend to Hetzner: ./deploy-hetzner.sh"
echo "5. Configure custom domain (optional)"
echo ""
echo "Quick Commands:"
echo "  Deploy frontend: cd frontend && firebase deploy --only hosting"
echo "  Deploy functions: firebase deploy --only functions"
echo "  Deploy all: firebase deploy"
echo ""
echo "Documentation: See PRODUCTION_DEPLOYMENT.md"
echo "=========================================="