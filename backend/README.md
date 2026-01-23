# College Placement Management System - Backend

A secure backend API for managing college placement processes.

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- PostgreSQL >= 14.0
- npm >= 9.0.0

### Installation

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Configure your .env file

# Setup database
npm run prisma:generate
npm run prisma:migrate

# Start development server
npm run dev
```

## 📋 Available Scripts

```bash
npm run dev              # Start development server
npm run build            # Build for production
npm start                # Start production server
npm test                 # Run tests
npm run prisma:studio    # Open database GUI
```

## 🏗️ Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express.js
- **Database:** PostgreSQL + Prisma ORM
- **Real-time:** Socket.io
- **Validation:** Zod
- **Authentication:** JWT

## 📁 Project Structure

```
backend/
├── src/              # Source code
├── tests/            # Test files
├── prisma/           # Database schema and migrations
└── docs/             # Additional documentation
```

## 🔒 Security

This application implements industry-standard security practices including:
- Authentication and authorization
- Input validation and sanitization
- Rate limiting
- Secure file handling

## 📝 Environment Configuration

Required environment variables:
- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - JWT signing secret
- Additional configuration as needed

See `.env.example` for complete list.

## 🧪 Testing

```bash
npm test                 # Run all tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
```

## 📚 Documentation

For detailed documentation, please refer to the internal documentation or contact the development team.

## 🤝 Contributing

Please follow the established coding standards and submit pull requests for review.

## 📞 Contact

For questions or support, contact the development team.

---

**Note:** This is an internal project. Detailed implementation documentation is available to authorized team members only.
