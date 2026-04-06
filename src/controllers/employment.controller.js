const generatePassword = require('password-generator');
const Employment = require('../models/employment.model');
const Staff = require('../models/user/staff.model');
const Agency = require('../models/agency.model');
const AppError = require('../utils/appError');
const { getSignedUrl } = require('../utils/fileUpload')
const catchAsync = require('../utils/catchAsync');
const sendEmail = require('../utils/email');
const { uploadToS3 } = require('../utils/fileUpload');

// ─── Public: Submit Employment Application ────────────────────────────────────
exports.applyEmployment = catchAsync(async (req, res, next) => {
  const { agencyId } = req.body;

  
  // Validate agency exists and is approved
  const agency = await Agency.findOne({ agencyId: parseInt(agencyId, 10) });
  if (!agency) {
    return next(new AppError('Agency not found with that Application ID', 404));
  }
  if (!agency.approved) {
    return next(new AppError('This agency is not yet approved on the platform', 400));
  }
  
  req.body.agency = agency._id;
  
  // console.log('Received employment application:', req.body);
  

  // Handle document uploads to S3
  const fileFields = ['idCard', 'ssCard', 'highSchoolCert', 'autoInsurance'];
  const uploadedDocs = {};

  if (req.files) {
    // console.log('Processing uploaded files:', req.files);
    for (const field of fileFields) {
      if (req.files[field]) {
        const file = req.files[field][0];
        const key = `employment/${agency._id}/${Date.now()}_${field}${
          file.mimetype === 'application/pdf' ? '.pdf' : '.jpg'
        }`;
        // console.log(`Uploading file for field: ${field}`);
        try {
          const s3Key = await uploadToS3(file.buffer, key, file.mimetype);
          uploadedDocs[field] = field === 'idCard'
            ? { file: s3Key, expiry: req.body[`${field}_expiry`] || '' }
            : s3Key;
        } catch (err) {
          return next(new AppError(`Failed to upload ${field}. Please try again.`, 500));
        }
        // console.log(`Uploaded ${field} to S3 with key: ${uploadedDocs[field]}`);
      }
    }
  }

  else{
    return next(new AppError('No files uploaded. Please attach required documents.', 400));
  }

  console.log('Final uploadedDocs object:', uploadedDocs);

  // Parse references if sent as JSON string (from multipart form)
  let references = req.body.references;
  if (typeof references === 'string') {
    try {
      references = JSON.parse(references);
    } catch {
      references = [];
    }
  }

  console.log('Parsed references:', references);

  const employment = await Employment.create({
    agency: agency._id,
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    email: req.body.email,
    phone: req.body.phone,
    address: req.body.address,
    ssn: req.body.ssn,
    highSchool: req.body.highSchool,
    country: req.body.country,
    references: references || [],
    ...uploadedDocs,
  });

  console.log('Created employment application:', employment);

  // Notify applicant
  await sendEmail({
    email: req.body.email,
    subject: 'FreeLotCare — Employment Application Received',
    message:
      `Hello ${req.body.firstName},\n\n` +
      `Your employment application to ${agency.name} has been submitted.\n\n` +
      `Application ID: ${employment.applicationId}\n\n` +
      `You will be notified once your application is reviewed.\n\n` +
      `Best Regards,\nFreeLotCare Team`,
  });

  res.status(201).json({
    status: 'success',
    message: 'Application submitted successfully.',
    data: {
      applicationId: employment.applicationId,
    },
  });
});

// ─── Director: Get All Employment Applications for Agency ─────────────────────
exports.getEmployments = catchAsync(async (req, res) => {
  // Admin sees all applications; directors see only their agency
  const filter = {};
  if (req.user.role === 'director') {
    filter.agency = req.user.agency._id;
  }

  if (req.query.approved !== undefined) {
    filter.approved = req.query.approved === 'true';
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
  const skip = (page - 1) * limit;

  const [employments, total] = await Promise.all([
    Employment.find(filter).skip(skip).limit(limit).sort('-createdAt'),
    Employment.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: employments.length,
    total,
    page,
    limit,
    data: employments,
  });
});

// ─── Director: Get Single Employment Application ──────────────────────────────
exports.getEmployment = catchAsync(async (req, res, next) => {
  const employment = await Employment.findById(req.params.id);

  if (!employment) return next(new AppError('Application not found', 404));

  // Directors can only see applications for their agency
  if (
    req.user.role === 'director' &&
    employment.agency._id.toString() !== req.user.agency._id.toString()
  ) {
    return next(new AppError('Access denied', 403));
  }

  res.status(200).json({ status: 'success', data: employment });
});

// ─── Get Signed URL for Document ─────────────────────────────────────────────
exports.getDocumentUrl = catchAsync(async (req, res, next) => {
  const { key } = req.query
  if (!key) return next(new AppError('No file key provided', 400))
  const url = getSignedUrl(key)
  res.status(200).json({ status: 'success', url })
})

// ─── Director: Approve Employment Application ─────────────────────────────────
exports.approveEmployment = catchAsync(async (req, res, next) => {
  const employment = await Employment.findById(req.params.id);

  if (!employment) return next(new AppError('Application not found', 404));

  // Directors can only approve their own agency's applications; admins can approve any
  if (
    req.user.role === 'director' &&
    employment.agency._id.toString() !== req.user.agency._id.toString()
  ) {
    return next(new AppError('Access denied', 403));
  }

  if (employment.approved) {
    return next(new AppError('Application already approved', 400));
  }

  // Determine role from request body, default to caregiver
  const role = req.body.role || 'caregiver';
  if (!['nurse', 'caregiver'].includes(role)) {
    return next(new AppError('Invalid role. Must be nurse or caregiver', 400));
  }

  const password = generatePassword(12, false);

  // Create staff account
  const staff = await Staff.create({
    firstName: employment.firstName,
    lastName: employment.lastName,
    email: employment.email,
    phone: employment.phone,
    address: employment.address,
    ssn: employment.ssn,
    role,
    agency: employment.agency._id,
    employment: employment._id,
    password,
  });

  // Mark application as approved
  employment.approved = true;
  await employment.save({ validateBeforeSave: false });

  // Send credentials to new staff member
  await sendEmail({
    email: employment.email,
    subject: 'FreeLotCare — Your Application Has Been Approved!',
    message:
      `Hello ${employment.firstName},\n\n` +
      `Congratulations! Your employment application has been approved.\n\n` +
      `Your account has been created:\n` +
      `Login: ${employment.email}\n` +
      `Temporary Password: ${password}\n\n` +
      `Please log in and change your password immediately.\n\n` +
      `Best Regards,\nFreeLotCare Team`,
  });

  staff.password = undefined;

  res.status(200).json({ status: 'success', data: { employment, staff } });
});

// ─── Director: Delete/Reject Application ─────────────────────────────────────
exports.deleteEmployment = catchAsync(async (req, res, next) => {
  const employment = await Employment.findById(req.params.id);

  if (!employment) return next(new AppError('Application not found', 404));

  if (
    req.user.role === 'director' &&
    employment.agency._id.toString() !== req.user.agency._id.toString()
  ) {
    return next(new AppError('Access denied', 403));
  }

  await employment.deleteOne();

  res.status(204).json({ status: 'success', data: null });
});
