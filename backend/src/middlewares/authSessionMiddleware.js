const authSessionMiddleware = (req, _res, next) => {
  if (req.session && req.session.user) {
    req.user = req.session.user;
  }
  next();
};

module.exports = authSessionMiddleware;

