# InsightAI — Conversational Business Intelligence

InsightAI lets you ask natural-language questions about your data and instantly receive fully-formed, interactive dashboards. No SQL required. No configuration needed. Just type a question, and InsightAI queries the dataset, picks the right charts, and renders an analytics report in seconds.

---

## Features

- **Natural Language Querying** — Ask questions in plain English; the AI generates and runs the SQL automatically.
- **Interactive Dashboards** — Bar, line, pie, and doughnut charts with zoom, pan, and legend toggle support.
- **KPI Cards** — AI-extracted key metrics with trend indicators displayed above every dashboard.
- **Deep Dive Analysis** — One-click web-grounded analysis that explains *why* trends are happening using real market context.
- **Voice Input** — Ask questions with your microphone using the Web Speech API.
- **Dark / Light Theme** — System-aware toggle for comfortable use in any environment.
- **Export** — Download dashboards as PNG, PDF, or raw data as CSV.
- **Session History** — Quickly re-visit previous queries from a slide-in sidebar.
- **Data Table View** — Switch from charts to a raw tabular view of query results.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Tailwind CSS v4 |
| Charts | Chart.js 4, react-chartjs-2, chartjs-plugin-zoom |
| Animation | Motion (Framer Motion) |
| Backend | Node.js, Express |
| Database | better-sqlite3 (in-memory) |
| AI | Google Gemini API (`@google/genai`) |
| Build | Vite 6 |

---

## Project Structure

```
insightai/
├── src/
│   ├── components/         # React UI components
│   │   ├── App.tsx              # Root component and query orchestration
│   │   ├── ChatAssistant.tsx    # Right-side chat panel
│   │   ├── ChartRenderer.tsx    # Memoised Chart.js wrapper
│   │   ├── DashboardView.tsx    # Dashboard, KPIs, insights, export
│   │   ├── EmptyState.tsx       # Landing screen with preset queries
│   │   ├── HistorySidebar.tsx   # Session history slide-in panel
│   │   ├── KPICard.tsx          # Individual KPI metric card
│   │   ├── LoadingIndicator.tsx # Step-by-step progress indicator
│   │   └── SchemaModal.tsx      # Dataset schema viewer
│   ├── hooks/              # Custom React hooks
│   │   ├── useOutsideClick.ts
│   │   ├── useSpeechRecognition.ts
│   │   └── useTheme.ts
│   ├── services/           # API and AI service modules
│   │   ├── analyticsEngine.ts  # Gemini integration (SQL gen, dashboard, deep dive)
│   │   ├── api.ts              # Backend REST client
│   │   └── exportService.ts    # PNG / PDF / CSV export helpers
│   ├── styles/
│   │   └── globals.css         # Tailwind base, theme tokens, component classes
│   ├── types/
│   │   └── index.ts            # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── chartConfig.ts      # Chart.js scale and plugin builders
│   │   └── index.ts            # Shared utilities (cn, withRetry, etc.)
│   ├── App.tsx             # Application root
│   └── main.tsx            # React entry point
├── server.ts               # Express server + Vite dev middleware
├── claims_data.csv         # Insurance claims dataset
├── .env.example            # Environment variable template
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- **Node.js** v18 or later
- A **Gemini API key** — get one free at [aistudio.google.com](https://aistudio.google.com/app/apikey)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/insightai-conversational-bi.git
cd insightai-conversational-bi

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Open .env and set your GEMINI_API_KEY
```

### Running Locally

```bash
npm run dev
```

The app starts at **http://localhost:3000**. The backend and Vite dev server both run from the same process — no separate terminal needed.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | ✅ | Google Gemini API key |
| `PORT` | ❌ | Server port (default: `3000`) |
| `NODE_ENV` | ❌ | Set to `production` for deployments |

---

## Building for Production

```bash
npm run build
```

This outputs optimised static assets to `dist/`. The Express server in `server.ts` automatically switches to serving from `dist/` when `NODE_ENV=production`.

To test the production build locally:

```bash
NODE_ENV=production npm start
```

---

## Deployment

### Render

1. Connect your GitHub repo to [render.com](https://render.com).
2. Create a new **Web Service** and configure:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
3. Add `GEMINI_API_KEY` in the **Environment** section.

### Railway

1. Push your repo to GitHub and import it in [railway.app](https://railway.app).
2. Set `GEMINI_API_KEY` as an environment variable in the project settings.
3. Railway will detect and run the build and start commands from `package.json` automatically.

### VPS / Docker

```bash
git clone <your-repo>
cd insightai-conversational-bi
npm install
npm run build
NODE_ENV=production GEMINI_API_KEY=<your-key> npm start
```

> **Note:** Vercel and Netlify are not suitable for this project as it requires a persistent Node.js server for SQLite. Use Render, Railway, or a traditional VPS instead.

---

## Dataset

The included `claims_data.csv` contains Indian life insurance claims data from IRDAI (Insurance Regulatory and Development Authority of India). It covers:

- **21 columns** including insurer name, financial year, claim counts and amounts across all stages (intimated, paid, rejected, repudiated, pending).
- **Multiple years** of data enabling trend analysis.
- **Multiple insurers** enabling peer comparison (LIC, HDFC Life, SBI Life, ICICI Prudential, and more).

You can swap in your own CSV by replacing `claims_data.csv` at the project root. The server reads the column names dynamically, and the AI uses the schema to generate correct queries.

---

## Contributing

Pull requests are welcome. Please open an issue first for major changes.

---

## License

MIT
