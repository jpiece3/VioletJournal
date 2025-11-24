import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import pkg from 'pg';
const { Pool } = pkg;
import { type Express, type Request, type Response, type NextFunction } from 'express';

declare module 'express-session' {
  interface SessionData {
    authenticated?: boolean;
  }
}

export function setupPasswordProtection(app: Express) {
  // Validate required environment variables
  const SITE_PASSWORD = process.env.SITE_PASSWORD;
  const SESSION_SECRET = process.env.SESSION_SECRET;
  const DATABASE_URL = process.env.DATABASE_URL;
  
  if (!SITE_PASSWORD) {
    throw new Error('SITE_PASSWORD environment variable must be set for production password protection. Please set it in the Secrets panel.');
  }

  if (!SESSION_SECRET) {
    throw new Error('SESSION_SECRET environment variable must be set for secure session management. Please set it in the Secrets panel.');
  }

  if (!DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable must be set for session storage. Please ensure the database is configured.');
  }

  // Setup PostgreSQL session store with connection pool
  const PgStore = connectPgSimple(session);
  const pool = new Pool({
    connectionString: DATABASE_URL
  });

  // Setup session middleware with PostgreSQL store
  app.use(session({
    store: new PgStore({
      pool,
      tableName: 'session',
      createTableIfMissing: true  // Let connect-pg-simple handle table creation
    }),
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { 
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production'
    }
  }));

  // Login page route
  app.get('/login', (req: Request, res: Response) => {
    if (req.session.authenticated) {
      return res.redirect('/');
    }
    
    const error = req.query.error === '1';
    
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Violet - Login</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            min-height: 100vh;
            background: linear-gradient(to bottom, #FDFBF7, #F8F6F3, #FDFBF7);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 1rem;
          }
          .container {
            max-width: 400px;
            width: 100%;
            background: rgba(255, 255, 255, 0.9);
            backdrop-filter: blur(10px);
            border-radius: 1rem;
            padding: 3rem 2rem;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
          }
          h1 {
            font-family: 'Lora', Georgia, serif;
            font-size: 2rem;
            color: #333;
            text-align: center;
            margin-bottom: 0.5rem;
          }
          p {
            text-align: center;
            color: #666;
            font-style: italic;
            margin-bottom: 2rem;
            font-size: 0.9rem;
          }
          form {
            display: flex;
            flex-direction: column;
            gap: 1rem;
          }
          input {
            padding: 0.875rem 1rem;
            border: 1px solid #E6E6FA;
            border-radius: 0.5rem;
            font-size: 1rem;
            outline: none;
            transition: border-color 0.3s;
          }
          input:focus {
            border-color: #9370DB;
          }
          button {
            padding: 0.875rem 1rem;
            background: #9370DB;
            color: white;
            border: none;
            border-radius: 0.5rem;
            font-size: 1rem;
            font-weight: 500;
            cursor: pointer;
            transition: background 0.3s;
          }
          button:hover {
            background: #8060cb;
          }
          .error {
            color: #dc2626;
            font-size: 0.875rem;
            text-align: center;
            margin-top: 0.5rem;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Violet</h1>
          <p>A collection of small moments</p>
          <form method="POST" action="/login">
            <input 
              type="password" 
              name="password" 
              placeholder="Enter password" 
              required 
              autofocus
              autocomplete="current-password"
            />
            <button type="submit">Enter</button>
          </form>
          ${error ? '<p class="error">Incorrect password. Please try again.</p>' : ''}
        </div>
      </body>
      </html>
    `);
  });

  // Login POST route
  app.post('/login', (req: Request, res: Response) => {
    const { password } = req.body;
    
    if (password === SITE_PASSWORD) {
      req.session.authenticated = true;
      return res.redirect('/');
    } else {
      return res.redirect('/login?error=1');
    }
  });

  // Logout route
  app.get('/logout', (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        console.error('Error destroying session:', err);
      }
      res.redirect('/login');
    });
  });

  // Auth middleware for all other routes
  app.use((req: Request, res: Response, next: NextFunction) => {
    // Allow login routes and static files
    const publicPaths = [
      '/login',
      '/assets/',
      '/favicon.ico',
      '/manifest.webmanifest',
      '/manifest.json',
      '/robots.txt'
    ];
    
    if (publicPaths.some(path => req.path === path || req.path.startsWith(path))) {
      return next();
    }
    
    // Check authentication
    if (!req.session.authenticated) {
      return res.redirect('/login');
    }
    
    next();
  });
}
