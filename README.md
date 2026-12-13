# MoneyWise — Pocket Money and Savings Tracker

**Submission for upGrad Ignite AI Buildathon (IAIB) 2026 — Problem Statement 01 (Financial Literacy)**

MoneyWise is a responsive, browser-based personal finance tracker built for students to record pocket money received and daily expenses, visualize spending across categories, and plan daily savings toward a target goal date—with zero login required and full browser persistence.

## Submission Links
* **Live App URL:** [Paste your live Vercel / Netlify link here]
* **Demo Video (Unlisted):** [Paste your YouTube / Google Drive video link here]

---

## Core Features (F1–F6)
* **F1 — Add an Entry with Validation:** Log transactions with Date, Money In / Out, Category (*Pocket Money, Food & Snacks, Travel, Books, Entertainment, Other*), Amount (₹), and an optional Note. Rejects blank fields, zero or negative numbers, and invalid dates.
* **F2 — Persistent Saved History:** Displays all records sorted newest-first using browser `localStorage`, ensuring entries remain saved after refreshing or closing the browser without requiring a server or login.
* **F3 — Instant Edit & Delete:** Edit or remove any entry with immediate updates to totals, charts, savings goal progress, and smart alerts.
* **F4 — Filter & Search:** Filter transactions by Category, Transaction Type, Date Range (including a quick *"This Week"* last-7-days filter), or keyword search.
* **F5 — Savings Goal & Interactive Dashboard:** Displays Total Received, Total Spent, Current Balance, a Savings Goal Progress Bar, and a Category Spending Breakdown Chart.
* **F6 — Dynamic Smart Alerts:**
  * Calculates the exact daily savings amount required to reach the goal by the target date (e.g., *"Save ₹49 a day to reach your goal in 20 days."*).
  * Automatically calculates the highest spending category share (e.g., *"Food & Snacks is 34% of your spending."*).
  * Tracks weekly spending and daily logging activity.

## Bonus Features
* **No-Spend Streak:** Tracks consecutive days with ₹0 spent.
* **Smart Money Coach:** On-device rule-based financial tips tailored to the user's spending and savings goal (no external API keys used).
* **Sample Data Controls:** Includes pre-loaded fictional data (*Kabir's Headphones Goal*) plus one-click *Load Sample Data* and *Clear All Data* buttons.

---

## Screenshots
> *(Upload `desktop.png` and `mobile.png` to your repository to display them below)*

![MoneyWise Dashboard](desktop.png)

---

## Tools, AI Builders & Libraries Used
Per IAIB 2026 guidelines, all tools and libraries used to build and deploy this project are listed below:
* **AI App Builder:** Google AI Studio (Build Mode)
* **Frontend Framework:** React, TypeScript
* **Styling & Icons:** Tailwind CSS, Lucide React
* **Charts:** Recharts
* **Build Tool & Hosting:** Vite, [Vercel / Netlify — replace with whichever you used]

---

## Run Locally
```bash
npm install
npm run dev
