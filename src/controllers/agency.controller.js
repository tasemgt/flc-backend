const Agency = require('../models/agency.model');
const Director = require('../models/user/director.model');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const factory = require('../utils/handlerFactory');
const sendEmail = require('../utils/email');
const { uploadToS3, getSignedUrl, getExtension } = require('../utils/fileUpload');


// ─── Public: Get Approved Agencies for Dropdown ───────────────────────────────   
exports.getApprovedAgencies = catchAsync(async (req, res) => {
  const agencies = await Agency.find({ approved: true }, 'name agencyId')
  res.status(200).json({ status: 'success', data: agencies })
})

// ─── Public: Apply to Register Agency ────────────────────────────────────────
exports.applyAgency = catchAsync(async (req, res, next) => {
  const {
    name,
    location,
    description,
    // Program Director applicant details
    title,
    firstName,
    lastName,
    email,
    phone,
    ssn,
    bio,
  } = req.body;

  
  if (!name || !location || !description || !firstName || !lastName || !email) {
    return next(new AppError('Please provide all required fields', 400));
  }
  
  const agency = await Agency.create({
    name,
    location,
    description,
    applicant: { title, firstName, lastName, email, phone, ssn, bio },
  });


  console.log('Agency:', agency);
  
  // Notify applicant with their application number
  await sendEmail({
    email,
    subject: 'FreeLotCare — Agency Application Received',
    message:
      `Hello ${firstName},\n\n` +
      `Thank you for applying to register your agency "${name}" on FreeLotCare.\n\n` +
      `Your Application Number is: ${agency.agencyId}\n\n` +
      `You will receive another email once your application has been reviewed.\n\n` +
      `Best Regards,\nFreeLotCare Team`,
  });

  res.status(201).json({
    status: 'success',
    message: 'Application submitted successfully.',
    data: {
      agencyId: agency.agencyId,
      name: agency.name,
    },
  });
});

// ─── Admin: Get All Agencies ──────────────────────────────────────────────────
exports.getAllAgencies = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.approved !== undefined) {
    filter.approved = req.query.approved === 'true';
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
  const skip = (page - 1) * limit;

  const [agencies, total] = await Promise.all([
    Agency.find(filter).skip(skip).limit(limit).sort('-createdAt'),
    Agency.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: agencies.length,
    total,
    page,
    limit,
    data: agencies,
  });
});

// ─── Admin/Director: Get Agency by ID ────────────────────────────────────────
exports.getAgency = catchAsync(async (req, res, next) => {
  // Directors can only view their own agency
  if (req.user.role === 'director') {
    const agencyId = req.user.agency?._id?.toString();
    if (!agencyId || agencyId !== req.params.id) {
      return next(new AppError('You can only view your own agency', 403));
    }
  }

  const agency = await Agency.findById(req.params.id);
  if (!agency) return next(new AppError('Agency not found', 404));

  res.status(200).json({ status: 'success', data: agency });
});

// ─── Admin: Approve Agency ────────────────────────────────────────────────────
/**
 * Marks agency as approved.
 * Creates a Director user account from the applicant data stored at registration.
 * The Director account is unconfirmed until admin runs confirmDirector.
 */
exports.approveAgency = catchAsync(async (req, res, next) => {
  const agency = await Agency.findById(req.params.id);

  if (!agency) return next(new AppError('Agency not found', 404));

  if (agency.approved) {
    return next(new AppError('Agency is already approved', 400));
  }

  if (!agency.applicant?.email) {
    return next(
      new AppError(
        'Agency has no applicant details. Cannot create Director account.',
        400
      )
    );
  }

  // Mark agency as approved
  agency.approved = true;
  await agency.save({ validateBeforeSave: false });

  // Create Director account from stored applicant details
  const { title, firstName, lastName, email, phone, ssn, bio } = agency.applicant;

  // Check if a director already exists for this agency (idempotent)
  const existingDirector = await Director.findOne({ agency: agency._id });

  let director = existingDirector;

  if (!existingDirector) {
    // Temporary password — will be replaced when admin confirms the director
    const tempPassword = `Temp@${agency.agencyId}${Date.now()}`.slice(0, 16);

    director = await Director.create({
      firstName,
      lastName,
      email,
      phone,
      bio,
      ssn,
      title,
      role: 'director',
      agency: agency._id,
      confirmed: false,
      password: tempPassword,
    });
  }

  // Notify applicant
  await sendEmail({
    email,
    subject: 'FreeLotCare — Your Agency Application Has Been Approved!',
    message:
      `Hello ${firstName},\n\n` +
      `Congratulations! Your agency "${agency.name}" has been approved.\n\n` +
      `Your Program Director account is being set up. You will receive your ` +
      `login credentials shortly.\n\n` +
      `Best Regards,\nFreeLotCare Team`,
  });

  res.status(200).json({
    status: 'success',
    data: { agency, director },
  });
});

// ─── Director: Update Agency Settings (name + logo) ──────────────────────────
exports.updateAgencySettings = catchAsync(async (req, res, next) => {
  const agencyId = req.user.agency?._id?.toString()
  if (!agencyId || agencyId !== req.params.id) {
    return next(new AppError('You can only update your own agency settings', 403))
  }

  const agency = await Agency.findById(req.params.id)
  if (!agency) return next(new AppError('Agency not found', 404))

  if (req.body.name && req.body.name.trim()) {
    agency.name = req.body.name.trim()
  }

  if (req.file) {
    const ext = getExtension(req.file.mimetype)
    // Use a fixed key so new uploads overwrite the old logo with no orphan files
    const key = `agencies/${agency._id}/logo${ext}`
    await uploadToS3(req.file.buffer, key, req.file.mimetype)
    agency.logo = key
  }

  await agency.save({ validateBeforeSave: false })

  // Return a 24-hour signed URL so the frontend can display it immediately
  const logoUrl = agency.logo ? getSignedUrl(agency.logo, 86400) : null

  res.status(200).json({ status: 'success', data: agency, logoUrl })
})

// ─── Director/Staff: Get Signed URL for Own Agency Logo ───────────────────────
exports.getMyLogoUrl = catchAsync(async (req, res) => {
  const agencyId = req.user.agency?._id
  if (!agencyId) return res.status(200).json({ status: 'success', logoUrl: null })

  const agency = await Agency.findById(agencyId, 'logo')
  if (!agency?.logo) return res.status(200).json({ status: 'success', logoUrl: null })

  const logoUrl = getSignedUrl(agency.logo, 86400) // 24-hour expiry
  res.status(200).json({ status: 'success', logoUrl })
})

// ─── Admin: Update Agency ─────────────────────────────────────────────────────
exports.updateAgency = factory.updateOne(Agency);

// ─── Admin: Delete Agency ─────────────────────────────────────────────────────
exports.deleteAgency = catchAsync(async (req, res, next) => {
  const agency = await Agency.findByIdAndDelete(req.params.id);
  if (!agency) return next(new AppError('Agency not found', 404));
  res.status(204).json({ status: 'success', data: null });
});
