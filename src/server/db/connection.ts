import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, '../../../english-maker.db');
const db: Database.Database = new Database(dbPath);

// Initialize schema
export const initDb = () => {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      level INTEGER DEFAULT 1,
      xp INTEGER DEFAULT 0,
      is_admin INTEGER DEFAULT 0,
      role TEXT DEFAULT 'student',
      bio TEXT,
      phone TEXT,
      timezone TEXT,
      profile_picture_url TEXT,
      onboarding_completed INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Games table
  db.exec(`
    CREATE TABLE IF NOT EXISTS games (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT,
      template_id TEXT NOT NULL,
      config_json TEXT NOT NULL,
      owner_id TEXT,
      is_public BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(owner_id) REFERENCES users(id)
    )
  `);

  // Game Results table
  db.exec(`
    CREATE TABLE IF NOT EXISTS game_results (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      game_id TEXT NOT NULL,
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      xp_gained INTEGER NOT NULL,
      accuracy REAL NOT NULL,
      assignment_student_id TEXT,
      time_started DATETIME,
      time_completed DATETIME,
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(game_id) REFERENCES games(id)
    )
  `);

  // Leads table - for capturing potential students
  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      current_english_level TEXT,
      learning_goals TEXT,
      availability TEXT,
      preferred_contact TEXT,
      source TEXT,
      status TEXT DEFAULT 'new',
      notes TEXT,
      assigned_to TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(assigned_to) REFERENCES users(id)
    )
  `);

  // Courses table
  db.exec(`
    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      level TEXT,
      thumbnail_url TEXT,
      teacher_id TEXT,
      is_published INTEGER DEFAULT 0,
      order_index INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(teacher_id) REFERENCES users(id)
    )
  `);

  // Lessons table
  db.exec(`
    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      lesson_type TEXT,
      order_index INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(course_id) REFERENCES courses(id) ON DELETE CASCADE
    )
  `);

  // Content Materials table (videos and PDFs)
  db.exec(`
    CREATE TABLE IF NOT EXISTS content_materials (
      id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL,
      material_type TEXT NOT NULL,
      title TEXT NOT NULL,
      file_url TEXT NOT NULL,
      file_size INTEGER,
      duration INTEGER,
      thumbnail_url TEXT,
      order_index INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
    )
  `);

  // Assignments table
  db.exec(`
    CREATE TABLE IF NOT EXISTS assignments (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      game_id TEXT NOT NULL,
      course_id TEXT,
      lesson_id TEXT,
      teacher_id TEXT NOT NULL,
      due_date DATETIME,
      passing_score INTEGER DEFAULT 70,
      max_attempts INTEGER DEFAULT 3,
      is_published INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(game_id) REFERENCES games(id),
      FOREIGN KEY(course_id) REFERENCES courses(id),
      FOREIGN KEY(lesson_id) REFERENCES lessons(id),
      FOREIGN KEY(teacher_id) REFERENCES users(id)
    )
  `);

  // Assignment Students (many-to-many)
  db.exec(`
    CREATE TABLE IF NOT EXISTS assignment_students (
      id TEXT PRIMARY KEY,
      assignment_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      status TEXT DEFAULT 'assigned',
      attempts_count INTEGER DEFAULT 0,
      best_score INTEGER,
      best_result_id TEXT,
      submitted_at DATETIME,
      graded_at DATETIME,
      teacher_feedback TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
      FOREIGN KEY(student_id) REFERENCES users(id),
      FOREIGN KEY(best_result_id) REFERENCES game_results(id),
      UNIQUE(assignment_id, student_id)
    )
  `);

  // Enrollments table
  db.exec(`
    CREATE TABLE IF NOT EXISTS enrollments (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME,
      progress_percentage REAL DEFAULT 0,
      FOREIGN KEY(course_id) REFERENCES courses(id),
      FOREIGN KEY(student_id) REFERENCES users(id),
      UNIQUE(course_id, student_id)
    )
  `);

  // Lesson Progress table
  db.exec(`
    CREATE TABLE IF NOT EXISTS lesson_progress (
      id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      completed_at DATETIME,
      time_spent INTEGER DEFAULT 0,
      FOREIGN KEY(lesson_id) REFERENCES lessons(id),
      FOREIGN KEY(student_id) REFERENCES users(id),
      UNIQUE(lesson_id, student_id)
    )
  `);

  console.log('Database initialized successfully at', dbPath);
};

export default db;
