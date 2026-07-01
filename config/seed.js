import bcrypt from 'bcryptjs';
import db from './db.js';
import 'dotenv/config';

// ── Default admin user ──────────────────────────────────
const adminUsername = process.env.ADMIN_USERNAME || 'admin';
const adminPassword = process.env.ADMIN_PASSWORD || 'fromAbove7';

const existingAdmin = db.prepare('SELECT id FROM admin_users WHERE username = ?').get(adminUsername);

if (!existingAdmin) {
  const hash = bcrypt.hashSync(adminPassword, 10);
  db.prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)').run(adminUsername, hash);
  console.log(`✓ Admin user created — username: "${adminUsername}"`);
  console.log(`  (password set from ADMIN_PASSWORD env var — check your .env)`);
} else {
  console.log(`✓ Admin user "${adminUsername}" already exists, skipping.`);
}

// ── Seed the 4 existing live projects (only if table is empty) ──
const projectCount = db.prepare('SELECT COUNT(*) as count FROM projects').get().count;

if (projectCount === 0) {
  const insertProject = db.prepare(`
    INSERT INTO projects (title, slug, short_description, full_description, category, client, year, live_url, cover_image, display_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedProjects = [
    {
      title: 'Nheyotech College',
      slug: 'nheyotech-college',
      short_description: 'Technical & vocational training institution',
      full_description: 'A full website build for Nheyotech Technical College, designed to showcase their vocational training programs, enrollment process, and campus facilities. Built with a focus on clear information architecture so prospective students can quickly find course offerings, application deadlines, and contact details.',
      category: 'Education',
      client: 'Nheyotech Technical College',
      year: '2025',
      live_url: 'https://nheyotech.ac.zw',
      cover_image: 'https://api.microlink.io/?url=https://nheyotech.ac.zw&screenshot=true&meta=false&embed=screenshot.url',
      display_order: 1,
    },
    {
      title: 'Carstie Technical College',
      slug: 'carstie-technical-college',
      short_description: 'Engineering & skills development center',
      full_description: 'A modern web presence for Carstie Technical College, an engineering and skills development institution. The site highlights their hands-on training programs and industry partnerships, with a streamlined layout built to convert visitors into enrolled students.',
      category: 'Education',
      client: 'Carstie Technical College',
      year: '2025',
      live_url: 'https://carstie.co.zw',
      cover_image: 'https://api.microlink.io/?url=https://carstie.co.zw&screenshot=true&meta=false&embed=screenshot.url',
      display_order: 2,
    },
    {
      title: 'Vaima Car Wash & Detailing',
      slug: 'vaima-car-wash-detailing',
      short_description: 'Premium auto detailing & valet services',
      full_description: 'A service-focused website for Vaima Car Wash & Detailing, built to showcase their premium valet and detailing packages. Includes service listings, pricing tiers, and direct booking contact integration to drive customer inquiries.',
      category: 'Business / Services',
      client: 'Vaima Car Wash & Detailing',
      year: '2025',
      live_url: 'https://vaima.co.zw',
      cover_image: 'https://api.microlink.io/?url=https://vaima.co.zw&screenshot=true&meta=false&embed=screenshot.url',
      display_order: 3,
    },
    {
      title: 'Chase The Transporter',
      slug: 'chase-the-transporter',
      short_description: 'Courier & logistics service provider',
      full_description: 'A logistics and courier service website for Chase The Transporter, built to present their delivery services, coverage areas, and rates clearly to potential clients. Designed for fast load times and mobile-first usage, since most inquiries come from customers on the move.',
      category: 'Logistics',
      client: 'Chase The Transporter',
      year: '2025',
      live_url: 'https://chasethetransporter.co.zw',
      cover_image: 'https://api.microlink.io/?url=https://chasethetransporter.co.zw&screenshot=true&meta=false&embed=screenshot.url',
      display_order: 4,
    },
  ];

  for (const p of seedProjects) {
    insertProject.run(p.title, p.slug, p.short_description, p.full_description, p.category, p.client, p.year, p.live_url, p.cover_image, p.display_order);
  }
  console.log(`✓ Seeded ${seedProjects.length} projects`);
} else {
  console.log(`✓ Projects table already has ${projectCount} row(s), skipping seed.`);
}

// ── Seed the 3 existing testimonials (approved, only if table is empty) ──
const testimonialCount = db.prepare('SELECT COUNT(*) as count FROM testimonials').get().count;

if (testimonialCount === 0) {
  const insertTestimonial = db.prepare(`
    INSERT INTO testimonials (client_name, client_company, rating, comment, status)
    VALUES (?, ?, ?, ?, 'approved')
  `);

  const seedTestimonials = [
    ['Tinashe M.', null, 5, 'Takunda built an AI WhatsApp bot that increased engagement by 54%.'],
    ['R. Chikwanha', null, 5, 'The IoT system for our smart farm reduced costs by 30%.'],
    ['Engineering Firm', null, 5, 'SolidWorks prototype was production-ready. Exceptional CAD.'],
  ];

  for (const t of seedTestimonials) insertTestimonial.run(...t);
  console.log(`✓ Seeded ${seedTestimonials.length} testimonials`);
} else {
  console.log(`✓ Testimonials table already has ${testimonialCount} row(s), skipping seed.`);
}

console.log('\nSeed complete.');
