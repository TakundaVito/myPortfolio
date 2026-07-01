import db from '../config/db.js';
import bcrypt from 'bcryptjs';

export const AdminUser = {
  findByUsername(username) {
    return db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
  },

  verifyPassword(plainPassword, hash) {
    return bcrypt.compareSync(plainPassword, hash);
  },
};
