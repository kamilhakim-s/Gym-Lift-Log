# Gym Workout Tracker

A web-based application for tracking gym workouts, exercises, and progression.

## Tech Stack

- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL + Drizzle ORM
- **Authentication**: Clerk
- **Deployment**: AWS EC2 + Nginx + PM2

## Project Structure

```
├── artifacts/
│   ├── api-server/       # Express API backend
│   ├── gym-tracker/      # React frontend
│   └── mockup-sandbox/   # UI component sandbox
├── lib/
│   ├── api-client-react/ # API client for React
│   ├── api-spec/         # API specifications
│   ├── api-zod/          # Zod schemas
│   └── db/               # Database schema and migrations
├── deploy.sh             # Deployment script
├── ec2-setup.sh          # EC2 initial setup script
├── ecosystem.config.js   # PM2 configuration
├── nginx.conf            # Nginx configuration
└── DEPLOYMENT.md         # Complete deployment guide
```

## Local Development

### Prerequisites
- Node.js 20+
- pnpm
- PostgreSQL

### Setup

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Setup environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your values
   ```

3. **Setup database:**
   ```bash
   cd lib/db
   pnpm run push
   cd ../..
   ```

4. **Start development servers:**
   ```bash
   # Terminal 1 - API Server
   cd artifacts/api-server
   pnpm run dev

   # Terminal 2 - Frontend
   cd artifacts/gym-tracker
   pnpm run dev
   ```

## Deployment to AWS EC2

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for complete step-by-step instructions.

### Quick Deploy Steps:

1. Launch EC2 instance (t2.micro - free tier)
2. Run `ec2-setup.sh` on the instance
3. Setup PostgreSQL database
4. Clone repository and configure `.env`
5. Run `./deploy.sh`

## Environment Variables

Required environment variables (see `.env.example`):

- `DATABASE_URL` - PostgreSQL connection string
- `CLERK_PUBLISHABLE_KEY` - Clerk authentication key
- `VITE_CLERK_PUBLISHABLE_KEY` - Clerk key for frontend
- `VITE_CLERK_PROXY_URL` - Clerk proxy URL
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment mode
- `BASE_PATH` - Frontend base path

## Features

- ✅ User authentication with Clerk
- ✅ Create and manage workout days
- ✅ Track exercises with sets, reps, and weight
- ✅ View workout history and progression
- ✅ Responsive design for mobile and desktop

## Scripts

- `pnpm run build` - Build all packages
- `pnpm run typecheck` - Type check all packages
- `./deploy.sh` - Deploy to production
- `./ec2-setup.sh` - Setup EC2 instance

## License

MIT
