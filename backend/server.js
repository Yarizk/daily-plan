import express from 'express';
import cors from 'cors';
import session from 'express-session';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import db, { initializeDatabase } from './database/init.js';
import gmailService from './services/gmail.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(bodyParser.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'dayflow-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Initialize database
initializeDatabase();

// ============================================
// AUTHENTICATION ROUTES
// ============================================

// Get Gmail auth URL
app.get('/auth/google', (req, res) => {
  const authUrl = gmailService.getAuthUrl();
  res.json({ authUrl });
});

// Gmail OAuth callback
app.get('/auth/google/callback', async (req, res) => {
  try {
    const { code } = req.query;
    const tokens = await gmailService.getTokensFromCode(code);
    const email = await gmailService.getUserEmail(tokens.access_token);

    // Store or update user
    const stmt = db.prepare(`
      INSERT INTO users (email, gmail_refresh_token, gmail_access_token, gmail_token_expiry)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(email) DO UPDATE SET
        gmail_refresh_token = excluded.gmail_refresh_token,
        gmail_access_token = excluded.gmail_access_token,
        gmail_token_expiry = excluded.gmail_token_expiry,
        updated_at = CURRENT_TIMESTAMP
    `);

    stmt.run(
      email,
      tokens.refresh_token,
      tokens.access_token,
      Date.now() + (tokens.expiry_date || 3600 * 1000)
    );

    // Store user in session
    req.session.userEmail = email;

    res.redirect(`${process.env.FRONTEND_URL}?auth=success`);
  } catch (error) {
    console.error('Auth error:', error);
    res.redirect(`${process.env.FRONTEND_URL}?auth=error`);
  }
});

// Check auth status
app.get('/api/auth/status', (req, res) => {
  if (req.session.userEmail) {
    const user = db.prepare('SELECT email FROM users WHERE email = ?')
      .get(req.session.userEmail);
    res.json({ authenticated: true, email: user.email });
  } else {
    res.json({ authenticated: false });
  }
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// ============================================
// DATA SYNC ROUTES
// ============================================

// Get user ID helper
function getUserId(email) {
  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  return user?.id;
}

// Sync all data from frontend to backend
app.post('/api/sync/upload', (req, res) => {
  if (!req.session.userEmail) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const userId = getUserId(req.session.userEmail);
  const { dayEntries, generalToDos, routines } = req.body;

  const transaction = db.transaction(() => {
    // Sync day entries
    Object.entries(dayEntries).forEach(([date, entry]) => {
      // Insert or update day entry
      const dayStmt = db.prepare(`
        INSERT INTO day_entries (user_id, date, journal_entry, completed_routine_ids, is_complete, completion_percentage)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id, date) DO UPDATE SET
          journal_entry = excluded.journal_entry,
          completed_routine_ids = excluded.completed_routine_ids,
          is_complete = excluded.is_complete,
          completion_percentage = excluded.completion_percentage,
          updated_at = CURRENT_TIMESTAMP
      `);

      const completedRoutineIds = JSON.stringify(entry.completedRoutineIds || []);
      dayStmt.run(userId, date, entry.journalEntry, completedRoutineIds, entry.isComplete ? 1 : 0, entry.completionPercentage);

      // Get day entry ID
      const dayEntry = db.prepare('SELECT id FROM day_entries WHERE user_id = ? AND date = ?')
        .get(userId, date);

      // Clear existing tasks, plans, reminders
      db.prepare('DELETE FROM completed_tasks WHERE day_entry_id = ?').run(dayEntry.id);
      db.prepare('DELETE FROM tomorrow_plans WHERE day_entry_id = ?').run(dayEntry.id);
      db.prepare('DELETE FROM reminders WHERE day_entry_id = ?').run(dayEntry.id);

      // Insert tasks
      const taskStmt = db.prepare('INSERT INTO completed_tasks (day_entry_id, text, is_complete) VALUES (?, ?, ?)');
      entry.completedTasks.forEach(task => {
        taskStmt.run(dayEntry.id, task.text, task.isComplete ? 1 : 0);
      });

      // Insert plans
      const planStmt = db.prepare('INSERT INTO tomorrow_plans (day_entry_id, text, is_complete) VALUES (?, ?, ?)');
      entry.tomorrowPlans.forEach(plan => {
        planStmt.run(dayEntry.id, plan.text, plan.isComplete ? 1 : 0);
      });

      // Insert reminders
      const reminderStmt = db.prepare('INSERT INTO reminders (day_entry_id, time, text, is_all_day) VALUES (?, ?, ?, ?)');
      entry.reminders.forEach(reminder => {
        reminderStmt.run(dayEntry.id, reminder.time, reminder.text, reminder.isAllDay ? 1 : 0);
      });
    });

    // Sync general todos
    db.prepare('DELETE FROM general_todos WHERE user_id = ?').run(userId);
    const todoStmt = db.prepare('INSERT INTO general_todos (user_id, text, due_date, is_complete) VALUES (?, ?, ?, ?)');
    generalToDos.forEach(todo => {
      todoStmt.run(userId, todo.text, todo.dueDate || null, todo.isComplete ? 1 : 0);
    });

    // Sync routines
    if (routines) {
      db.prepare('DELETE FROM routines WHERE user_id = ?').run(userId);
      const routineStmt = db.prepare('INSERT INTO routines (user_id, text, days_of_week, is_active) VALUES (?, ?, ?, ?)');
      routines.forEach(routine => {
        routineStmt.run(userId, routine.text, JSON.stringify(routine.daysOfWeek), routine.isActive ? 1 : 0);
      });
    }
  });

  transaction();
  res.json({ success: true, message: 'Data synced successfully' });
});

// Download all data from backend to frontend
app.get('/api/sync/download', (req, res) => {
  if (!req.session.userEmail) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const userId = getUserId(req.session.userEmail);

  // Get all day entries
  const dayEntries = {};
  const entries = db.prepare(`
    SELECT * FROM day_entries WHERE user_id = ?
  `).all(userId);

  entries.forEach(entry => {
    // Get tasks
    const tasks = db.prepare('SELECT * FROM completed_tasks WHERE day_entry_id = ?')
      .all(entry.id)
      .map(t => ({
        id: String(t.id),
        text: t.text,
        isComplete: Boolean(t.is_complete),
        createdAt: t.created_at
      }));

    // Get plans
    const plans = db.prepare('SELECT * FROM tomorrow_plans WHERE day_entry_id = ?')
      .all(entry.id)
      .map(p => ({
        id: String(p.id),
        text: p.text,
        isComplete: Boolean(p.is_complete)
      }));

    // Get reminders
    const reminders = db.prepare('SELECT * FROM reminders WHERE day_entry_id = ?')
      .all(entry.id)
      .map(r => ({
        id: String(r.id),
        time: r.time,
        text: r.text,
        isAllDay: Boolean(r.is_all_day)
      }));

    dayEntries[entry.date] = {
      date: entry.date,
      journalEntry: entry.journal_entry,
      completedTasks: tasks,
      tomorrowPlans: plans,
      reminders: reminders,
      completedRoutineIds: JSON.parse(entry.completed_routine_ids || '[]'),
      isComplete: Boolean(entry.is_complete),
      completionPercentage: entry.completion_percentage
    };
  });

  // Get general todos
  const generalToDos = db.prepare('SELECT * FROM general_todos WHERE user_id = ?')
    .all(userId)
    .map(t => ({
      id: String(t.id),
      text: t.text,
      dueDate: t.due_date,
      isComplete: Boolean(t.is_complete),
      createdAt: t.created_at
    }));

  // Get routines
  const routines = db.prepare('SELECT * FROM routines WHERE user_id = ?')
    .all(userId)
    .map(r => ({
      id: String(r.id),
      text: r.text,
      daysOfWeek: JSON.parse(r.days_of_week),
      isActive: Boolean(r.is_active),
      createdAt: r.created_at
    }));

  res.json({ dayEntries, generalToDos, routines });
});

// ============================================
// REMINDER EMAIL ROUTES
// ============================================

// Send test reminder email
app.post('/api/reminders/test', async (req, res) => {
  if (!req.session.userEmail) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const user = db.prepare('SELECT * FROM users WHERE email = ?')
      .get(req.session.userEmail);

    if (!user.gmail_refresh_token) {
      return res.status(400).json({ error: 'Gmail not connected' });
    }

    const tokens = {
      refresh_token: user.gmail_refresh_token,
      access_token: user.gmail_access_token
    };

    await gmailService.sendReminderEmail(
      tokens,
      user.email,
      { text: 'Test Reminder', time: '09:00' },
      new Date().toLocaleDateString()
    );

    res.json({ success: true, message: 'Test email sent!' });
  } catch (error) {
    console.error('Error sending test email:', error);
    res.status(500).json({ error: error.message });
  }
});

// Check and send due reminders (cron job endpoint)
app.post('/api/reminders/check', async (req, res) => {
  try {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    // Get all pending reminders for today
    const reminders = db.prepare(`
      SELECT r.*, de.date, u.email, u.gmail_refresh_token, u.gmail_access_token
      FROM reminders r
      JOIN day_entries de ON r.day_entry_id = de.id
      JOIN users u ON de.user_id = u.id
      WHERE de.date = ? AND r.email_sent = 0 AND r.time <= ?
    `).all(today, currentTime);

    const results = [];

    for (const reminder of reminders) {
      try {
        const tokens = {
          refresh_token: reminder.gmail_refresh_token,
          access_token: reminder.gmail_access_token
        };

        await gmailService.sendReminderEmail(
          tokens,
          reminder.email,
          { text: reminder.text, time: reminder.time },
          reminder.date
        );

        // Mark as sent
        db.prepare('UPDATE reminders SET email_sent = 1 WHERE id = ?').run(reminder.id);
        results.push({ id: reminder.id, status: 'sent' });
      } catch (error) {
        console.error(`Failed to send reminder ${reminder.id}:`, error);
        results.push({ id: reminder.id, status: 'failed', error: error.message });
      }
    }

    res.json({ success: true, processed: results.length, results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(`🚀 DayFlow Backend running on http://localhost:${PORT}`);
  console.log(`📧 Gmail OAuth: ${process.env.GMAIL_CLIENT_ID ? 'Configured' : 'Not configured'}`);
  console.log(`💾 Database: ${process.env.DATABASE_PATH || 'default location'}`);
});

export default app;
