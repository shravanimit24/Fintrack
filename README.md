# FinTrack: Smart Personal Finance & Expense Tracker

A full-stack web app that helps students and young professionals track expenses, manage budgets and understand their spending habits, with forecasting and AI-powered insights.

## Live links

| What | Link |
| Live app (frontend, Vercel) | https://vercel.com/new/shravanimit24s-projects/success?auto-redirect=true&developer-id=&external-id=&redirect-url=&branch=main&deploymentUrl=fintrack-7xs3j19n7-shravanimit24s-projects.vercel.app&projectName=fintrack&s=https%3A%2F%2Fgithub.com%2Fshravanimit24%2FFintrack&gitOrgLimit=&hasTrialAvailable=1&totalProjects=2&flow-id=5PycNqMxK7I4XPmTgG9UV&teamSlug=shravanimit24s-projects |
| API (backend, Render) | Yhttps://dashboard.render.com/web/srv-dcban60u01pc73fpcekg/deploys/dep-dcbb9fvlk1mc73cvnqr0?r=2026-12-07%4013%3A28%3A35%7E2026-12-07%4013%3A30%3A59 |
| Source code (GitHub) | https://github.com/shravanimit24/Fintrack |

> The backend runs on a free Render plan, so the first request after a period of inactivity can take 30 to 60 seconds while it wakes up.

## Features

- Register and log in securely (hashed passwords, JWT tokens)
- Add, edit and delete transactions (income and expenses) with categories
- Monthly budget with a progress bar and over-budget warning
- Dashboard with income, spending and balance summaries
- Spending trends: weekly and daily line chart, category breakdown, insights card
- Pastel pink, yellow and blue theme .
- Responsive layout: sidebar on desktop, bottom navigation bar on phones

### Smart tools

- **Spending forecast:** predicts next month's spending using linear regression on past monthly totals
- **Auto-categorisation:** suggests a category from the transaction title (TF-IDF and logistic regression, trained on starter words plus your own history)
- **Unusual spending alerts:** flags expenses far above your normal amount for that category
- **AI insight and chat:** short insights and answers to questions about your own spending, generated from a summary of your data
- **Statement import:** upload a bank statement (CSV, or a text-based PDF), review the rows, then save them

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Recharts, plain CSS (Bricolage Grotesque font) |
| Backend | Node.js, Express 5, JWT, bcryptjs, Multer |
| Database | MongoDB Atlas with Mongoose |
| ML service | Python, FastAPI, scikit-learn, pandas, NumPy, pdfplumber |
| Hosting | Vercel (frontend), Render (backend and ML service), MongoDB Atlas (database) |
| Tools | Git and GitHub |

## Project structure

```
fintrack/
├── backend/        Express API (auth, transactions, budget, smart routes)
├── frontend/       React app (dashboard, charts, smart tools)
└── ml-service/     Python service (forecast, categorise, anomalies, import)
```

## How it was deployed

1. **Database:** a free MongoDB Atlas cluster. Network Access allows connections from `0.0.0.0/0` so the hosted backend can reach it.
2. **Code:** pushed to GitHub. A `.gitignore` keeps `.env` files and `node_modules` out of the repository.
3. **Backend (Render Web Service):**
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment variables: `MONGO_URI`, `JWT_SECRET` (and optionally `ML_URL`, `ANTHROPIC_API_KEY`)
4. **ML service (Render Web Service):**
   - Root Directory: `ml-service`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. **Frontend (Vercel):**
   - Root Directory: `frontend` (Vite is detected automatically)
   - Environment variable: `VITE_API_URL` set to the Render backend address plus `/api`
6. Every `git push` to the `main` branch redeploys the hosted services automatically.

## Run it locally

You need Node.js (LTS), Python 3.10+ and a free MongoDB Atlas cluster.

**1. Backend**

```
cd backend
npm install
```

Create a file named `.env` in the `backend` folder:

```
MONGO_URI=your-mongodb-atlas-connection-string
JWT_SECRET=any-long-random-text
PORT=5000
ML_URL=http://localhost:8000
ANTHROPIC_API_KEY=optional-key-for-ai-features
```

Then start it:

```
npm run dev
```

**2. Frontend**

```
cd frontend
npm install
npm run dev
```

Open the link it prints, usually http://localhost:5173.

**3. ML service**

```
cd ml-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --port 8000
```

On Mac or Linux, use `source venv/bin/activate` instead of the activate line.

## API overview

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET, POST | `/api/transactions` | List (by month) and add transactions |
| PUT, DELETE | `/api/transactions/:id` | Edit and delete a transaction |
| GET, PUT | `/api/budget` | Read and set the monthly budget |
| GET | `/api/smart/forecast` | Next month's predicted spending |
| POST | `/api/smart/categorize` | Suggest a category for a title |
| GET | `/api/smart/anomalies` | Unusual expenses |
| POST | `/api/smart/insight`, `/api/smart/chat` | AI insight and questions |
| POST | `/api/smart/import` | Parse a bank statement file |

All routes except register and login need a valid login token.

## What I learned

- Building a REST API with authentication and protected routes
- Designing a responsive dashboard with data visualisation
- Serving machine learning models from a Python microservice
- Deploying a multi-service app across Vercel, Render and MongoDB Atlas

## Author

**Shravani Bhatnagar**
https://fintrack-zeta-gilt.vercel.app   - Link to access.
