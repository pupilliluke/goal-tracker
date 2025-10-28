# Goal Tracker - Setup Guide

Complete setup instructions to get your Goal Tracker application running.

## Prerequisites

- **Node.js** 20 or higher
- **npm** or **yarn**
- **Firebase CLI**: `npm install -g firebase-tools`
- **Firebase account** (free tier is fine)

## Step 1: Firebase Project Setup

### 1.1 Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project"
3. Name it `goal-tracker-dev` (or your preferred name)
4. Disable Google Analytics (optional)
5. Create project

### 1.2 Enable Authentication

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Enable **Email/Password** authentication
3. (Optional) Enable **Google** sign-in for later

### 1.3 Create Firestore Database

1. Go to **Firestore Database**
2. Click **Create database**
3. Start in **production mode** (we'll add rules via code)
4. Choose your region (e.g., `us-central1`)

### 1.4 Get Firebase Config

1. Go to **Project Settings** (gear icon)
2. Scroll down to **Your apps**
3. Click **Web app** icon (`</>`)
4. Register app (name: "Goal Tracker Web")
5. Copy the Firebase configuration object

## Step 2: Clone and Install

```bash
# Clone or navigate to project
cd GoalTracker

# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install functions dependencies
cd ../functions
npm install

cd ..
```

## Step 3: Configure Environment Variables

### 3.1 Frontend Environment

Create `frontend/.env`:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
VITE_API_URL=http://localhost:5001/your-project-id/us-central1/api
VITE_ENV=development
```

> **Note:** Replace all values with your Firebase config from Step 1.4

### 3.2 Functions Environment

Create `functions/.env`:

```env
FIREBASE_PROJECT_ID=your-project-id
NODE_ENV=development
CORS_ORIGINS=http://localhost:5173
SCHEDULER_SECRET=generate-a-random-secret-key-here
```

## Step 4: Firebase CLI Login

```bash
# Login to Firebase
firebase login

# Set your project
firebase use your-project-id

# Or add project alias
firebase use --add
# Select your project and give it an alias (e.g., "dev")
```

## Step 5: Initialize Firebase (if needed)

If `firebase.json` doesn't exist or needs updating:

```bash
firebase init

# Select:
# - Functions (Configure and deploy Cloud Functions)
# - Firestore (Deploy rules and create indexes)
# - Emulators

# Choose:
# - Use existing project → Select your project
# - Language: TypeScript
# - ESLint: Yes
# - Install dependencies: Yes
# - Firestore rules: firestore.rules
# - Firestore indexes: firestore.indexes.json
# - Emulators: Auth, Functions, Firestore
```

## Step 6: Deploy Firestore Rules and Indexes

```bash
# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy Firestore indexes
firebase deploy --only firestore:indexes
```

## Step 7: Start Development Servers

You'll need **three terminal windows**:

### Terminal 1: Firebase Emulators

```bash
cd functions
npm run dev
```

This starts:
- Functions emulator on `http://localhost:5001`
- Firestore emulator on `http://localhost:8080`
- Auth emulator on `http://localhost:9099`
- Emulator UI on `http://localhost:4000`

### Terminal 2: Frontend Dev Server

```bash
cd frontend
npm run dev
```

This starts Vite dev server on `http://localhost:5173`

### Terminal 3: Functions Build Watch (Optional)

```bash
cd functions
npm run build:watch
```

This watches for TypeScript changes and rebuilds automatically.

## Step 8: Create Your First User

1. Open `http://localhost:5173` in your browser
2. Click **"Don't have an account? Sign up"**
3. Enter your email and password
4. Sign up!

The app will:
- Create a Firebase Auth user
- Call the API which will create a user document in Firestore
- Redirect you to the dashboard

## Step 9: Verify Everything Works

1. **Check Emulator UI:** `http://localhost:4000`
   - Verify user exists in Auth
   - Verify user document in Firestore

2. **Create a Goal:**
   - Click "New Goal"
   - Fill in details (e.g., "Christ", category: Spiritual)
   - Save

3. **Add an Entry:**
   - Click on your goal
   - Click "Add Entry"
   - Select color, add wins, friction, notes
   - Save

4. **Weekly Review:**
   - Go back to dashboard
   - Click "Weekly Review"
   - Fill out entries for all goals

## Step 10: Deploy to Production (Optional)

### 10.1 Create Production Project

Repeat Step 1 for production (e.g., `goal-tracker-prod`)

### 10.2 Deploy Functions

```bash
# Switch to production project
firebase use prod  # or your production alias

# Deploy functions
cd functions
npm run deploy
```

### 10.3 Deploy Frontend

#### Option A: Firebase Hosting

```bash
# Init hosting
firebase init hosting

# Build and deploy
cd frontend
npm run build
firebase deploy --only hosting
```

#### Option B: Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Deploy:
```bash
cd frontend
vercel
```

### 10.4 Update Environment Variables

Update `frontend/.env` for production:

```env
VITE_API_URL=https://us-central1-your-project-id.cloudfunctions.net/api
```

Rebuild and redeploy frontend.

## Troubleshooting

### Issue: "Firebase config not found"

**Solution:** Make sure `.env` file exists in `frontend/` with all required variables.

### Issue: "CORS error"

**Solution:**
1. Check `functions/.env` has correct `CORS_ORIGINS`
2. Verify frontend URL matches CORS_ORIGINS
3. Restart emulators

### Issue: "User not found" after sign up

**Solution:**
1. Check emulator logs for errors
2. Verify Firestore rules are deployed
3. Check Functions emulator is running

### Issue: API returns 401 Unauthorized

**Solution:**
1. Make sure you're logged in
2. Check browser console for auth errors
3. Try logging out and back in
4. Clear browser cache/localStorage

### Issue: Firestore permission denied

**Solution:**
1. Verify you deployed rules: `firebase deploy --only firestore:rules`
2. Check emulator is using local rules
3. Rules should allow Functions service account access

## Next Steps

1. **Customize Goals:** Add your personal goals
2. **Weekly Reviews:** Set up a reminder to do weekly reviews every Sunday/Monday
3. **Import Historical Data:** Use the backfill endpoint (if you have old data)
4. **Explore Features:**
   - View trends and streaks
   - Set targets for goals
   - Track custom metrics

## Support

For issues, check:
- [Firebase Documentation](https://firebase.google.com/docs)
- [React Query Docs](https://tanstack.com/query/latest)
- Project README files

## Development Workflow

### Daily Development

```bash
# Start everything
npm run dev          # Root - runs frontend dev server
npm run functions:dev # In another terminal

# Make changes and test
# Frontend: Auto-reloads on save
# Functions: Rebuild with npm run build in functions/
```

### Before Committing

```bash
# Lint and type-check
npm run lint
cd frontend && npm run build
cd functions && npm run build
```

Enjoy tracking your goals! 🎯
