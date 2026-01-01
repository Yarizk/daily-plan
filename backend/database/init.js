import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'dayflow.db');

// Ensure directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
export function initializeDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      gmail_refresh_token TEXT,
      gmail_access_token TEXT,
      gmail_token_expiry INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Day entries table
  db.exec(`
    CREATE TABLE IF NOT EXISTS day_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      journal_entry TEXT DEFAULT '',
      completed_routine_ids TEXT DEFAULT '[]',
      is_complete BOOLEAN DEFAULT 0,
      completion_percentage INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(user_id, date)
    )
  `);

  // Completed tasks table
  db.exec(`
    CREATE TABLE IF NOT EXISTS completed_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day_entry_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      is_complete BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (day_entry_id) REFERENCES day_entries(id) ON DELETE CASCADE
    )
  `);

  // Tomorrow plans table
  db.exec(`
    CREATE TABLE IF NOT EXISTS tomorrow_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day_entry_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      is_complete BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (day_entry_id) REFERENCES day_entries(id) ON DELETE CASCADE
    )
  `);

  // Reminders table
  db.exec(`
    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day_entry_id INTEGER NOT NULL,
      time TEXT,
      text TEXT NOT NULL,
      is_all_day BOOLEAN DEFAULT 0,
      email_sent BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (day_entry_id) REFERENCES day_entries(id) ON DELETE CASCADE
    )
  `);

  // General todos table
  db.exec(`
    CREATE TABLE IF NOT EXISTS general_todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      due_date TEXT,
      is_complete BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Routines table
  db.exec(`
    CREATE TABLE IF NOT EXISTS routines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      days_of_week TEXT NOT NULL,
      is_active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create indexes for better query performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_day_entries_user_date ON day_entries(user_id, date);
    CREATE INDEX IF NOT EXISTS idx_reminders_email_sent ON reminders(email_sent);
    CREATE INDEX IF NOT EXISTS idx_general_todos_user ON general_todos(user_id);
    CREATE INDEX IF NOT EXISTS idx_routines_user ON routines(user_id);
  `);

  console.log('✅ Database initialized successfully');
}

export default db;
