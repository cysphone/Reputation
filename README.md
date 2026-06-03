# BrandScope AI - Enterprise Reputation Intelligence

BrandScope AI is an enterprise-grade SaaS platform that provides real-time brand reputation intelligence, SEO health monitoring, and AI visibility scoring using advanced external integrations.

## 🚀 Current Project State & Architecture

The project has transitioned from a placeholder MVP to a real backend architecture utilizing the **Repository & Service Pattern**.

### Core Tech Stack
* **Framework:** Next.js 16 (App Router, Turbopack)
* **Authentication:** Clerk (with Webhook Syncing)
* **Database:** Neon PostgreSQL (Serverless)
* **ORM:** Prisma (v7, Library Engine, using the robust `@prisma/adapter-pg` driver)
* **UI/Styling:** Tailwind CSS, Shadcn UI, Lucide React
* **Hosting Prep:** Vercel

### External API Integrations (Service Layer)
* **Google Gemini AI SDK (`@google/genai`)**: Analyzes brand sentiment, estimated web mentions, and AI Overviews visibility (`gemini-2.5-flash`).
* **SerpAPI**: Fetches real-time organic search results to determine SEO Authority and Health Scoring.
* *(Deferred)*: Cloudflare R2 (for PDF storage), Google Business Profile OAuth.

## 🧠 Application Flow

We have implemented a **Search-Driven UX Flow** (similar to Ahrefs or Semrush) that bypasses rigid onboarding:

1. **Authentication:** User signs in via Clerk (Google OAuth supported).
2. **Empty State Hero:** If the user has no tracked workspaces, they are presented with a premium Search Hero on the Dashboard.
3. **Analysis Trigger:** The user enters a Brand Name or URL into the global search bar.
4. **Backend Orchestration (`src/app/actions.ts`)**:
   * A new `Workspace` is created and bound to the user in the PostgreSQL database.
   * `SeoIntelligenceService` is triggered to ping SerpAPI for SEO rankings.
   * `AiIntelligenceService` is triggered to ping Gemini for Sentiment and AI Visibility.
   * Metrics are stored in the database via their respective Repositories (`AiRepository`, `SeoRepository`).
5. **Dashboard Rendering (`page.tsx`)**:
   * The Next.js Server Component securely fetches the live `SeoMetrics` and `AiVisibilityMetrics` directly from Prisma.
   * The UI calculates a dynamic "Overall Reputation Score" based on the aggregated data.

## 📂 Folder Structure

* `src/app/(dashboard)`: Contains the Server Components for the main UI and data fetching.
* `src/app/api/webhooks/clerk`: Secure endpoint that listens to Clerk events and syncs users into the PostgreSQL database.
* `src/components/dashboard`: Contains the custom `BrandSearchHero` and other widgets.
* `src/lib/prisma`: Contains the robust Prisma Client singleton, configured to forcibly inject `dotenv` to bypass Next.js Turbopack edge cases during Server Action instantiation.
* `src/repositories`: Contains the Data Access Layer (e.g., `BaseRepository`, `AiRepository`, `SeoRepository`).
* `src/services`: Contains the Business Logic & External API hooks (e.g., `AiIntelligenceService`, `SeoIntelligenceService`).

## 🛠 Local Development

1. Ensure your `.env.local` is populated with `DATABASE_URL`, `GEMINI_API_KEY`, `SERPAPI_API_KEY`, and Clerk keys.
2. Run `npm install`
3. Run `npx prisma generate`
4. Run `npm run dev`
