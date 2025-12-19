# 🚀 AI Study Notes Maker - Deployment Guide

This guide shows you how to make your app accessible beyond just localhost.

---

## 📱 Option 1: Local Network Access (Easiest - 2 minutes)

**Use Case:** Share with friends/family on the same WiFi

### Steps:

1. **Modify `app.py`** line 192:
   ```python
   # Change from:
   app.run(debug=True, port=5000)
   
   # To:
   app.run(host='0.0.0.0', debug=True, port=5000)
   ```

2. **Find your local IP address:**
   - **Windows:** Open CMD and run `ipconfig` (look for IPv4 Address)
   - **Mac/Linux:** Run `ifconfig` or `ip addr`
   - Example: `192.168.1.X`

3. **Run the app:**
   ```bash
   python app.py
   ```

4. **Access from other devices on your WiFi:**
   - Open browser and go to: `http://YOUR_IP:5000`
   - Example: `http://192.168.1.5:5000`

⚠️ **Limitations:** Only works on your local network, stops when you close the app.

---

## ☁️ Option 2: Free Cloud Deployment with Render (Recommended)

**Use Case:** Make it accessible to anyone on the internet for FREE!

### Steps:

1. **Create a GitHub account** (if you don't have one): https://github.com

2. **Install Git** (if not installed): https://git-scm.com/downloads

3. **Initialize Git in your project folder:**
   ```bash
   cd "L:\python HW programs\ai_study_notes"
   git init
   git add .
   git commit -m "Initial commit"
   ```

4. **Create a new repository on GitHub:**
   - Go to https://github.com/new
   - Name it: `ai-study-notes-maker`
   - Click "Create repository"

5. **Push your code to GitHub:**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/ai-study-notes-maker.git
   git branch -M main
   git push -u origin main
   ```

6. **Update `.gitignore`** to exclude `.env`:
   ```
   .env
   __pycache__/
   *.pyc
   .venv/
   ```

7. **Deploy on Render:**
   - Go to: https://render.com
   - Sign up for free (use your GitHub account)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure:
     - **Name:** ai-study-notes-maker
     - **Region:** Choose closest to you
     - **Branch:** main
     - **Runtime:** Python 3
     - **Build Command:** `pip install -r requirements.txt`
     - **Start Command:** `gunicorn app:app`
   - Add environment variable:
     - **Key:** `GEMINI_API_KEY`
     - **Value:** Your API key
   - Click "Create Web Service"

8. **Add gunicorn to requirements.txt:**
   ```bash
   echo "gunicorn==21.2.0" >> requirements.txt
   git add requirements.txt
   git commit -m "Add gunicorn"
   git push
   ```

9. **Your app will be live at:** `https://your-app-name.onrender.com` 🎉

⚠️ **Note:** Free tier may sleep after inactivity, takes ~30 seconds to wake up.

---

## 🌐 Option 3: Temporary Public Access with ngrok (Instant)

**Use Case:** Quick demo or testing, no setup required!

### Steps:

1. **Download ngrok:** https://ngrok.com/download

2. **Sign up for free:** https://dashboard.ngrok.com/signup

3. **Install ngrok:**
   - Extract the downloaded file
   - Copy `ngrok.exe` to your project folder

4. **Get your auth token:**
   - Login to ngrok dashboard
   - Copy your auth token
   - Run: `ngrok config add-authtoken YOUR_TOKEN`

5. **Start your Flask app:**
   ```bash
   python app.py
   ```

6. **In another terminal, run ngrok:**
   ```bash
   ngrok http 5000
   ```

7. **Copy the public URL** (looks like: `https://abc123.ngrok.io`)

8. **Share this URL** with anyone - they can access your app! 🌍

⚠️ **Limitations:** URL changes each time you restart ngrok (unless you have paid plan).

---

## 💰 Option 4: Railway (Alternative Free Cloud)

**Use Case:** Another great free hosting option

### Steps:

1. **Go to:** https://railway.app

2. **Sign up** with GitHub

3. **Click:** "New Project" → "Deploy from GitHub"

4. **Select** your repository

5. **Add environment variable:**
   - `GEMINI_API_KEY` = your API key

6. **Railway auto-detects Python** and deploys!

7. **Get your public URL** from Railway dashboard 🎉

---

## 🔒 Security Tips

When deploying publicly:

1. **Never commit `.env` file** to GitHub
2. **Use environment variables** for sensitive data
3. **Update app.py** for production:
   ```python
   # Change debug=True to debug=False for production
   app.run(host='0.0.0.0', debug=False, port=5000)
   ```
4. **Consider adding rate limiting** to prevent abuse
5. **Monitor API usage** to avoid quota limits

---

## 📊 Comparison

| Option | Speed | Cost | Uptime | Best For |
|--------|-------|------|--------|----------|
| **Local Network** | ⚡ Instant | Free | Manual | Testing with friends |
| **Render** | 🌟 15 min | Free | 24/7* | Public sharing |
| **ngrok** | ⚡ Instant | Free | Manual | Quick demos |
| **Railway** | 🌟 10 min | Free | 24/7* | Public sharing |

*Free tier may sleep after inactivity

---

## 🎯 My Recommendation

For a student project: **Use Render** (Option 2)
- It's completely FREE
- Stays online 24/7
- Professional-looking URL
- Easy to update via GitHub

For quick testing: **Use ngrok** (Option 3)
- Setup in 2 minutes
- No configuration needed
- Perfect for demos

---

## ❓ Need Help?

If you run into issues:
1. Check the error messages carefully
2. Ensure `.env` file is NOT in GitHub
3. Verify all environment variables are set
4. Check that requirements.txt includes all dependencies

Good luck with your deployment! 🚀
