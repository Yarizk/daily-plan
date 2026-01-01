# DayFlow - Calendar Journaling App

Your days, captured and planned in one glance.

A calendar-first journaling and task management app that uses color psychology and minimal interaction to help users reflect on the past and prepare for the future.

## Features

### Calendar View
- Compact monthly calendar showing all day information at once
- Color-coded day states: empty (white), partial (amber), complete (green), future with plans (blue)
- Visual indicators: amber dot for journal entries, coral dot for reminders
- Task and plan counts visible directly in cells
- Reminder countdowns showing time until due ("Today", "Tomorrow", "3d")
- Keyboard navigation with arrow keys to move between dates
- Month navigation with previous/next controls

### Day Details Panel
Click any day to view detailed information:
- **Journal Entry**: Free-form text reflection with auto-save
- **Completed Tasks**: Track what you accomplished today with completion timestamps
- **Tomorrow's Plans**: Set intentions for the next day
- **Reminders**: Time-based or all-day alerts with visual countdown
- **Routines**: Recurring tasks assigned to specific days of the week
- Completion percentage tracking
- Mark day as complete when all sections are filled

### Routines System
- Create recurring tasks that repeat on specific days of the week
- Select multiple days (e.g., workout on Mon/Wed/Fri)
- Activate/deactivate routines without deleting them
- Check off routine completion per day (persists across dates)
- View today's active routines in day details panel
- See previously completed routines even after the day has passed
- Full CRUD operations: create, edit, toggle active state, delete

### General Panel (Tabbed Interface)
Three tabs for managing non-date-specific items:

**To-Dos Tab**
- Persistent task list not tied to specific days
- Optional due dates with date picker
- Completion timestamps showing when tasks were checked off
- Separate active and completed sections
- Restore completed tasks back to active

**Reminders Tab**
- View all reminders across all dates in one place
- Shows reminder date, time (or "All day"), and description
- Visual indicators for past reminders
- Delete functionality

**Routines Tab**
- Manage all recurring routines from one location
- Day-of-week selector for each routine
- Toggle active/inactive state
- Edit routine text and schedule inline
- Scrollable list when content exceeds container

### Reminder Bar
- Horizontal bar showing upcoming reminders across the top
- Displays only next 7 days of reminders
- Countdown badges: "Today", "Tomorrow", "3d", etc.
- Visual distinction for past reminders
- Click to jump to reminder's date
- Auto-filters out all-day reminders

### Live Clock
- Real-time date and time display in header
- Updates every second
- Shows full date format: "Wednesday, January 1, 2026"
- 24-hour time format: "HH:mm:ss"
- Gradient background styling

### Authentication & Sync
- Non-blocking login: app works immediately without account
- Optional Google OAuth login for cloud features
- Floating login modal (non-intrusive, dismissible)
- Local-first: all data saves to browser storage
- Cloud sync when logged in (manual + automatic every 30s)
- Email reminders via Gmail integration when authenticated
- Session-based authentication with HTTP-only cookies

### Visual Design
- Clean, minimal interface with Tailwind CSS
- Smooth animations for modal transitions and interactions
- Fixed-height panels prevent layout shifting
- Proper scrolling behavior in all sections
- Custom SVG logo with purple gradient calendar icon
- PWA support with manifest for installable web app

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling and fast HMR
- Zustand for state management with persist middleware
- date-fns for date manipulation and formatting
- Tailwind CSS for utility-first styling
- Framer Motion for animations

### Backend
- Node.js with Express.js
- SQLite database (better-sqlite3)
- Gmail OAuth2 for authentication
- Express-session for session management
- Node-cron for scheduled email reminders
- Nodemailer for email sending

### Database Schema
- Users table with Gmail OAuth tokens
- Day entries with journal, tasks, plans, reminders, routines
- General todos with due dates and completion tracking
- Routines with day-of-week schedules
- Proper foreign key relationships and cascading deletes
- Indexed queries for performance

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- (Optional) Google Cloud project with Gmail API enabled for sync features

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables (optional for cloud sync):
Create a `.env` file in the root directory:
```env
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
SESSION_SECRET=random-string-for-sessions
```

3. Start the backend (optional):
```bash
cd backend
npm install
node server.js
```

4. Start the frontend development server:
```bash
npm run dev
```

5. Open your browser to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Usage Guide

### Basic Workflow
1. Open app - immediate access to dashboard
2. Click any date in calendar to view/edit details
3. Add journal entry, tasks, or reminders
4. Check off completed tasks (timestamps are recorded)
5. Plan tomorrow's tasks in the "Tomorrow's Plans" section
6. Mark day complete when finished
7. Use General Panel for ongoing tasks and recurring routines

### Creating Routines
1. Go to General Panel > Routines tab
2. Enter routine description (e.g., "Morning workout")
3. Select days of week to repeat (Sun-Sat)
4. Click "Add Routine"
5. Routine appears in day details on selected days
6. Check off completion per day

### Setting Reminders
1. In day details panel, add reminder text
2. Optionally set specific time (or leave as all-day)
3. Reminder appears in Reminder Bar (if within 7 days)
4. View all reminders in General Panel > Reminders tab
5. Email notifications sent if logged in with Google

### Understanding Day Colors
- White/Cream: No entries yet
- Amber gradient: Has some content but not marked complete
- Green: Day marked as complete
- Blue: Future day with plans
- Coral dot: Day has at least one reminder
- Amber dot: Day has journal entry

### Keyboard Navigation
- Arrow Left/Right: Navigate to previous/next day
- Arrow Up/Down: Navigate to day above/below (1 week)
- Keyboard shortcuts auto-change month when crossing boundaries

### Sync Features (Requires Login)
- Click "Sign In" to open floating login modal
- Choose "Sign in with Google" for OAuth flow
- After login, "Sync" button appears in header
- Manual sync: click Sync button
- Automatic sync: every 30 seconds when logged in
- Logout preserves local data

## Architecture

### State Management
- Zustand store with TypeScript interfaces
- Persist middleware saves to localStorage
- Normalized state structure with date-keyed entries
- Separate stores for routines and general todos
- Optimistic updates with auto-save

### Date Handling
- All dates stored as ISO 8601 strings (YYYY-MM-DD)
- Timestamps in ISO 8601 format for completion tracking
- date-fns for consistent date operations
- Use of startOfDay() for accurate day-based comparisons
- Timezone-aware calculations

### Component Structure
- DashboardLayout: Main grid layout (7 cols calendar, 5 cols panels)
- StaticCalendar: Monthly calendar grid with visual indicators
- DayDetailsPanel: Selected day information (fixed height 520px)
- GeneralPanel: Tabbed interface for todos/reminders/routines
- ReminderBar: Horizontal upcoming reminders display
- FloatingLoginModal: Non-blocking authentication UI

### Data Flow
1. User interaction triggers Zustand action
2. State updates immediately (optimistic update)
3. UI re-renders automatically via subscriptions
4. Changes persist to localStorage
5. If authenticated, sync to backend API
6. Backend saves to SQLite database

## API Endpoints

### Authentication
- GET `/auth/google` - Initiate Google OAuth
- GET `/auth/google/callback` - OAuth callback handler
- GET `/auth/check` - Check authentication status
- POST `/auth/logout` - End session

### Data Sync
- POST `/api/sync/upload` - Upload local state to server
- GET `/api/sync/download` - Download server state
- Automatic conflict resolution (server wins)

## Design Philosophy

DayFlow combines three core principles:

1. **Calendar-First Navigation**: Time is the natural organizing principle for life. The calendar is the primary interface, not a secondary view.

2. **Color as Language**: Visual patterns communicate information faster than text. Color psychology guides the user's attention to what matters.

3. **Reflection + Planning**: What you did and what you'll do are equally important. The app balances retrospection with forward planning.

4. **Local-First Architecture**: App works immediately without barriers. Cloud sync is optional enhancement, not requirement.

## License

MIT

---

Built for mindful productivity
