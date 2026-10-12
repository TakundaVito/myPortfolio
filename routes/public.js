import { Router } from 'express';
import { Project } from '../models/Project.js';
import { Testimonial } from '../models/Testimonial.js';

const router = Router();

// FAQ items — show up directly in Google search results as expandable Q&A
const HOME_FAQ = [
  {
    q: 'What services does Takunda Vito offer?',
    a: 'Takunda Vito offers AI agent and chatbot development, IoT ecosystem design, full-stack web and mobile app development (React, Node.js, Flutter), business automation, industrial automation, SCADA/PLC systems, CAD engineering (SolidWorks), and MATLAB simulations. He works with clients in Zimbabwe and globally.'
  },
  {
    q: 'Can Takunda build an AI chatbot or WhatsApp bot for my business?',
    a: 'Yes. Takunda specialises in building AI-powered chatbots and WhatsApp automation systems using large language models (LLMs). These systems can handle customer enquiries 24/7, qualify leads, and integrate with your existing CRM or business tools.'
  },
  {
    q: 'Does Takunda Vito work with clients outside Zimbabwe?',
    a: 'Yes. Takunda works with clients globally. He delivers projects remotely for international clients across Africa, Europe, and beyond. Communication is handled via WhatsApp, email, and video calls.'
  },
  {
    q: 'How can AI and automation improve my business performance?',
    a: 'AI and automation can reduce manual workload, cut operational costs, improve decision-making with real-time data, and scale your business without proportionally increasing headcount. Takunda has built systems that increased client engagement by 54% and reduced smart farm costs by 30%.'
  },
  {
    q: 'What technologies does Takunda use for web development?',
    a: 'Takunda builds modern web applications using React, Node.js, Express, and databases like PostgreSQL and SQLite. For mobile apps he uses Flutter and Firebase. He follows mobile-first, SEO-optimised development practices.'
  },
  {
    q: 'Can Takunda help with IoT and smart systems for my farm, factory, or fleet?',
    a: 'Yes. Takunda designs end-to-end IoT solutions using ESP32, LoRa, MQTT, and real-time dashboards. These systems work for smart agriculture, industrial monitoring, fleet tracking, predictive maintenance, and SCADA integration.'
  },
  {
    q: 'How do I get in touch with Takunda Vito?',
    a: 'You can reach Takunda via email at takunda@vito.ai, WhatsApp at +263 712 251 740, or through the contact form on this website. He typically responds within a few hours.'
  },
];

// ── Home page ─────────────────────────────────────────────
router.get('/', (req, res) => {
  const projects     = Project.getAllPublished();
  const testimonials = Testimonial.getAllApproved();
  const ratingStats  = Testimonial.getAverageRating();
  const host         = process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;

  res.render('index', {
    projects,
    testimonials,
    ratingStats,
    faqItems: HOME_FAQ,
    breadcrumbs: [
      { name: 'Home', url: `${host}/` }
    ],
    pageTitle: 'Takunda Vito | AI Engineer, IoT Specialist & Web Developer | Harare, Zimbabwe',
    pageDescription: 'Takunda Vito is a Mechatronics Engineer building AI systems, IoT platforms, web applications, and automation solutions. Based in Harare, Zimbabwe. Available globally. AI chatbots, smart systems, Flutter apps, business automation, CAD engineering.',
    pageKeywords: 'AI engineer Zimbabwe, web developer Harare, IoT specialist Africa, chatbot developer, WhatsApp bot developer, business automation Zimbabwe, Flutter developer Africa, Node.js developer, React developer, full stack developer Zimbabwe, embedded systems engineer, SCADA PLC engineer, mechatronics engineer Harare, machine learning engineer Africa, smart systems developer, digital transformation Zimbabwe, predictive maintenance, ESP32 IoT, SolidWorks CAD engineer, MATLAB simulation, AI solutions for business, modern web development Africa, tech startup Zimbabwe, increase business performance AI, automate business processes, AI chatbot for business, smart agriculture IoT, industrial IoT Africa',
    canonicalUrl: `${host}/`,
  });
});

// ── English Prep legal pages ─────────────────────────────
router.get('/emmaprep/privacy', (req, res) => {
  const host = process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
  res.render('emmaprep/privacy', {
    pageTitle: 'English Prep Privacy Policy | Takunda Vito',
    pageDescription: 'Privacy information for English Prep, an independent ZIMSEC English Language revision companion.',
    canonicalUrl: `${host}/emmaprep/privacy`,
  });
});

router.get('/emmaprep/delete-account', (req, res) => {
  const host = process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
  res.render('emmaprep/delete-account', {
    pageTitle: 'Delete your English Prep account | Takunda Vito',
    pageDescription: 'Request deletion of your English Prep account and associated personal data.',
    canonicalUrl: `${host}/emmaprep/delete-account`,
  });
});

// ── Project detail page ───────────────────────────────────
router.get('/projects/:slug', (req, res) => {
  const project = Project.getBySlug(req.params.slug);
  if (!project) {
    return res.status(404).render('404', {
      pageTitle: 'Project Not Found | Takunda Vito',
      pageDescription: 'The project you are looking for could not be found.',
    });
  }

  const host = process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
  const relatedProjects = Project.getAllPublished().filter(p => p.id !== project.id).slice(0, 3);

  res.render('project-detail', {
    project,
    relatedProjects,
    breadcrumbs: [
      { name: 'Home',     url: `${host}/` },
      { name: 'Projects', url: `${host}/#work` },
      { name: project.title, url: `${host}/projects/${project.slug}` },
    ],
    ogType: 'article',
    ogImage: project.cover_image || null,
    pageTitle: `${project.title} | Takunda Vito — AI Engineer & Web Developer`,
    pageDescription: `${project.short_description} — Built by Takunda Vito, AI Engineer and full-stack developer based in Harare, Zimbabwe.`,
    pageKeywords: `${project.title}, ${project.category}, web developer Zimbabwe, Takunda Vito portfolio, ${project.client || ''}, AI engineer project, modern web development`,
    canonicalUrl: `${host}/projects/${project.slug}`,
  });
});

// ── Testimonial submission ────────────────────────────────
router.post('/testimonials', (req, res) => {
  const { client_name, client_email, client_company, rating, comment } = req.body;

  const errors = [];
  if (!client_name || client_name.trim().length < 2) errors.push('Please enter your name.');
  if (!comment || comment.trim().length < 10) errors.push('Please write a comment of at least 10 characters.');
  const ratingNum = parseInt(rating, 10);
  if (!ratingNum || ratingNum < 1 || ratingNum > 5) errors.push('Please select a rating between 1 and 5 stars.');

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  Testimonial.create({
    client_name:    client_name.trim(),
    client_email:   client_email ? client_email.trim() : null,
    client_company: client_company ? client_company.trim() : null,
    rating:         ratingNum,
    comment:        comment.trim(),
  });

  res.json({ success: true, message: 'Thank you! Your review will appear once approved.' });
});

export default router;
