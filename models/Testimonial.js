import db from '../config/db.js';

export const Testimonial = {
  // Public-facing: only approved
  getAllApproved(limit = 50) {
    return db.prepare(`SELECT * FROM testimonials WHERE status = 'approved' ORDER BY created_at DESC LIMIT ?`).all(limit);
  },

  getAverageRating() {
    const row = db.prepare(`SELECT AVG(rating) as avg, COUNT(*) as count FROM testimonials WHERE status = 'approved'`).get();
    return {
      average: row.avg ? Math.round(row.avg * 10) / 10 : 0,
      count: row.count || 0,
    };
  },

  // Admin: everything, newest first, with status filter
  getAll(status = null) {
    if (status) {
      return db.prepare(`SELECT * FROM testimonials WHERE status = ? ORDER BY created_at DESC`).all(status);
    }
    return db.prepare(`SELECT * FROM testimonials ORDER BY created_at DESC`).all();
  },

  getPendingCount() {
    return db.prepare(`SELECT COUNT(*) as count FROM testimonials WHERE status = 'pending'`).get().count;
  },

  getById(id) {
    return db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id);
  },

  create(data) {
    const result = db.prepare(`
      INSERT INTO testimonials (client_name, client_email, client_company, rating, comment, status)
      VALUES (@client_name, @client_email, @client_company, @rating, @comment, 'pending')
    `).run({
      client_name: data.client_name,
      client_email: data.client_email || null,
      client_company: data.client_company || null,
      rating: data.rating,
      comment: data.comment,
    });
    return result.lastInsertRowid;
  },

  updateStatus(id, status) {
    db.prepare(`UPDATE testimonials SET status = ? WHERE id = ?`).run(status, id);
  },

  delete(id) {
    db.prepare('DELETE FROM testimonials WHERE id = ?').run(id);
  },
};
