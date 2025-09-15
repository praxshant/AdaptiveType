# AdaptiveType Backend

This is the backend service for AdaptiveType, an intelligent typing performance optimizer with GenAI and xAI integration.

## Features

- User authentication and authorization
- Typing performance tracking and analytics
- AI-powered feedback and recommendations
- Exercise management
- Real-time typing analysis
- Email notifications

## Tech Stack

- Node.js with TypeScript
- Express.js
- Prisma ORM
- PostgreSQL
- JWT for authentication
- Nodemailer for emails
- Winston for logging
- Jest for testing

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- pnpm (recommended) or npm

## Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/adaptivetype.git
   cd adaptivetype/backend
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Set up environment variables**
   Copy `.env.example` to `.env` and update the values:
   ```bash
   cp .env.example .env
   ```

4. **Set up database**
   - Create a PostgreSQL database
   - Update the `DATABASE_URL` in `.env`

5. **Run database migrations**
   ```bash
   npx prisma migrate dev --name init
   ```

6. **Seed the database (optional)**
   ```bash
   pnpm seed
   # or
   npm run seed
   ```

## Running the Application

### Development

```bash
# Start the development server with hot-reload
pnpm dev
```

### Production

```bash
# Build the application
pnpm build

# Start the production server
pnpm start
```

## API Documentation

Once the server is running, you can access the API documentation at:

- Swagger UI: `http://localhost:3000/api-docs`
- OpenAPI spec: `http://localhost:3000/api-docs.json`

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Port to run the server on | `3001` |
| `DATABASE_URL` | PostgreSQL connection URL | - |
| `JWT_SECRET` | Secret key for JWT tokens | - |
| `JWT_EXPIRES_IN` | JWT token expiration time | `7d` |
| `SMTP_HOST` | SMTP server host | - |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_SECURE` | Use SSL/TLS | `false` |
| `SMTP_USER` | SMTP username | - |
| `SMTP_PASSWORD` | SMTP password | - |
| `CLIENT_URL` | Frontend URL for email links | `http://localhost:3000` |
| `XAI_API_KEY` | xAI API key | - |
| `XAI_API_URL` | xAI API base URL | `https://x.ai/api` |

## Testing

```bash
# Run tests
pnpm test

# Run tests with coverage
pnpm test:coverage

# Run tests in watch mode
pnpm test:watch
```

## Linting and Formatting

```bash
# Lint code
pnpm lint

# Format code
pnpm format

# Check types
pnpm type-check
```

## Database Management

### Prisma Studio

To explore and manage your database with a GUI:

```bash
npx prisma studio
```

### Generate Prisma Client

After making changes to your Prisma schema, generate the Prisma Client:

```bash
npx prisma generate
```

### Run Migrations

Create and apply a new migration:

```bash
npx prisma migrate dev --name your_migration_name
```

## Deployment

### Docker

Build and run with Docker:

```bash
docker-compose up -d --build
```

### PM2

Start with PM2 process manager:

```bash
# Start
pm2 start dist/index.js --name adaptivetype-backend

# Monitor
pm2 monit

# Logs
pm2 logs adaptivetype-backend
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
