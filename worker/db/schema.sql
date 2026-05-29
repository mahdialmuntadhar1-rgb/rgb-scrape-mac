-- Iraqi Business Directory & Scraping Platform D1 Database Schema
-- Save as worker/db/schema.sql

-- 1. Governorates Table (Pre-seeded)
CREATE TABLE IF NOT EXISTS governorates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  capital TEXT,
  region TEXT -- Kurdistan, Central, South, etc.
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  parent_id INTEGER,
  FOREIGN KEY(parent_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 3. Core Business Listings Table
CREATE TABLE IF NOT EXISTS businesses (
  id TEXT PRIMARY KEY,
  business_name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  phone TEXT NOT NULL, -- Standardized to +964xxxxxxxxxx
  whatsapp TEXT,
  website TEXT,
  email TEXT,
  governorate_id INTEGER NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  category_id INTEGER NOT NULL,
  rating REAL DEFAULT 0.0,
  review_count INTEGER DEFAULT 0,
  operating_hours TEXT, -- JSON structure stored as string
  verified INTEGER DEFAULT 0, -- Boolean (0 or 1)
  source TEXT NOT NULL, -- googleMaps, facebook, instagram, website, etc.
  scraped_at TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(governorate_id) REFERENCES governorates(id),
  FOREIGN KEY(category_id) REFERENCES categories(id)
);

-- 4. Business Images R2 links
CREATE TABLE IF NOT EXISTS business_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_id TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_hero INTEGER DEFAULT 0,
  scraped_url TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(business_id) REFERENCES businesses(id) ON DELETE CASCADE
);

-- 5. Business Social Links Metadata
CREATE TABLE IF NOT EXISTS social_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_id TEXT UNIQUE NOT NULL,
  facebook TEXT,
  instagram TEXT,
  tiktok TEXT,
  linkedin TEXT,
  FOREIGN KEY(business_id) REFERENCES businesses(id) ON DELETE CASCADE
);

-- 6. Scrape Jobs (Tracks Cloudflare Queue Scraping Operations)
CREATE TABLE IF NOT EXISTS scrape_jobs (
  id TEXT PRIMARY KEY,
  governorate TEXT NOT NULL,
  category TEXT NOT NULL,
  source TEXT NOT NULL,
  status TEXT NOT NULL, -- PENDING, RUNNING, PAUSED, COMPLETED, FAILED, CANCELLED
  progress INTEGER DEFAULT 0,
  total_limit INTEGER DEFAULT 50,
  duplicates_found INTEGER DEFAULT 0,
  records_collected INTEGER DEFAULT 0,
  error_count INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- 7. Scrape Logs (Live auditing stream for workers)
CREATE TABLE IF NOT EXISTS scrape_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id TEXT NOT NULL,
  level TEXT DEFAULT 'INFO', -- INFO, WARNING, ERROR, SUCCESS
  message TEXT NOT NULL,
  timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(job_id) REFERENCES scrape_jobs(id) ON DELETE CASCADE
);

-- 8. Human Moderation & Review Queue Table
CREATE TABLE IF NOT EXISTS review_queue (
  id TEXT PRIMARY KEY,
  business_name TEXT NOT NULL,
  phone TEXT,
  whatsapp TEXT,
  website TEXT,
  email TEXT,
  governorate TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  category TEXT NOT NULL,
  subcategory TEXT,
  description TEXT,
  status TEXT DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
  source TEXT NOT NULL,
  scraped_at TEXT DEFAULT CURRENT_TIMESTAMP,
  raw_payload TEXT -- JSON containing original dump before normalization
);

-- 9. Duplicate Matches Flags
CREATE TABLE IF NOT EXISTS duplicate_flags (
  id TEXT PRIMARY KEY,
  review_item_id TEXT NOT NULL, -- From review_queue
  existing_business_id TEXT NOT NULL, -- From core businesses
  confidence REAL NOT NULL, -- matching percentage 0-100
  reason TEXT NOT NULL, -- "Exact phone match", "Name overlap + location" etc.
  checked INTEGER DEFAULT 0, -- Boolean (0 or 1)
  resolved_status TEXT, -- "merged", "dismissed"
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(review_item_id) REFERENCES review_queue(id) ON DELETE CASCADE,
  FOREIGN KEY(existing_business_id) REFERENCES businesses(id) ON DELETE CASCADE
);
