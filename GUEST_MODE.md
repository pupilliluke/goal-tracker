# Guest Mode Feature

## Overview

Guest Mode allows users to try the Goal Tracker app without creating an account. All data is stored locally in the browser's localStorage, providing a fully functional experience without requiring authentication.

## How It Works

### For Users

1. **Starting Guest Mode**
   - On the auth page, click **"Continue as Guest"**
   - Instantly start using the app
   - All features available (goals, entries, weekly review)

2. **Data Storage**
   - All data saved in browser's localStorage
   - Persists across browser sessions
   - Limited to single device/browser

3. **Visual Indicators**
   - Yellow banner at top: "Guest Mode: Your data is saved locally..."
   - Header shows "Guest Mode" with user icon
   - Sign out button prompts to confirm data deletion

4. **Limitations**
   - Data not synced across devices
   - Data lost if browser cache cleared
   - No cloud backup

5. **Exiting Guest Mode**
   - Click sign out button
   - Confirm to clear local data
   - Returns to auth page

### Technical Implementation

**Frontend Changes:**

1. **Local Storage Service** (`guestStorage.ts`)
   - CRUD operations for goals and entries
   - Automatic trend/streak calculation
   - Data export/import for migration

2. **Guest API Wrapper** (`guestApi.ts`)
   - Simulates real API calls
   - Uses localStorage instead of HTTP requests
   - Same interface as real API for seamless switching

3. **Smart API Router** (`api.ts`)
   - Proxy that auto-detects guest vs real mode
   - Transparent switching between APIs
   - No code changes needed in components

4. **Protected Routes** (`App.tsx`)
   - Allow access for authenticated OR guest users
   - Skip auth loading for guest mode

5. **UI Updates**
   - Auth page: "Continue as Guest" button
   - Dashboard: Guest mode banner
   - Header: Guest mode indicator
   - Sign out: Confirmation dialog

## Features Available in Guest Mode

✅ **Full Feature Parity:**
- Create, edit, delete goals
- Add weekly entries with color status
- Track wins, friction, notes, metrics
- View goal trends (up/flat/down)
- Calculate streaks
- Weekly review wizard
- All UI components and pages

## Data Structure

**localStorage Keys:**
- `is_guest_mode`: Boolean flag
- `guest_user`: User profile object
- `guest_goals`: Array of goals
- `guest_entries`: Array of entries

**Data Format:**
Same as backend API responses for consistency.

## Migration Path (Future Feature)

**Planned: Guest to Real Account Migration**

```typescript
// 1. User creates account
// 2. Export guest data
const guestData = guestStorage.exportData();

// 3. Upload to backend
await api.migrate.import(guestData);

// 4. Clear guest data
guestStorage.disableGuestMode();
```

Currently not implemented but infrastructure is ready.

## Security & Privacy

- ✅ All data stays on user's device
- ✅ No network requests in guest mode
- ✅ No tracking or analytics
- ✅ Clear data deletion on exit
- ⚠️ No encryption (browser localStorage is plain text)
- ⚠️ Vulnerable to XSS if site compromised

## Testing Guest Mode

1. **Start App:** http://localhost:5173
2. **Click:** "Continue as Guest"
3. **Create Goal:** "Test Goal"
4. **Add Entry:** Green status, some wins
5. **Check Storage:**
   - Open DevTools → Application → Local Storage
   - See `guest_goals`, `guest_entries`
6. **Verify Persistence:**
   - Refresh page
   - Data still there
7. **Test Exit:**
   - Click sign out
   - Confirm clear data
   - Check localStorage is empty

## Code Locations

```
frontend/src/
├── lib/
│   ├── guestStorage.ts      # Local storage service
│   ├── guestApi.ts           # Guest API wrapper
│   └── api.ts                # Smart API router (updated)
├── pages/
│   ├── AuthPage.tsx          # Guest button (updated)
│   └── DashboardPage.tsx     # Guest banner (updated)
└── App.tsx                   # Route protection (updated)
```

## Benefits

**For Users:**
- ✅ Try before committing
- ✅ No email/password required
- ✅ Privacy (data stays local)
- ✅ Instant start

**For Product:**
- ✅ Lower signup friction
- ✅ Higher conversion (try → buy)
- ✅ Demo-friendly
- ✅ Offline-capable

## Limitations & Caveats

1. **Single Device Only**
   - Can't sync across devices
   - Lose data if switch browsers

2. **No Backup**
   - If localStorage cleared, data lost
   - Browser reset = data gone

3. **Storage Limits**
   - localStorage ~5-10MB per origin
   - Should handle thousands of entries

4. **No Collaboration**
   - Can't share with mentors/coaches
   - No multi-user features

## Future Enhancements

- [ ] **Migration Tool:** Move guest data to real account
- [ ] **Export/Import:** Download/upload data as JSON
- [ ] **Warnings:** Alert before clearing cache
- [ ] **Upgrade Prompts:** Encourage account creation
- [ ] **Analytics:** Track guest conversion rate
- [ ] **Limits:** Cap goals/entries for guests

## User Journey

```
Landing Page
    ↓
Auth Page
    ├─→ Sign Up/In → Real Account
    └─→ Continue as Guest → Guest Mode
            ↓
        Dashboard (with banner)
            ↓
        Full App Access
            ↓
        Sign Out → Confirm → Clear Data
```

## FAQ

**Q: Can I upgrade from guest to real account later?**
A: Not yet implemented, but planned. Currently, you'd lose guest data.

**Q: Is my data secure in guest mode?**
A: It's as secure as your browser. Anyone with access to your browser can see it.

**Q: Can I use guest mode on mobile?**
A: Yes! Works on mobile browsers too.

**Q: What happens if I clear my browser cache?**
A: All guest data is deleted. This is permanent.

**Q: Can I sync guest data to another device?**
A: No, guest mode is local-only.

## Summary

Guest Mode provides a **zero-friction way** for users to try Goal Tracker without commitment. It's fully functional, privacy-respecting, and seamlessly integrates with the existing codebase through smart API routing.

Perfect for:
- First-time visitors
- Privacy-conscious users
- Demos and presentations
- Quick testing/experiments

---

*Implemented: October 2025*
*See: QUICKSTART.md for basic setup*
