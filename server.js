import express from 'express';
import session from 'express-session';
import SQLiteStoreFactory from 'connect-sqlite3';
import expressLayouts from 'express-ejs-layouts';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

import './config/db.js'; // ensures schema is created on boot

import publicRoutes from './routes/public.js';
import seoRoutes from './routes/seo.js';
import chatRoutes from './routes/chat.js';
import adminAuthRoutes from './routes/adminAuth.js';
import adminRoutes from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SQLiteStore = SQLiteStoreFactory(session);

const app = express();
const PORT = process.env.PORT || 3000;

// ── View engine ─────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', false); // public pages opt out; admin pages set their own layout

// ── Core middleware ─────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  store: new SQLiteStore({ db: 'sessions.sqlite', dir: __dirname }),
  secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  },
}));

// ── Routes ───────────────────────────────────────────────
app.use('/', seoRoutes);       // robots.txt, sitemap.xml
app.use('/', chatRoutes);      // /api/chat → proxies to Render Groq backend
app.use('/', publicRoutes);    // home, project detail, testimonial submission
app.use('/admin', adminAuthRoutes); // login/logout (unauthenticated)
app.use('/admin', adminRoutes);     // dashboard, CRUD (authenticated)

// ── 404 handler ──────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('404', {
    pageTitle: 'Page Not Found | Takunda Vito',
    pageDescription: 'The page you are looking for could not be found.',
  });
});

// ── Error handler ────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Something went wrong. Please try again later.');
});

app.listen(PORT, () => {
  console.log(`✓ Server running at http://localhost:${PORT}`);
  console.log(`✓ Admin dashboard at http://localhost:${PORT}/admin`);
});
