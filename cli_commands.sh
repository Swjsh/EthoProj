# ========================================
# SPLINE ROBOT INTEGRATION - CLI COMMANDS
# ========================================
# Copy and paste each block into your terminal

# Step 1: Create the download script
cat > download-spline.js << 'EOF'
const fs = require('fs');

console.log('📥 Downloading Spline scene...');

fetch("https://prod.spline.design/NYd3MaGP16iRYr5R/scene.splinecode")
  .then(res => {
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return res.arrayBuffer();
  })
  .then(buffer => {
    fs.writeFileSync('public/genkub_robot.splinecode', Buffer.from(buffer));
    const stats = fs.statSync('public/genkub_robot.splinecode');
    console.log(`✅ File downloaded successfully!`);
    console.log(`📦 File size: ${(stats.size / 1024).toFixed(2)} KB`);
    console.log(`📍 Location: public/genkub_robot.splinecode`);
  })
  .catch(err => {
    console.error('❌ Download failed:', err.message);
    process.exit(1);
  });
EOF

# Step 2: Run the download script
node download-spline.js

# Step 3: Verify the file was created
ls -lh public/genkub_robot.splinecode

# Step 4: Update middleware.ts (if it exists)
# Check if middleware.ts exists
if [ -f "middleware.ts" ]; then
  echo "📝 Updating middleware.ts..."
  # Backup original
  cp middleware.ts middleware.ts.backup
  
  # You'll need to manually edit this file
  # Add .*\.splinecode$ to the exclusion pattern
  echo "⚠️  MANUAL STEP REQUIRED:"
  echo "Edit middleware.ts and update the matcher to:"
  echo "'/((?!api|_next/static|_next/image|favicon.ico|.*\.splinecode$).*)'"
else
  echo "ℹ️  No middleware.ts found - skipping this step"
fi

# Step 5: Update your component file
# Replace the scene URL with local path
echo ""
echo "⚠️  MANUAL STEP REQUIRED:"
echo "Update your component to use:"
echo 'scene="/genkub_robot.splinecode"'
echo ""
echo "Change this line:"
echo '  scene="https://prod.spline.design/NYd3MaGP16iRYr5R/scene.splinecode"'
echo "To this:"
echo '  scene="/genkub_robot.splinecode"'

# Step 6: Install dependencies (if needed)
echo ""
echo "📦 Checking dependencies..."
if grep -q "@splinetool/react-spline" package.json; then
  echo "✅ @splinetool/react-spline is already installed"
else
  echo "Installing @splinetool/react-spline..."
  npm install @splinetool/react-spline
fi

# Step 7: Clean Next.js cache
echo ""
echo "🧹 Cleaning Next.js cache..."
rm -rf .next

# Step 8: Instructions for restart
echo ""
echo "=========================================="
echo "✅ SETUP COMPLETE!"
echo "=========================================="
echo ""
echo "📋 MANUAL STEPS REMAINING:"
echo "1. Edit middleware.ts (if exists) - see output above"
echo "2. Update your component scene prop to use '/genkub_robot.splinecode'"
echo ""
echo "Then restart your dev server:"
echo "  npm run dev"
echo ""
echo "=========================================="