#!/bin/bash
# EthoScan Backend Setup Script for Hetzner Server
# Run this script on the Hetzner server as root

set -e

echo "=== EthoScan Backend Setup ==="

# Update system
echo "[1/8] Updating system..."
apt update && apt upgrade -y

# Install dependencies
echo "[2/8] Installing dependencies..."
apt install -y python3.11 python3.11-venv python3-pip nginx git curl

# Create app directory
echo "[3/8] Creating app directory..."
mkdir -p /opt/ethoscan
cd /opt/ethoscan

# Clone repository
echo "[4/8] Cloning repository..."
if [ -d ".git" ]; then
    git pull origin master
else
    git clone https://github.com/Swjsh/EthoScan.git .
fi

# Create virtual environment
echo "[5/8] Setting up Python environment..."
python3.11 -m venv venv
source venv/bin/activate

# Install Python dependencies
pip install --upgrade pip
pip install fastapi uvicorn[standard] python-multipart pydantic python-dotenv
pip install requests trafilatura duckduckgo-search groq

# Create .env file
echo "[6/8] Creating environment file..."
cat > /opt/ethoscan/.env << 'EOF'
GROQ_API_KEY=your_groq_api_key_here
GROQ_API_KEY_2=your_secondary_groq_api_key_here
APP_ENV=production
EOF

# Create systemd service
echo "[7/8] Creating systemd service..."
cat > /etc/systemd/system/ethoscan.service << 'EOF'
[Unit]
Description=EthoScan API Server
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/ethoscan
Environment="PATH=/opt/ethoscan/venv/bin"
EnvironmentFile=/opt/ethoscan/.env
ExecStart=/opt/ethoscan/venv/bin/uvicorn api_server:app --host 0.0.0.0 --port 8000
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Configure nginx
echo "[8/8] Configuring nginx..."
cat > /etc/nginx/sites-available/ethoscan << 'EOF'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
        
        # SSE specific - disable buffering for streaming
        proxy_buffering off;
        proxy_read_timeout 300s;
    }
}
EOF

# Enable nginx site
ln -sf /etc/nginx/sites-available/ethoscan /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl restart nginx

echo ""
echo "=== Setup Complete ==="
echo "Next step: Copy api_server.py to /opt/ethoscan/ and run:"
echo "  systemctl daemon-reload"
echo "  systemctl enable ethoscan"
echo "  systemctl start ethoscan"
echo ""
echo "Test with: curl http://localhost:8000/health"
