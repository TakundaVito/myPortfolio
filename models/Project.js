import db from '../config/db.js';

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const Project = {
  // Public-facing: only published, ordered for display
  getAllPublished() {
    return db.prepare(`SELECT * FROM projects WHERE published = 1 ORDER BY display_order ASC, id DESC`).all();
  },

  // Admin: everything
  getAll() {
    return db.prepare(`SELECT * FROM projects ORDER BY display_order ASC, id DESC`).all();
  },

  getBySlug(slug) {
    const project = db.prepare(`SELECT * FROM projects WHERE slug = ? AND published = 1`).get(slug);
    if (!project) return null;
    project.images = db.prepare(`SELECT * FROM project_images WHERE project_id = ? ORDER BY display_order ASC`).all(project.id);
    return project;
  },

  getById(id) {
    const project = db.prepare(`SELECT * FROM projects WHERE id = ?`).get(id);
    if (!project) return null;
    project.images = db.prepare(`SELECT * FROM project_images WHERE project_id = ? ORDER BY display_order ASC`).all(project.id);
    return project;
  },

  create(data) {
    let slug = slugify(data.title);
    // ensure uniqueness
    let suffix = 0;
    let finalSlug = slug;
    while (db.prepare('SELECT id FROM projects WHERE slug = ?').get(finalSlug)) {
      suffix += 1;
      finalSlug = `${slug}-${suffix}`;
    }

    const result = db.prepare(`
      INSERT INTO projects (title, slug, short_description, full_description, category, client, year, live_url, cover_image, display_order, published)
      VALUES (@title, @slug, @short_description, @full_description, @category, @client, @year, @live_url, @cover_image, @display_order, @published)
    `).run({
      title: data.title,
      slug: finalSlug,
      short_description: data.short_description,
      full_description: data.full_description,
      category: data.category || 'Web Development',
      client: data.client || null,
      year: data.year || new Date().getFullYear().toString(),
      live_url: data.live_url || null,
      cover_image: data.cover_image || null,
      display_order: data.display_order || 0,
      published: data.published !== undefined ? data.published : 1,
    });

    return result.lastInsertRowid;
  },

  update(id, data) {
    db.prepare(`
      UPDATE projects SET
        title = @title,
        short_description = @short_description,
        full_description = @full_description,
        category = @category,
        client = @client,
        year = @year,
        live_url = @live_url,
        cover_image = COALESCE(@cover_image, cover_image),
        display_order = @display_order,
        published = @published,
        updated_at = datetime('now')
      WHERE id = @id
    `).run({ ...data, id });
  },

  delete(id) {
    db.prepare('DELETE FROM projects WHERE id = ?').run(id);
  },

  addImage(projectId, imagePath, caption = '', order = 0) {
    db.prepare(`INSERT INTO project_images (project_id, image_path, caption, display_order) VALUES (?, ?, ?, ?)`)
      .run(projectId, imagePath, caption, order);
  },

  deleteImage(imageId) {
    db.prepare('DELETE FROM project_images WHERE id = ?').run(imageId);
  },
};
