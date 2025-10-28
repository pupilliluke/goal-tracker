# Goal Tracker - Quick Start Guide

Get up and running in 10 minutes!

## Prerequisites

- Node.js 20+
- Firebase CLI: `npm install -g firebase-tools`
- A Firebase account (free tier works!)

## Step-by-Step Setup

### 1. Firebase Project (5 minutes)

```bash
# Login to Firebase
firebase login

# Create and select your project via the console
# Go to https://console.firebase.google.com
# Create a new project called "goal-tracker-dev"
```

In the Firebase Console:

1. **Enable Authentication**
   - Go to Authentication → Sign-in method
   - Enable "Email/Password"

2. **Create Firestore Database**
   - Go to Firestore Database
   - Click "Create database"
   - Start in production mode
   - Choose region (e.g., us-central1)

3. **Get Your Config**
   - Go to Project Settings (⚙️ icon)
   - Under "Your apps", click Web (`</>` icon)
   - Register app: "Goal Tracker Web"
   - Copy the config

### 2. Install Dependencies (2 minutes)

```bash
# Install everything
npm install
cd frontend && npm install
cd ../functions && npm install
cd ..
```

### 3. Configure Environment (2 minutes)

#### Create `frontend/.env`:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_API_URL=http://localhost:5001/your-project-id/us-central1/api
VITE_ENV=development
```

**Replace with YOUR values from Firebase console!**

#### Create `functions/.env`:

```env
FIREBASE_PROJECT_ID=your-project-id
NODE_ENV=development
CORS_ORIGINS=http://localhost:5173
SCHEDULER_SECRET=my-secret-key-12345
```

### 4. Set Firebase Project (30 seconds)

```bash
firebase use --add
# Select your project
# Give it alias: "dev"
```

### 5. Deploy Firestore Rules (30 seconds)

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

### 6. Start Development Servers (1 minute)

Open **TWO terminal windows**:

**Terminal 1 - Backend:**
```bash
cd functions
npm run dev
```

Wait for: `✔  functions: Loaded functions definitions from source`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Visit: **http://localhost:5173**

## First Use

### 1. Create Account

1. Open http://localhost:5173
2. Click "Don't have an account? Sign up"
3. Enter email: `test@example.com`
4. Password: `password123`
5. Display Name: `Jake`
6. Click "Sign Up"

### 2. Create Your First Goal

1. Click **"New Goal"**
2. Title: `Christ`
3. Category: ✝️ Spiritual
4. Description: "Walk closer with God"
5. Click **"Create Goal"**

Repeat for your other goals:
- Software Developer (Career)
- 40 lbs in a year (Health)
- Bulletproof Mind (Mental)
- PAW - 1 mil by 30 (Personal)

### 3. Add Your First Entry

1. Click on **"Christ"** goal
2. Click **"Add Entry"**
3. Status: **Green** ✓
4. Wins:
   - "Tithed BIG paycheck"
   - "First time catholic mass"
   - "Told Dylan the gospel"
   - "Scheduled 5 days of posts"
   - "Killing it with routines"
5. Friction: "Relationship with God has had revelation, not as much conversation"
6. Notes: "Will attack with more conversation this week"
7. Click **"Save Entry"**

### 4. Try Weekly Review

1. Go back to Dashboard
2. Click **"Weekly Review"**
3. Fill out each goal one by one
4. Select color (Green/Yellow/Red)
5. Add wins and friction points
6. Click through each goal
7. Complete review

## What You Built

You now have a complete goal tracking system with:

✅ **User Authentication** - Secure login with Firebase Auth
✅ **Goal Management** - Create, update, and organize your goals
✅ **Weekly Tracking** - Color-coded status (Green/Yellow/Red)
✅ **Wins & Friction** - Track what's working and what's not
✅ **Trend Analysis** - Automatic up/flat/down trends
✅ **Streak Tracking** - Count consecutive green weeks
✅ **Weekly Review Wizard** - Guided weekly check-in
✅ **REST API** - Portable backend you can extend
✅ **Security** - Firestore locked behind Functions

## Your Weekly Workflow

Every Sunday or Monday:

1. Open Goal Tracker
2. Click "Weekly Review"
3. For each goal:
   - ✅ Rate it (Green/Yellow/Red)
   - 🎯 List your wins
   - ⚠️ Identify friction points
   - 📝 Add notes and plans
4. Submit and see your trends!

## Checking Your Data

While developing, check the **Emulator UI**:

**http://localhost:4000**

You can see:
- Auth users
- Firestore data (users, goals, entries)
- Function logs

## Common Issues

### "Firebase config not found"
→ Check `frontend/.env` exists with correct values

### "CORS error"
→ Restart both servers (Ctrl+C and re-run)

### "User not found" after signup
→ Check Functions emulator logs for errors

### Can't connect to API
→ Verify `VITE_API_URL` matches your project ID

## Next Steps

1. ✅ Track your goals for a week
2. ✅ Review trends and streaks
3. ✅ Customize categories and goals
4. 📖 Read [SETUP.md](SETUP.md) for deployment
5. 📚 Check [functions/README.md](functions/README.md) for API docs

## Tips for Success

- **Be Honest**: Red weeks happen. Track them honestly.
- **Weekly Rhythm**: Pick Sunday or Monday and stick to it
- **Review Friction**: Your friction points are gold - they tell you what to fix
- **Celebrate Wins**: Write them down. You're doing more than you think.
- **Streaks Matter**: Try to get 4+ consecutive green weeks on your top goals

---

**Ready to crush your goals?** 🎯

Questions? Check the full [SETUP.md](SETUP.md) or [README.md](README.md)
