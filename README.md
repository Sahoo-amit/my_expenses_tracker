# Kharcha — Daily Expense Tracker

A beautiful, full-featured daily expense tracker built with Next.js 14, NextAuth, Prisma (SQLite), and Recharts.

## Features

- 🔐 **Authentication** — Secure sign up / sign in with JWT sessions
- 💸 **Expense Tracking** — Add daily expenses with 12 categories
- 📊 **Analytics** — Bar charts, line charts, pie charts, category breakdowns
- 💰 **Income Tracking** — Set monthly income, view savings rate
- 📅 **Month-End Summary** — Full May 2026 financial report with tips
- 💡 **Smart Suggestions** — AI-style tips based on your spending patterns
- 🗑️ **Delete Transactions** — Remove incorrect entries

## Categories

**Daily Use:** Food & Meals, Petrol/Fuel, Snacks, Transport, Groceries, Shopping, Other

**Monthly/Recurring:** Mobile Recharge, Electricity Bill, Food Subscription, Streaming/OTT, Rent/EMI

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment
The `.env` file is already created. For production, change `NEXTAUTH_SECRET` to a random secure string.

### 3. Set up the database
```bash
npx prisma generate
npx prisma db push
```

### 4. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Register and start tracking
- Go to `/register` to create an account
- Set your monthly income in the **Income** section
- Start adding expenses from **Add Expense**
- Track everything in **Overview** and **Analytics**
- View your final report in **Month Summary**

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Auth:** NextAuth.js v4 with Credentials provider
- **Database:** Prisma ORM + SQLite (easy to swap to PostgreSQL)
- **Charts:** Recharts
- **Styling:** Tailwind CSS + custom CSS variables
- **Icons:** Lucide React
- **Fonts:** Playfair Display + DM Sans + JetBrains Mono

## Switching to PostgreSQL (Production)

Change `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

And update `.env`:
```
DATABASE_URL="postgresql://user:password@localhost:5432/kharcha"
```

## Month Context

This app starts tracking from **May 1, 2026**. The date inputs are capped to May 2026.
