# College Placement Management System

A comprehensive platform for managing campus recruitment and placements.

## 🎯 Project Overview

This system streamlines the entire campus placement process for:
- **Students** - Profile management, job discovery, application tracking
- **Recruiters** - Job posting, application management, round-based selection
- **TPO Admin** - Approvals, analytics, system management
- **TPO Department** - Student verification, department oversight

## 🚀 Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript, Prisma ORM
- **Database**: PostgreSQL (NeonDB) - includes file storage
- **Real-time**: Socket.io
- **Architecture**: Monorepo

## 📁 Project Structure

```
placement-system/
├── frontend/          # React application
├── backend/           # Node.js API
├── shared/            # Shared types and utilities
├── docs/              # Documentation (not in git)
└── scripts/           # Utility scripts
```

## 🔧 Setup Instructions

### Prerequisites

- Node.js 18+ LTS
- npm 9+
- PostgreSQL 15+ or NeonDB account

### Installation

```bash
# Install dependencies
npm install

# Install workspace dependencies
npm install --workspaces

# Setup environment variables
cp .env.example .env.development
# Edit .env.development with your configuration

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed database (optional)
npm run prisma:seed
```

### Development

```bash
# Start both frontend and backend
npm run dev

# Start frontend only
npm run dev:frontend

# Start backend only
npm run dev:backend

# Run tests
npm run test

# Lint code
npm run lint
```

## 📚 Documentation

Documentation is available in the `docs/` directory (excluded from git):
- Project structure and architecture
- Database schema and models
- API endpoints and specifications
- Role-based feature specifications
- Development guidelines

## 🔐 Security

- All sensitive files are excluded via `.gitignore`
- Environment variables must never be committed
- Follow security best practices for authentication and data handling

## 📝 License

This project is proprietary and confidential. See [LICENSE](LICENSE) for details.

**⚠️ IMPORTANT**: Unauthorized use, reproduction, modification, or distribution is strictly prohibited.

## 👥 Contributors

Authorized Development Team Only

---

**Status**: 🚧 In Development  
**Version**: 1.0.0
