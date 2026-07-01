# Takunda Vito — Portfolio with Admin Dashboard

Full Express.js app: your original design (3D globe, neon theme, Groq chatbot)
plus a SQLite-backed admin dashboard for managing projects and testimonials.

## What's new vs. the static version

- **Client testimonials with star ratings** — visitors submit a name, rating
  (1-5 stars), and comment. Submissions go to "pending" and only appear on
  the site once you approve them in the admin dashboard.
- **Clickable projects** — each project now has its own detail page
  (`/projects/your-slug`) with a full description, metadata (client, year,
  live URL), and an image gallery with a lightbox.
- **Admin dashboard** (`/admin`) — password-protected. Create/edit/delete
  projects, upload cover images and gallery images, and moderate
  testimonials (approve / reject / delete).
- **SEO** — dynamic `sitemap.xml` and `robots.txt`, meta descriptions, Open
  Graph tags, canonical URLs, and JSON-LD structured data on every page.
- **Mobile-first** — same responsive breakpoints as your original, carried
  through to the new pages and admin panel.

The chatbot is untouched — it still calls your existing backend at
`https://takuai-1.onrender.com/api/chat`.

## Project structure

```
takunda-portfolio/
├── server.js              Main Express app
├── config/
│   ├── db.js               SQLite connection + schema
│   └── seed.js             Creates admin user + seeds your 4 existing projects
├── models/                 Project, Testimonial, AdminUser (data access layer)
├── routes/
│   ├── public.js            Home, project detail, testimonial submission
│   ├── seo.js                sitemap.xml, robots.txt
│   ├── adminAuth.js          Login / logout
│   └── admin.js              Dashboard, project CRUD, testimonial moderation
├── middleware/
│   ├── auth.js               requireAuth guard for /admin routes
│   └── upload.js             Multer config for image uploads
├── views/                  EJS templates (public site + admin)
├── public/
│   ├── css/main.css          All styles (original + new features)
│   ├── js/globe.js           Three.js globe (unchanged from original)
│   ├── js/site.js            Sidebar, chatbot, forms, lightbox
│   └── uploads/projects/     Uploaded images land here
└── data.sqlite             Created automatically on first run
```

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set a real `ADMIN_PASSWORD` and a long random `SESSION_SECRET`.

```bash
npm run seed     # creates your admin login + seeds the 4 existing projects/testimonials
npm run dev       # starts the server with auto-restart
```

Visit:
- **Public site:** http://localhost:3000
- **Admin dashboard:** http://localhost:3000/admin (login with the username/password from `.env`)

## Adding a project

1. Go to `/admin/projects/new`
2. Fill in title, descriptions, category, client, year, live URL
3. Upload a cover image (or paste an image URL instead)
4. Save — you'll land on the edit page where you can also add gallery images
5. Toggle "Published" off if you want to keep it as a draft

The project's URL slug is generated automatically from the title.

## Moderating testimonials

Visitors submit reviews via the form on the home page. They land in
`/admin/testimonials` with status "pending" and **do not appear on the
public site** until you click Approve. You can also reject or permanently
delete any testimonial.

## Deployment (Render, Railway, Fly.io, etc.)

- Build command: `npm install`
- Start command: `npm start`
- Set environment variables: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `NODE_ENV=production`
- After first deploy, run `npm run seed` once (via the platform's shell/console) to create your admin account
- **Important:** SQLite files (`data.sqlite`, `sessions.sqlite`) and uploaded
  images live on local disk. Most platforms (including Render's free tier)
  use ephemeral storage — files can be wiped on redeploy. For production
  durability, either:
  - Use Render's persistent disk add-on and mount it to this app's directory, or
  - Migrate to a hosted database (ask me and I can help convert this to PostgreSQL)

## Notes

- Sessions are stored in SQLite via `connect-sqlite3`, so logins survive
  server restarts (as long as the disk persists).
- Uploaded images are served directly from `/public/uploads/projects/` —
  no external storage needed for a small portfolio site.
- The chatbot widget on every page still talks to your separate Groq
  backend — no changes needed there.

## Local testing checklist

After `npm install && npm run seed && npm run dev`, verify:
- [ ] Home page loads with the globe, services, your 4 seeded projects, and 3 seeded testimonials
- [ ] Clicking a project card opens its detail page
- [ ] Submitting the testimonial form shows a success message
- [ ] `/admin/login` works with your `.env` credentials
- [ ] The new testimonial appears as "Pending" in `/admin/testimonials`
- [ ] Approving it makes it appear on the home page
- [ ] Creating a new project in `/admin/projects/new` and uploading a cover
      image works, and the project appears on the home page once published
- [ ] `/sitemap.xml` and `/robots.txt` return valid output
