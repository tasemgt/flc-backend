const { promisify } = require('util');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const User = require('../models/user/user.model');

// ─── Token Extraction ────────────────────────────────────────────────────────
const extractToken = (req) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    return req.headers.authorization.split(' ')[1];
  }
  if (req.cookies && req.cookies.jwt) {
    return req.cookies.jwt;
  }
  return null;
};

// ─── Authenticate ────────────────────────────────────────────────────────────
/**
 * Verifies the JWT, checks the user still exists, and attaches
 * req.user for downstream handlers.
 *
 * FIX: Previously swallowed all non-JWT errors (DB timeout, etc.)
 *      Now uses catchAsync so ALL errors propagate to the global handler.
 */
exports.authenticate = catchAsync(async (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return next(new AppError('You are not logged in. Please log in to get access.', 401));
  }

  // Verify token — throws JsonWebTokenError or TokenExpiredError on failure
  let decoded;
  try {
    decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Your session has expired. Please log in again.', 401));
    }
    return next(new AppError('Invalid token. Please log in again.', 401));
  }

  // Check user still exists in DB
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(new AppError('The account belonging to this token no longer exists.', 401));
  }

  // Check if password was changed after token was issued
  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(new AppError('Password was recently changed. Please log in again.', 401));
  }

  // Attach user to request and locals
  req.user = currentUser;
  res.locals.user = currentUser;
  next();
});

// ─── Authorize ───────────────────────────────────────────────────────────────
/**
 * Role-based access control. Pass one or more allowed roles.
 * Must be called after authenticate.
 *
 * Usage: router.delete('/:id', authenticate, authorize('admin'), handler)
 */
exports.authorize = (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action.', 403)
      );
    }
    next();
  };

// ─── Agency Guard ────────────────────────────────────────────────────────────
/**
 * Ensures the authenticated director/staff belongs to the requested agency.
 * Expects :agencyId param or req.body.agency.
 *
 * Admins bypass this check entirely.
 */
exports.belongsToAgency = (req, res, next) => {
  if (req.user.role === 'admin') return next();

  const agencyId = req.params.agencyId || req.body.agency;

  if (!agencyId) return next();

  if (req.user.agency && req.user.agency._id.toString() !== agencyId.toString()) {
    return next(new AppError('You do not have access to this agency\'s resources.', 403));
  }
  next();
};
