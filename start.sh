#!/bin/bash
# ============================================
#  Fog Signal Kiosk — Quick Start
# ============================================
#  Double-click this file (or run ./start.sh)
#  to start the kiosk app on your local network.
# ============================================

cd "$(dirname "$0")"

# Detect node via fnm, nvm, or PATH
if command -v fnm &>/dev/null; then
  eval "$(fnm env)" 2>/dev/null
elif [ -s "$HOME/.nvm/nvm.sh" ]; then
  source "$HOME/.nvm/nvm.sh" 2>/dev/null
fi

if ! command -v node &>/dev/null; then
  echo "❌ Node.js not found. Install it from https://nodejs.org"
  echo "Press any key to exit..."
  read -n1
  exit 1
fi

# Install deps if needed
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies (first run only)..."
  npm install
fi

# Get local IP
LOCAL_IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo "localhost")

echo ""
echo "🏠 Fog Signal Kiosk is starting..."
echo ""
echo "   Local:   http://localhost:5173"
echo "   Network: http://$LOCAL_IP:5173"
echo "   Admin:   http://$LOCAL_IP:5173/#admin"
echo ""
echo "   Open the Network URL on your kiosk displays."
echo "   Press Ctrl+C to stop."
echo ""

npm run dev
