export function requireAuth(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return next();
  }
  return res.redirect('/admin/login');
}

export function redirectIfAuthed(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return res.redirect('/admin');
  }
  return next();
}
