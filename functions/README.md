# Goal Tracker API (Firebase Functions)

REST API backend for the Goal Tracker application.

## API Endpoints

### Authentication

All endpoints require Firebase ID token in the `Authorization` header:
```
Authorization: Bearer <firebase-id-token>
```

### Users

#### GET `/api/users/me`
Get current user profile and stats.

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_...",
      "displayName": "Jake",
      "email": "jake@example.com",
      "createdAt": "2025-01-01T00:00:00.000Z",
      "onboardingComplete": true,
      "defaultWeekStart": "monday"
    },
    "stats": {
      "goalCount": 5,
      "activeGoals": 5,
      "currentStreaks": {},
      "totalWins": 42
    }
  }
}
```

#### PATCH `/api/users/me`
Update user profile.

**Request Body:**
```json
{
  "displayName": "Jacob",
  "defaultWeekStart": "sunday",
  "onboardingComplete": true
}
```

### Goals

#### GET `/api/goals`
List all goals for the authenticated user.

**Query Parameters:**
- `includeArchived` (optional): `true` to include archived goals

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "gol_...",
      "userId": "usr_...",
      "title": "Christ",
      "category": "spiritual",
      "description": "Walk closer with God",
      "status": "green",
      "trend": "up",
      "order": 0,
      "createdAt": "2025-01-01T00:00:00.000Z",
      "archivedAt": null
    }
  ]
}
```

#### POST `/api/goals`
Create a new goal.

**Request Body:**
```json
{
  "title": "Software Developer",
  "category": "career",
  "description": "Stability, learning, opportunity",
  "target": {
    "type": "milestone",
    "value": 1,
    "by": "2026-01-01"
  },
  "order": 1
}
```

#### GET `/api/goals/:id`
Get goal details with recent entries.

**Response:**
```json
{
  "success": true,
  "data": {
    "goal": { /* goal object */ },
    "entries": [ /* last 12 entries */ ]
  }
}
```

#### PATCH `/api/goals/:id`
Update a goal.

**Request Body:** (all fields optional)
```json
{
  "title": "Updated Title",
  "description": "New description",
  "order": 2
}
```

#### DELETE `/api/goals/:id`
Archive a goal (soft delete).

#### GET `/api/goals/:id/entries`
Get entries for a goal.

**Query Parameters:**
- `from` (optional): Start date (YYYY-MM-DD)
- `to` (optional): End date (YYYY-MM-DD)

### Entries

#### POST `/api/goals/:goalId/entries`
Create a new entry for a goal.

**Request Body:**
```json
{
  "weekStart": "2025-10-20",
  "color": "green",
  "wins": ["Tithed", "2 interviews", "4x gym"],
  "friction": "Time-blocking fell apart on Thu/Fri",
  "notes": "Morning prayer ritual added",
  "metrics": {
    "weight": 158,
    "calories": 2800
  }
}
```

#### PATCH `/api/entries/:id`
Update an entry.

**Request Body:** (all fields optional)
```json
{
  "color": "yellow",
  "wins": ["Updated wins"],
  "friction": "New friction point",
  "notes": "Updated notes"
}
```

#### DELETE `/api/entries/:id`
Delete an entry.

### Stats

#### GET `/api/stats/weekly`
Get weekly snapshot.

**Query Parameters:**
- `week` (required): ISO week string (e.g., "2025-W43")

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "snp_usr_..._2025W43",
    "userId": "usr_...",
    "isoWeek": "2025W43",
    "colors": {
      "Christ": "green",
      "Software Developer": "green",
      "Gym": "yellow"
    },
    "streaks": {
      "Christ": 3,
      "Gym": 2
    },
    "totals": {
      "wins": 14,
      "entries": 5
    }
  }
}
```

#### GET `/api/stats/trends`
Get trend data for charts.

**Query Parameters:**
- `window` (optional): Window size (e.g., "12w" for 12 weeks, default: "12w")

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "week": "2025-W40",
      "avgScore": 1.8,
      "wins": 12
    }
  ]
}
```

## Development

### Setup

```bash
cd functions
npm install
```

### Environment Variables

Create a `.env` file:

```env
FIREBASE_PROJECT_ID=your-project-id
NODE_ENV=development
CORS_ORIGINS=http://localhost:5173
SCHEDULER_SECRET=your-secret-key
```

### Run Locally

```bash
# Start Firebase emulators
npm run dev

# Build TypeScript
npm run build

# Watch mode
npm run build:watch
```

### Deploy

```bash
# Deploy to Firebase
npm run deploy
```

## Testing

```bash
# Run tests
npm test

# Run with emulator
firebase emulators:exec --only functions,firestore "npm test"
```

## Project Structure

```
functions/
├── src/
│   ├── index.ts           # Main entry point
│   ├── types/             # TypeScript types
│   ├── schemas/           # Zod validation schemas
│   ├── lib/
│   │   ├── firebase.ts    # Firebase Admin setup
│   │   ├── services/      # Business logic
│   │   └── utils/         # Helper functions
│   ├── middleware/        # Express middleware
│   └── routes/            # API route handlers
├── package.json
├── tsconfig.json
└── .eslintrc.js
```
