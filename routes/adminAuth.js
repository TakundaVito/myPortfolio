import { Router } from 'express';
import { AdminUser } from '../models/AdminUser.js';
import { redirectIfAuthed } from '../middleware/auth.js';

const router = Router();

router.get('/login', redirectIfAuthed, (req, res) => {
  res.render('admin/login', { error: null, layout: false });
});

router.post('/login', redirectIfAuthed, (req, res) => {
  const { username, password } = req.body;

  const user = AdminUser.findByUsername(username);
  if (!user || !AdminUser.verifyPassword(password, user.password_hash)) {
    return res.status(401).render('admin/login', { error: 'Invalid username or password.', layout: false });
  }

  req.session.isAdmin = true;
  req.session.adminUsername = user.username;
  res.redirect('/admin');
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/admin/login');
  });
});

export default router;
