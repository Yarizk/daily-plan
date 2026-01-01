# DayFlow Backend

Node.js backend with SQLite database and Gmail integration for email reminders.

## Features

- ✅ SQLite database for data persistence
- ✅ Gmail OAuth2 authentication
- ✅ Automated email reminders
- ✅ Data sync between frontend and backend
- ✅ RESTful API endpoints
- ✅ Session-based authentication

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Gmail OAuth

#### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or select existing)
3. Enable the **Gmail API**:
   - Go to "APIs & Services" → "Library"
   - Search for "Gmail API"
   - Click "Enable"

#### Step 2: Create OAuth Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. Choose "Web application"
4. Add authorized redirect URIs:
   ```
   http://localhost:3001/auth/google/callback
   ```
5. Copy the **Client ID** and **Client Secret**

#### Step 3: Configure Consent Screen

1. Go to "OAuth consent screen"
2. Choose "External" (for testing)
3. Fill in app name: "DayFlow"
4. Add your email as test user
5. Add scopes:
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/userinfo.email`

### 3. Environment Variables

Create a `.env` file in the `backend` folder:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=3001
NODE_ENV=development

DATABASE_PATH=./database/dayflow.db

# From Google Cloud Console
GMAIL_CLIENT_ID=your_client_id.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=your_client_secret

GMAIL_REDIRECT_URI=http://localhost:3001/auth/google/callback
GMAIL_USER=your-email@gmail.com

# Generate random string
SESSION_SECRET=generate_a_random_secret_here

FRONTEND_URL=http://localhost:5173
```

### 4. Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:3001`

## API Endpoints

### Authentication

#### `GET /auth/google`
Get Gmail OAuth URL

**Response:**
```json
{
  "authUrl": "https://accounts.google.com/o/oauth2/v2/auth?..."
}
```

#### `GET /auth/google/callback`
OAuth callback (handled automatically)

#### `GET /api/auth/status`
Check authentication status

**Response:**
```json
{
  "authenticated": true,
  "email": "user@gmail.com"
}
```

#### `POST /api/auth/logout`
Logout current user

**Response:**
```json
{
  "success": true
}
```

### Data Sync

#### `POST /api/sync/upload`
Upload data from frontend to backend

**Request Body:**
```json
{
  "dayEntries": {
    "2025-01-01": {
      "date": "2025-01-01",
      "journalEntry": "Today was great!",
      "completedTasks": [...],
      "tomorrowPlans": [...],
      "reminders": [...],
      "isComplete": true,
      "completionPercentage": 100
    }
  },
  "generalToDos": [...]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Data synced successfully"
}
```

#### `GET /api/sync/download`
Download all data from backend

**Response:**
```json
{
  "dayEntries": {...},
  "generalToDos": [...]
}
```

### Reminders

#### `POST /api/reminders/test`
Send a test reminder email

**Response:**
```json
{
  "success": true,
  "message": "Test email sent!"
}
```

#### `POST /api/reminders/check`
Check and send due reminders (for cron jobs)

**Response:**
```json
{
  "success": true,
  "processed": 3,
  "results": [
    { "id": 1, "status": "sent" },
    { "id": 2, "status": "sent" }
  ]
}
```

## Database Schema

### Users Table
```sql
- id (PRIMARY KEY)
- email (UNIQUE)
- gmail_refresh_token
- gmail_access_token
- gmail_token_expiry
- created_at
- updated_at
```

### Day Entries Table
```sql
- id (PRIMARY KEY)
- user_id (FOREIGN KEY)
- date (UNIQUE per user)
- journal_entry
- is_complete
- completion_percentage
- created_at
- updated_at
```

### Related Tables
- `completed_tasks` - Tasks for each day
- `tomorrow_plans` - Plans for tomorrow
- `reminders` - Reminders with email tracking
- `general_todos` - General to-do items

## Setting Up Automated Reminders

### Option 1: Cron Job (Linux/Mac)

Add to crontab:
```bash
# Check every 15 minutes
*/15 * * * * curl -X POST http://localhost:3001/api/reminders/check
```

### Option 2: Windows Task Scheduler

Create a task that runs every 15 minutes:
```powershell
Invoke-WebRequest -Uri http://localhost:3001/api/reminders/check -Method POST
```

### Option 3: Node-Cron (In-App)

Add to `server.js`:
```javascript
import cron from 'node-cron';

// Check every 15 minutes
cron.schedule('*/15 * * * *', async () => {
  console.log('Checking reminders...');
  // Call reminder check logic
});
```

## Testing

### Test Gmail Connection

1. Start backend server
2. Visit: `http://localhost:3001/auth/google`
3. Copy the `authUrl` from response
4. Open in browser and authorize
5. You'll be redirected back

### Test Email Sending

```bash
curl -X POST http://localhost:3001/api/reminders/test \
  -H "Cookie: connect.sid=your_session_cookie"
```

## Development

### Database Location

SQLite database is stored at: `backend/database/dayflow.db`

### View Database

```bash
sqlite3 backend/database/dayflow.db

# Then run SQL queries
SELECT * FROM users;
SELECT * FROM day_entries;
SELECT * FROM reminders WHERE email_sent = 0;
```

### Reset Database

```bash
rm backend/database/dayflow.db
# Restart server - it will recreate the database
```

## Security Notes

⚠️ **Important:**
- Never commit `.env` file to git
- Keep `CLIENT_SECRET` secure
- Use HTTPS in production
- Set `secure: true` for cookies in production
- Regenerate `SESSION_SECRET` for production

## Production Deployment

1. Set `NODE_ENV=production`
2. Use secure session cookies
3. Enable HTTPS
4. Update `GMAIL_REDIRECT_URI` to production URL
5. Update `FRONTEND_URL` to production URL
6. Use a proper process manager (PM2, systemd)

## Troubleshooting

### "Error: invalid_grant"
- Refresh token expired
- Re-authenticate through `/auth/google`

### "Gmail API not enabled"
- Enable Gmail API in Google Cloud Console

### "Unauthorized"
- Check session cookie
- Re-authenticate

### "Database locked"
- Close other connections to SQLite
- Restart server

## License

MIT
