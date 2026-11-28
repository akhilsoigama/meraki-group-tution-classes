#!/bin/bash
# ============================================================
# 1-Click Production Ubuntu VPS Setup Script
# Target: Ubuntu 22.04 LTS / Ubuntu 24.04 LTS
# ============================================================

set -e

echo "=========================================================="
echo " Starting Coaching Institute Production VPS Setup..."
echo "=========================================================="

# 1. Ensure script is run as root or with sudo
if [ "$EUID" -ne 0 ]; then
  echo "❌ Please run this script with sudo or as root: sudo bash setup-vps.sh"
  exit 1
fi

# 2. System update
echo "==> Updating APT packages..."
apt update && apt upgrade -y

# 3. Install essential build tools & utilities
echo "==> Installing essential utilities..."
apt install -y curl wget git ufw certbot python3-certbot-nginx ca-certificates gnupg lsb-release

# 4. Configure UFW Firewall (Maximum Security)
echo "==> Configuring UFW Firewall..."
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp comment 'SSH'
ufw allow 80/tcp comment 'HTTP'
ufw allow 443/tcp comment 'HTTPS'

# Explicitly block external access to backend & redis ports
ufw deny 4000/tcp comment 'Block direct backend port'
ufw deny 6379/tcp comment 'Block direct redis port'

echo "y" | ufw enable
echo "✓ Firewall active. Only SSH (22), HTTP (80), and HTTPS (443) are publicly reachable."

# 5. Install Official Docker & Docker Compose
echo "==> Installing Docker Engine & Docker Compose Plugin..."
if ! command -v docker &> /dev/null; then
  mkdir -p /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
  echo \
    "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
    $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

  apt update
  apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
  systemctl enable docker
  systemctl start docker
  echo "✓ Docker installed successfully."
else
  echo "✓ Docker is already installed."
fi

# 6. Install Node.js 20 LTS (For PM2 / Non-Docker deployments)
echo "==> Installing Node.js 20 LTS..."
if ! command -v node &> /dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt install -y nodejs
  npm install -g pm2
  echo "✓ Node.js $(node -v) and PM2 installed."
else
  echo "✓ Node.js is already installed: $(node -v)"
fi

# 7. Create application directory
mkdir -p /var/www/coaching/uploads

echo "=========================================================="
echo "🎉 VPS Setup Completed Successfully!"
echo "=========================================================="
echo "Next Steps:"
echo "1. Clone your project: cd /var/www/coaching && git clone <your-repo> ."
echo "2. Create your .env file with DATABASE_URL and JWT_SECRET"
echo "3. Run Docker Stack: docker compose up -d --build"
echo "4. Obtain Free SSL: certbot --nginx -d yourdomain.com"
echo "=========================================================="
