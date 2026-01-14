# Deployment Guide

Your Math Racing Game is ready to deploy! Here are your options:

## Option 1: Render.com (Recommended - FREE)

### Steps:

1. **Push to GitHub**:
   ```bash
   # Create a new repository on GitHub first, then:
   cd ~/math-racing-game
   git remote add origin https://github.com/YOUR-USERNAME/math-racing-game.git
   git push -u origin main
   ```

2. **Deploy on Render**:
   - Go to https://render.com
   - Sign up/login (you can use GitHub)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Render will auto-detect settings from `render.yaml`
   - Click "Create Web Service"
   - Wait 2-3 minutes for deployment
   - Your game will be live at: `https://math-racing-game-XXXX.onrender.com`

**Note**: Free tier may sleep after inactivity, first request takes ~30s to wake up.

---

## Option 2: Railway.app (Easy, Generous Free Tier)

### Steps:

1. **Push to GitHub** (same as above)

2. **Deploy on Railway**:
   - Go to https://railway.app
   - Sign up with GitHub
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Railway auto-detects Node.js
   - Add environment variable: `PORT` (Railway provides this automatically)
   - Click "Deploy"
   - Get your public URL from settings

---

## Option 3: Fly.io (Good for Real-time Apps)

### Steps:

1. **Install Fly CLI**:
   ```bash
   # macOS
   brew install flyctl

   # Or use install script
   curl -L https://fly.io/install.sh | sh
   ```

2. **Deploy**:
   ```bash
   cd ~/math-racing-game
   fly auth login
   fly launch
   # Follow prompts, it will create fly.toml
   fly deploy
   ```

---

## Option 4: Glitch.com (Simplest, No Git Required)

### Steps:

1. Go to https://glitch.com
2. Click "New Project" → "Import from GitHub"
3. Or manually:
   - Create new Node.js project
   - Upload all files via the Glitch editor
   - It auto-starts!
4. Share the public URL

---

## Deployment Checklist

- [x] Git repository initialized
- [x] `.gitignore` created
- [x] `render.yaml` added for Render
- [x] `package.json` has engines specified
- [x] All dependencies in package.json

## Environment Variables (if needed)

The app uses these defaults:
- `PORT`: 3000 (or platform-provided)
- `NODE_ENV`: production

No other configuration needed!

## Testing Deployment

After deployment:
1. Open your deployed URL
2. Create a game in one browser tab
3. Join with the session code in another tab/device
4. Start racing!

## Troubleshooting

- **WebSocket errors**: Make sure the platform supports WebSockets (all listed options do)
- **Port issues**: Render/Railway/Fly provide PORT automatically
- **Cold starts**: Free tiers may sleep - first load is slow

## Recommended: Render.com

Why Render:
- 100% free tier
- Excellent WebSocket support
- Auto-deploys from GitHub
- Easy setup with render.yaml
- Good performance

**Ready to deploy!** Push to GitHub and connect to Render for instant deployment.
