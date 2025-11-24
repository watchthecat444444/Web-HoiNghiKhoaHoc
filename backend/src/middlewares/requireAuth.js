module.exports = function requireAuth(req, res, next) {
  if (req.session && req.session.user && req.session.user.userId) return next();
  return res.status(401).json({ message: "Unauthorized" });
};

