/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');

console.log('📥 Downloading Spline scene (Original Page Version)...');

// kZDDjO5HuC9GJUM2 was the ID in page.tsx
fetch("https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode")
    .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.arrayBuffer();
    })
    .then(buffer => {
        fs.writeFileSync('public/robot_v2.splinecode', Buffer.from(buffer));
        const stats = fs.statSync('public/robot_v2.splinecode');
        console.log(`✅ File downloaded successfully!`);
        console.log(`📦 File size: ${(stats.size / 1024).toFixed(2)} KB`);
        console.log(`📍 Location: public/robot_v2.splinecode`);
    })
    .catch(err => {
        console.error('❌ Download failed:', err.message);
        process.exit(1);
    });
