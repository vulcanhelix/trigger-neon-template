# Trigger.dev + Neon Template

Starter template for building Trigger.dev tasks with Neon PostgreSQL and Prisma.

## Quick Start

### 1. Clone and Install

```bash
npx degit your-username/trigger-neon-template my-project
cd my-project
npm install
```

### 2. Configure Environment

```bash
# Copy template
cp .env.example .env

# Copy shared secrets (if you have them)
# cp ~/.secrets/trigger-stack.env .env

# Edit project-specific values:
# - TRIGGER_SECRET_KEY (from Trigger.dev dashboard)
# - GOOGLE_SHEET_ID (if using sheets)
```

### 3. Configure Trigger.dev Project

1. Go to [Trigger.dev Dashboard](https://cloud.trigger.dev)
2. Create a new project
3. Copy the project ID to `trigger.config.ts`
4. Copy the dev secret key to `.env`

### 4. Setup Database

```bash
# Pull existing tables from Neon (if shared DB)
npm run db:pull

# Or push new schema
npm run db:push

# Generate Prisma client
npm run db:generate
```

### 5. Run Development

```bash
npm run dev
```

## Project Structure

```
├── .agent/workflows/        # Agent workflow instructions
├── prisma/
│   └── schema.prisma        # Database schema
├── src/
│   ├── lib/
│   │   └── database.ts      # DB service layer
│   └── trigger/
│       └── example.ts       # Your tasks
├── trigger.config.ts        # Trigger.dev config
├── prisma.config.ts         # Prisma config
└── .env                     # Environment vars (gitignored)
```

## Shared vs Project-Specific

| Type | Shared Across Projects | Project-Specific |
|------|------------------------|------------------|
| Database | ✅ DATABASE_URL | |
| API Keys | ✅ TAVILY, APOLLO, etc. | |
| Trigger.dev | | ✅ TRIGGER_SECRET_KEY |
| Google Sheets | | ✅ GOOGLE_SHEET_ID |
| Slack | | ✅ SLACK_CHANNEL_ID |

## Database Tables

**Shared tables** (all projects can read/write):
- `Company` - deduplicated by domain
- `Lead` - deduplicated by email
- `LeadSource` - tracks which workflow found each lead

**Project tables** (add your own):
- `WorkflowRun` - example, customize as needed

## Commands

```bash
npm run dev          # Start Trigger.dev dev server
npm run deploy       # Deploy to Trigger.dev
npm run db:pull      # Pull schema from database
npm run db:push      # Push schema to database
npm run db:generate  # Generate Prisma client
npm run db:studio    # Open Prisma Studio
npm run typecheck    # Run TypeScript checks
```

## Workflows

Run `/prisma-deployment` if you encounter Prisma deployment issues.
