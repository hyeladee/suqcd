# Environment Configuration

## API Configuration

The frontend application uses environment variables to configure the API base URL for different environments.

### Environment Variables

- `NEXT_PUBLIC_API_BASE_URL`: The base URL for the Django API backend

### Development Setup

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` to set your API base URL:
   ```env
   # For local development
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

   # For production
   NEXT_PUBLIC_API_BASE_URL=https://your-api-domain.com
   ```

### Environment Files

- `.env.example` - Template with all required environment variables
- `.env.local` - Local development environment (ignored by git)
- `.env` - Default environment (if needed for production)

### Important Notes

- The `NEXT_PUBLIC_` prefix is required for client-side access in Next.js
- Environment variables are loaded automatically by Next.js
- Changes to environment variables require a restart of the development server
- In production, set these variables in your deployment environment (Vercel, Docker, etc.)

### Debugging Configuration

The application logs the current configuration in development mode. Check the browser console for:
```
SUQCD Configuration: {
  apiBaseUrl: "http://localhost:8000",
  nodeEnv: "development",
  isDevelopment: true,
  isProduction: false
}
```

### Testing API Connection

After configuring the environment variables, you can test the API connection by:

1. Starting the Django backend on the configured URL
2. Starting the Next.js frontend: `npm run dev`
3. Attempting to log in through the frontend
4. Checking the browser console for API request logs