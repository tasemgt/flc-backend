/**
 * Wraps an async route handler and forwards any thrown error to next().
 * This eliminates the need for try/catch in every controller function.
 *
 * Usage:
 *   exports.myHandler = catchAsync(async (req, res, next) => { ... });
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = catchAsync;
