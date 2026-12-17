# Crystal People (Lite)

Monthly performance check-in prototype for Crystal Group's 20-person Cold Chain operations team.

- **Stack**: Next.js 15 (App Router, TypeScript, Tailwind CSS), Supabase (PostgreSQL), Free AI API (Google Gemini 2.5 Flash or Groq Llama 3.3 70B)
- **Docs**:
  - [One-Page Technical Document](./docs/TECHNICAL_DOC.md)
  - [Submission Note (AI Rationale & Improvements)](./docs/SUBMISSION_NOTE.md)

## Quick Start

### 1. Create a Free Supabase Project & Run Schema
1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql).
3. *(Optional)* Run [`supabase/seed.sql`](./supabase/seed.sql) in SQL Editor — or click **"Load Sample History"** inside the app UI once connected.

### 2. Get a Free AI API Key
- **Option A (Recommended)**: Create a free Gemini API key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey).
- **Option B**: Create a free Groq API key at [console.groq.com](https://console.groq.com).

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your keys:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
AI_PROVIDER=gemini
GEMINI_API_KEY=your-free-gemini-api-key
GEMINI_MODEL=gemini-3.5-flash-lite
```

### 4. Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` and sign in with one click as **Manager (Ananya Rao)** or any of the **20 Employees**.

## Deploy to Vercel (Free Hosting)
1. Push this repository to GitHub.
2. Import the repo into [vercel.com](https://vercel.com).
3. Add the environment variables from `.env.local` in Vercel Project Settings.
4. Deploy and share the hosted URL!
