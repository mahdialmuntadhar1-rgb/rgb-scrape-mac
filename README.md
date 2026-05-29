# Bilad Directory Pipeline (Iraqi Business Data Collection & Scraping Platform)

A highly scalable, modern, and production-ready business discovery, collection, and normalization pipeline designed specifically for crawling public Iraqi business listings. Fits with Cloudflare Workers serverless architecture.

## 🏗️ Production System Architecture

The production platform uses a serverless, event-driven decoupled grid on Cloudflare:

```text
  Frontend Admin (SPA)
        ↓  (API Requests)
  Cloudflare Workers (Router & Worker API)
        ↓  (Enqueue Job Payload)
  Cloudflare Queues (Asynchronous Scraping Jobs)
        ↓  (Ingests)
  Scraper Worker (Google Maps, FB, IG, Web Direct Scraping)
        ↓
  Normalization Engine (Sets Standard Arabic Text & Transforms Phone to +9647XXXXXXXXX)
        ↓
  Deduplication Engine (Calculates Haversine GPS distances & Keyword token matching overlap)
        ↓
  ├─ [Match Detected]  → Flagged in "duplicate_flags" → Queue Moderation Board
  └─ [Clean Listing]   → Commit to Cloudflare D1 Relational DB (SQL) or R2 Image Bucket
```

---

## 🛠️ Environment Setup & Settings

Make sure to populate your server environment with the following keys inside `.env` or using Wrangler secrets:

```env
# Google Gemini api key used by our server-side text models to enrich listings
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"

# Self-referential deployment URL for callback redirections
APP_URL="YOUR_HOSTING_URL"
```

To configure environment variables on Cloudflare:
```bash
wrangler secret put GEMINI_API_KEY
```

---

## 🚀 Production Deployment Instructions

Follow these instructions to deploy this exact workspace layout to your live Cloudflare infrastructure:

### 1. Provision Cloudflare D1 SQL Database
Execute the following wrangler utility to set up your database cluster:
```bash
wrangler d1 create bilad-directory-db
```
Wrangler will print your database configurations. Append them to your `wrangler.toml`:
```toml
[[d1_databases]]
binding = "DB"
database_name = "bilad-directory-db"
database_id = "YOUR_D1_DATABASE_ID_FROM_CONSOLE"
```

### 2. Bootstrapping Database Relational Schema
Bootstrap your SQL tables by executing our bundled migrations SQL directly on the live D1 node:
```bash
wrangler d1 execute bilad-directory-db --file=./worker/db/schema.sql
```

### 3. Provision Cloudflare R2 Storage Bucket
Create a private object storage bucket to upload and optimize crawled business banner photos:
```bash
wrangler r2 bucket create bilad-images-bucket
```
Link this inside your `wrangler.toml`:
```toml
[[r2_buckets]]
binding = "BUCKET"
bucket_name = "bilad-images-bucket"
```

### 4. Setup Cloudflare Queues for Jobs Ingestion
Provision the serverless queue to handle backpressure and retry intervals for long scraper tasks:
```bash
wrangler queues create bilad-scraping-queue
```
Add the binding to your `wrangler.toml`:
```toml
[[queues.producers]]
queue = "bilad-scraping-queue"
binding = "SCRAPE_QUEUE"

[[queues.consumers]]
queue = "bilad-scraping-queue"
max_batch_size = 10
max_batch_timeout = 30
```

### 5. Final Worker Deployment
With your environment binded, deploy your core Cloudflare Worker seamlessly:
```bash
wrangler deploy
```

---

## 💻 Local Sandbox Platform Execution

To test the complete collection workflow inside your sandbox container (which automatically simulates active Workers intervals, enqueues queue jobs, and maps SQLite collections):

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Start Dev Server**:
   ```bash
   npm run dev
   ```
This maps our backend port to `0.0.0.0:3000` so you can instantly preview the platform right in the browser!
