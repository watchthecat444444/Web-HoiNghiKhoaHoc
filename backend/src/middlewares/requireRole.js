module.exports = function requireRole(roles = []) {
  const allowed = Array.isArray(roles) ? roles : [roles];
  return (req, res, next) => {
    const user = req.session?.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const role = (user.roles && user.roles[0]) || user.role || "author";
    if (role === "admin" || allowed.includes(role)) return next();
    return res.status(403).json({ message: "Forbidden" });
  };
};
