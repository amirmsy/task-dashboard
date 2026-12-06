# Task Dashboard

A personal task history and results dashboard built with Next.js 14, deployed on Vercel with Neon PostgreSQL.

## Features

- 📋 **Task Management** - Create, read, update, delete tasks
- 🔍 **Search & Filter** - Full-text search, category and status filters
- 📊 **Rich Results** - Support for images, links, files, JSON metadata
- 📱 **Responsive** - Works on mobile, tablet, and desktop
- 🌙 **Dark Mode** - Automatic system preference detection
- 🔐 **Persistent Storage** - Neon PostgreSQL database
- 🚀 **Auto Deploy** - GitHub Actions → Vercel

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Database**: Neon PostgreSQL (serverless)
- **ORM**: Prisma
- **Deployment**: Vercel
- **CI/CD**: GitHub Actions

## Getting Started

### Prerequisites

- Node.js 20+
- Neon account (for database)
- Vercel account (for deployment)
- GitHub account (for CI/CD)

### Local Development

```bash
# Clone the repository
git clone https://github.com/yourusername/task-dashboard.git
cd task-dashboard

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your DATABASE_URL

# Push database schema
npm run db:push

# Seed sample data (optional)
npx ts-node scripts/seed.ts

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Database Schema

```prisma
model Task {
  id          String    @id @default(cuid())
  title       String
  description String    @db.Text
  category    String
  status      TaskStatus @default(PENDING)
  request     String    @db.Text
  results     String    @db.Text
  metadata    Json?
  images      String[]
  links       String[]
  files       String[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  completedAt DateTime?

  @@index([createdAt(sort: Desc)])
  @@index([category])
  @@index([status])
}

enum TaskStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
  FAILED
}
```

### Deployment

1. Push to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard:
   - `DATABASE_URL` - Neon connection string
   - `NEXT_PUBLIC_APP_URL` - Production URL
4. Deploy

### GitHub Actions

The workflow in `.github/workflows/deploy.yml` automatically deploys to Vercel on push to main.

Required GitHub Secrets:
- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`
- `DATABASE_URL`
- `NEXT_PUBLIC_APP_URL`

## Project Structure

```
src/
├── app/
│   ├── api/tasks/           # REST API routes
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Main dashboard page
├── components/
│   ├── dashboard/           # Dashboard-specific components
│   ├── task/                # Task-related components
│   └── ui/                  # Base UI components
├── lib/
│   ├── prisma.ts            # Prisma client singleton
│   ├── types.ts             # TypeScript types
│   └── utils.ts             # Utility functions
└── scripts/
    └── seed.ts              # Database seeding script
```

## License

MIT