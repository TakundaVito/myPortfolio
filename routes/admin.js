import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { Project } from '../models/Project.js';
import { Testimonial } from '../models/Testimonial.js';
import { requireAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.use(requireAuth);

// Make pendingCount available to every admin view (for sidebar badge)
router.use((req, res, next) => {
  res.locals.pendingCount = Testimonial.getPendingCount();
  next();
});

// ── Dashboard home ─────────────────────────────────────
router.get('/', (req, res) => {
  const projects = Project.getAll();
  const pendingTestimonials = Testimonial.getAll('pending');
  const approvedTestimonials = Testimonial.getAll('approved');
  const ratingStats = Testimonial.getAverageRating();

  res.render('admin/dashboard', {
    adminUsername: req.session.adminUsername,
    projectCount: projects.length,
    publishedCount: projects.filter(p => p.published).length,
    pendingCount: pendingTestimonials.length,
    approvedCount: approvedTestimonials.length,
    ratingStats,
    recentPending: pendingTestimonials.slice(0, 5),
    activeNav: 'dashboard',
    layout: 'admin/layout',
  });
});

// ════════════════════════════════════════════════════════
//  PROJECTS
// ════════════════════════════════════════════════════════

router.get('/projects', (req, res) => {
  const projects = Project.getAll();
  res.render('admin/projects-list', {
    adminUsername: req.session.adminUsername,
    projects,
    activeNav: 'projects',
    layout: 'admin/layout',
  });
});

router.get('/projects/new', (req, res) => {
  res.render('admin/project-form', {
    adminUsername: req.session.adminUsername,
    project: null,
    errors: [],
    activeNav: 'projects',
    layout: 'admin/layout',
  });
});

router.post('/projects/new', upload.single('cover_image_file'), (req, res) => {
  const { title, short_description, full_description, category, client, year, live_url, display_order, published } = req.body;

  const errors = [];
  if (!title || title.trim().length < 2) errors.push('Title is required.');
  if (!short_description || short_description.trim().length < 5) errors.push('Short description is required.');
  if (!full_description || full_description.trim().length < 10) errors.push('Full description is required.');

  if (errors.length > 0) {
    return res.status(400).render('admin/project-form', {
      adminUsername: req.session.adminUsername,
      project: req.body,
      errors,
      activeNav: 'projects',
      layout: 'admin/layout',
    });
  }

  let coverImage = null;
  if (req.file) {
    coverImage = `/uploads/projects/${req.file.filename}`;
  } else if (req.body.cover_image_url) {
    coverImage = req.body.cover_image_url.trim();
  }

  const id = Project.create({
    title: title.trim(),
    short_description: short_description.trim(),
    full_description: full_description.trim(),
    category: category ? category.trim() : 'Web Development',
    client: client ? client.trim() : null,
    year: year ? year.trim() : null,
    live_url: live_url ? live_url.trim() : null,
    cover_image: coverImage,
    display_order: parseInt(display_order, 10) || 0,
    published: published === 'on' ? 1 : 0,
  });

  res.redirect(`/admin/projects/${id}/edit`);
});

router.get('/projects/:id/edit', (req, res) => {
  const project = Project.getById(req.params.id);
  if (!project) return res.status(404).send('Project not found');

  res.render('admin/project-form', {
    adminUsername: req.session.adminUsername,
    project,
    errors: [],
    saved: req.query.saved === '1',
    activeNav: 'projects',
    layout: 'admin/layout',
  });
});

router.post('/projects/:id/edit', upload.single('cover_image_file'), (req, res) => {
  const { title, short_description, full_description, category, client, year, live_url, display_order, published, cover_image_url } = req.body;

  const errors = [];
  if (!title || title.trim().length < 2) errors.push('Title is required.');
  if (!short_description || short_description.trim().length < 5) errors.push('Short description is required.');
  if (!full_description || full_description.trim().length < 10) errors.push('Full description is required.');

  if (errors.length > 0) {
    const project = Project.getById(req.params.id);
    return res.status(400).render('admin/project-form', {
      adminUsername: req.session.adminUsername,
      project: { ...project, ...req.body },
      errors,
      activeNav: 'projects',
      layout: 'admin/layout',
    });
  }

  let coverImage = null;
  if (req.file) {
    coverImage = `/uploads/projects/${req.file.filename}`;
  } else if (cover_image_url) {
    coverImage = cover_image_url.trim();
  }

  Project.update(req.params.id, {
    title: title.trim(),
    short_description: short_description.trim(),
    full_description: full_description.trim(),
    category: category ? category.trim() : 'Web Development',
    client: client ? client.trim() : null,
    year: year ? year.trim() : null,
    live_url: live_url ? live_url.trim() : null,
    cover_image: coverImage,
    display_order: parseInt(display_order, 10) || 0,
    published: published === 'on' ? 1 : 0,
  });

  res.redirect(`/admin/projects/${req.params.id}/edit?saved=1`);
});

// Add a gallery image to a project
router.post('/projects/:id/images', upload.single('gallery_image'), (req, res) => {
  if (!req.file) return res.redirect(`/admin/projects/${req.params.id}/edit`);

  const imagePath = `/uploads/projects/${req.file.filename}`;
  const caption = req.body.caption || '';
  Project.addImage(req.params.id, imagePath, caption);

  res.redirect(`/admin/projects/${req.params.id}/edit`);
});

router.post('/projects/:id/images/:imageId/delete', (req, res) => {
  const project = Project.getById(req.params.id);
  const image = project?.images.find(img => img.id == req.params.imageId);

  Project.deleteImage(req.params.imageId);

  // Try to remove the file from disk (best-effort)
  if (image) {
    const filePath = path.join(process.cwd(), 'public', image.image_path.replace(/^\//, ''));
    fs.unlink(filePath, () => {});
  }

  res.redirect(`/admin/projects/${req.params.id}/edit`);
});

router.post('/projects/:id/delete', (req, res) => {
  Project.delete(req.params.id);
  res.redirect('/admin/projects');
});

// ════════════════════════════════════════════════════════
//  TESTIMONIALS
// ════════════════════════════════════════════════════════

router.get('/testimonials', (req, res) => {
  const filter = req.query.status || null;
  const testimonials = Testimonial.getAll(filter);

  res.render('admin/testimonials-list', {
    adminUsername: req.session.adminUsername,
    testimonials,
    currentFilter: filter,
    pendingCount: Testimonial.getPendingCount(),
    activeNav: 'testimonials',
    layout: 'admin/layout',
  });
});

router.post('/testimonials/:id/approve', (req, res) => {
  Testimonial.updateStatus(req.params.id, 'approved');
  res.redirect(req.headers.referer || '/admin/testimonials');
});

router.post('/testimonials/:id/reject', (req, res) => {
  Testimonial.updateStatus(req.params.id, 'rejected');
  res.redirect(req.headers.referer || '/admin/testimonials');
});

router.post('/testimonials/:id/delete', (req, res) => {
  Testimonial.delete(req.params.id);
  res.redirect(req.headers.referer || '/admin/testimonials');
});

export default router;
