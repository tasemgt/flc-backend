const generatePassword = require('password-generator');
const mongoose = require('mongoose');
const User = require('../models/user/user.model');
const Director = require('../models/user/director.model');
const Agency = require('../models/agency.model');
const Staff = require('../models/user/staff.model');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const factory = require('../utils/handlerFactory');
const sendEmail = require('../utils/email');

// ─── Get Current User ─────────────────────────────────────────────────────────
exports.getMe = (req, res, next) => {
  req.params.id = req.user.id;
  next();
};

exports.getMyProfile = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate('agency', 'name location agencyId');
  if (!user) return next(new AppError('User not found', 404));
  res.status(200).json({ status: 'success', data: user });
});

exports.updateMyProfile = catchAsync(async (req, res, next) => {
  // Prevent password changes through this route
  if (req.body.password || req.body.confirmPassword) {
    return next(
      new AppError('Use /auth/change-password to update your password', 400)
    );
  }

  const allowedFields = ['firstName', 'lastName', 'phone', 'bio', 'photo'];
  const filtered = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) filtered[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user.id, filtered, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ status: 'success', data: user });
});

// ─── Admin: Get All Users ─────────────────────────────────────────────────────
exports.getUsers = catchAsync(async (req, res) => {
  const filter = {};

  // Filter by agency if query param provided
  if (req.query.agency) {
    filter.agency = mongoose.Types.ObjectId.isValid(req.query.agency)
      ? req.query.agency
      : null;
  }

  // Filter by role
  if (req.query.role) {
    filter.role = req.query.role;
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter).skip(skip).limit(limit).sort('-createdAt'),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: users.length,
    total,
    page,
    limit,
    data: users,
  });
});

// exports.getUserById = factory.getOne(User);

exports.getUserById = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id).populate('agency', 'name location agencyId')
  if (!user) return next(new AppError('No user found with that ID', 404))

  // Directors can only view users within their own agency
  if (
    req.user.role === 'director' &&
    user.agency?._id?.toString() !== req.user.agency._id.toString()
  ) {
    return next(new AppError('Access denied', 403))
  }

  res.status(200).json({ status: 'success', data: user })
});


// ─── Admin: Get My Staff (for Directors) ───────────────────────────────────
exports.getMyStaff = catchAsync(async (req, res, next) => {

  if (req.user.role !== 'director') {
    return next(new AppError('Access denied: Only directors can view their staff', 403));
  }
  const users = await User.find({ 
    agency: req.user.agency._id,
    role: { $in: ['nurse', 'caregiver'] }
  }).sort('-createdAt')

  res.status(200).json({
    status: 'success',
    total: users.length,
    data: users,
  })
});

// ─── Admin: Create Director or Staff ─────────────────────────────────────────
exports.createUser = catchAsync(async (req, res, next) => {
  const { role } = req.body;

  if (!['director', 'nurse', 'caregiver'].includes(role)) {
    return next(new AppError('Invalid role. Must be director, nurse, or caregiver', 400));
  }

  const password = generatePassword(12, false);
  req.body.password = password;

  const Model = role === 'director' ? Director : Staff;

  const user = await Model.create(req.body);

  // Send credentials email — but NEVER include the password after first creation
  // (this is a one-time welcome email; password resets use the forgot-password flow)
  await sendEmail({
    email: req.body.email,
    subject: 'Welcome to FreeLotCare — Your Account Has Been Created',
    message:
      `Hello ${user.firstName},\n\n` +
      `Your account has been created on the FreeLotCare platform.\n\n` +
      `Login: ${user.email}\n` +
      `Temporary Password: ${password}\n\n` +
      `Please log in and change your password immediately.\n\n` +
      `Best Regards,\nFreeLotCare Team`,
  });

  // Strip password from response
  user.password = undefined;

  res.status(201).json({ status: 'success', data: user });
});

// ─── Admin: Update User ───────────────────────────────────────────────────────
exports.updateUser = catchAsync(async (req, res, next) => {
  // Prevent password updates through this route
  if (req.body.password) {
    return next(new AppError('Cannot update password through this route', 400));
  }

  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!user) return next(new AppError('No user found with that ID', 404));

  res.status(200).json({ status: 'success', data: user });
});

// ─── Admin: Confirm Program Director ─────────────────────────────────────────
/**
 * Called after agency approval to confirm a Director's account.
 * Generates a new password and sends it to the director.
 * Linked via agencyId query param.
 */
exports.confirmDirector = catchAsync(async (req, res, next) => {
  const { agencyId } = req.params;

  const agency = await Agency.findOne({ agencyId: parseInt(agencyId, 10) })
  if (!agency) return next(new AppError('No agency found with that ID', 404));

  const director = await Director.findOne({ agency: agency._id });

  if (!director) {
    return next(new AppError('No director found for this agency', 404));
  }

  if (director.confirmed) {
    return res.status(200).json({
      status: 'success',
      message: 'Director already confirmed',
      data: director,
    });
  }

  const newPassword = generatePassword(12, false);
  director.password = newPassword;
  director.confirmed = true;
  await director.save();

  await sendEmail({
    email: director.email,
    subject: 'FreeLotCare — Your Director Account is Confirmed',
    message:
      `Hello ${director.firstName},\n\n` +
      `Your Program Director account has been confirmed.\n\n` +
      `Login: ${director.email}\n` +
      `Temporary Password: ${newPassword}\n\n` +
      `Please log in and change your password immediately.\n\n` +
      `Best Regards,\nFreeLotCare Team`,
  });

  director.password = undefined;

  res.status(200).json({ status: 'success', data: director });
});

// ─── Admin: Delete User ───────────────────────────────────────────────────────
exports.deleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { active: false },
    { new: true }
  );

  if (!user) return next(new AppError('No user found with that ID', 404));

  res.status(204).json({ status: 'success', data: null });
});
