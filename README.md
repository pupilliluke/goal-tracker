# Goal Tracker

A comprehensive goal tracking system with weekly updates, trend analysis, and automated insights.

## Architecture

- **Frontend**: React + Vite + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Firebase Functions (Express REST API)
- **Database**: Cloud Firestore
- **Auth**: Firebase Authentication

## Project Structure

```
goal-tracker/
├── frontend/          # React SPA
├── functions/         # Firebase Functions (API)
└── package.json       # Root workspace config
```

## Getting Started

### Prerequisites

- Node.js 20+
- Firebase CLI: `npm install -g firebase-tools`
- Firebase project (create at https://console.firebase.google.com)

### Installation

```bash
# Install all dependencies
npm install

# Install frontend dependencies
cd frontend && npm install

# Install functions dependencies
cd functions && npm install
```

### Development

```bash
# Run frontend dev server
npm run dev

# Run Firebase Functions emulator
npm run functions:dev

# Run both concurrently
npm run dev & npm run functions:dev
```

### Environment Configuration

1. Copy `.env.example` to `.env` in both `frontend/` and `functions/`
2. Fill in your Firebase project credentials
3. Update API URLs for your environment

### Deployment

```bash
# Build everything
npm run build

# Deploy functions
npm run functions:deploy

# Deploy frontend (Vercel/Firebase Hosting)
cd frontend && npm run deploy
```

## Features

- ✅ CRUD operations for goals
- ✅ Weekly color status tracking (Green/Yellow/Red)
- ✅ Wins, friction points, and notes
- ✅ Automated trend analysis
- ✅ Streak tracking
- ✅ Progress charts and visualizations
- ✅ Weekly review wizard
- ✅ REST API with authentication
- ✅ Firestore security via Functions-only access

## API Documentation

See [functions/README.md](functions/README.md) for API endpoint documentation.

## License

MIT
