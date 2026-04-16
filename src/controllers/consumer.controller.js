const Consumer = require('../models/consumer.model')
const AppError = require('../utils/appError')
const catchAsync = require('../utils/catchAsync')
const { uploadToS3, getSignedUrl, getExtension } = require('../utils/fileUpload')

const CONSUMER_SERVICES = [
  'Residential Support Services (RSS)',
  'Supervised Living (SL)',
  'Host Home Companion',
  'Supported Home Living (CFC)',
  'Respite',
  'Nursing Services',
  'Behavior Support',
  'Physical Therapy',
  'Occupational Therapy',
  'Dietary Services',
  'Speech Therapy',
  'Adaptive Aids',
  'Minor Home Modifications',
  'Dental Services',
  'Supported Employment',
  'Cognitive Rehabilitation Therapy',
  'Individual Skills and Socialization Services',
  'Employment Assistance',
  'Audiology',
  'Transportation for CFC/SHL',
]

const DOC_FIELDS = ['directedPlan', 'ipc', 'transferPaper', 'icap', 'idrc', 'consumerRights']

// ── Get all consumers for the agency ────────────────────────────────────────
exports.getConsumers = catchAsync(async (req, res) => {
  const filter = { agency: req.user.agency._id }
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true'
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20)
  const skip = (page - 1) * limit

  const [consumers, total] = await Promise.all([
    Consumer.find(filter).skip(skip).limit(limit).sort('-createdAt'),
    Consumer.countDocuments(filter),
  ])

  res.status(200).json({
    status: 'success',
    results: consumers.length,
    total,
    page,
    limit,
    data: consumers,
  })
})

// ── Get single consumer ──────────────────────────────────────────────────────
exports.getConsumer = catchAsync(async (req, res, next) => {
  const consumer = await Consumer.findById(req.params.id)
  if (!consumer) return next(new AppError('Consumer not found', 404))

  if (consumer.agency._id.toString() !== req.user.agency._id.toString()) {
    return next(new AppError('Access denied', 403))
  }

  res.status(200).json({ status: 'success', data: consumer })
})

// ── Create consumer ──────────────────────────────────────────────────────────
exports.createConsumer = catchAsync(async (req, res, next) => {
  const { firstName, lastName, lcNumber, phone, dob, address, behaviorPlan, country, services } = req.body

  if (!firstName || !lastName || !lcNumber || !phone || !dob || !address || !behaviorPlan) {
    return next(new AppError('Please provide all required fields', 400))
  }

  let parsedServices = []
  if (services) {
    try {
      const selected = typeof services === 'string' ? JSON.parse(services) : services
      parsedServices = CONSUMER_SERVICES.map((s) => ({
        service: s,
        checked: selected.includes(s),
      }))
    } catch {
      parsedServices = CONSUMER_SERVICES.map((s) => ({ service: s, checked: false }))
    }
  } else {
    parsedServices = CONSUMER_SERVICES.map((s) => ({ service: s, checked: false }))
  }

  const uploadedDocs = {}
  if (req.files) {
    for (const field of DOC_FIELDS) {
      if (req.files[field]) {
        const file = req.files[field][0]
        const key = `consumers/${req.user.agency._id}/${Date.now()}_${field}${getExtension(file.mimetype)}`
        try {
          const s3Key = await uploadToS3(file.buffer, key, file.mimetype)
          uploadedDocs[field] = {
            filename: s3Key,
            expiry: req.body[`${field}_expiry`] || null,
          }
        } catch {
          return next(new AppError(`Failed to upload ${field}`, 500))
        }
      }
    }
  }

  const consumer = await Consumer.create({
    firstName,
    lastName,
    lcNumber,
    phone: `${country || ''}${phone}`,
    dob,
    address,
    behaviorPlan,
    consumerServices: parsedServices,
    agency: req.user.agency._id,
    ...uploadedDocs,
  })

  res.status(201).json({ status: 'success', data: consumer })
})

// ── Update consumer ──────────────────────────────────────────────────────────
exports.updateConsumer = catchAsync(async (req, res, next) => {
  const consumer = await Consumer.findById(req.params.id)
  if (!consumer) return next(new AppError('Consumer not found', 404))

  if (consumer.agency._id.toString() !== req.user.agency._id.toString()) {
    return next(new AppError('Access denied', 403))
  }

  const isDirector = req.user.role === 'director'
  const simpleFields = isDirector
    ? ['firstName', 'lastName', 'phone', 'address', 'behaviorPlan', 'isActive']
    : ['phone', 'address', 'behaviorPlan']

  const changes = []

  // ── Simple scalar fields ─────────────────────────────────────────────────
  simpleFields.forEach((field) => {
    if (req.body[field] === undefined) return
    const oldVal = String(consumer[field] ?? '')
    const newVal = String(req.body[field] ?? '')
    if (oldVal !== newVal) {
      changes.push(`${field}: "${oldVal}" → "${newVal}"`)
      consumer[field] = req.body[field]
    }
  })

  // ── Date of birth — strip time component ────────────────────────────────
  if (isDirector && req.body.dob !== undefined) {
    const oldDate = consumer.dob ? consumer.dob.toISOString().split('T')[0] : null
    const newDate = req.body.dob ? String(req.body.dob).split('T')[0] : null
    if (oldDate !== newDate) {
      changes.push(`dob: "${oldDate}" → "${newDate}"`)
      consumer.dob = req.body.dob
    }
  }

  // ── Consumer services — human-readable diff ──────────────────────────────
  if (isDirector && req.body.services !== undefined) {
    try {
      const selected = typeof req.body.services === 'string'
        ? JSON.parse(req.body.services)
        : req.body.services

      const newChecked = Array.isArray(selected) ? selected.filter((s) => typeof s === 'string') : []
      const prevChecked = (consumer.consumerServices || [])
        .filter((s) => s.checked)
        .map((s) => s.service)

      const added = newChecked.filter((s) => !prevChecked.includes(s))
      const removed = prevChecked.filter((s) => !newChecked.includes(s))

      if (added.length > 0) changes.push(`Services added: ${added.join(', ')}`)
      if (removed.length > 0) changes.push(`Services removed: ${removed.join(', ')}`)

      consumer.consumerServices = CONSUMER_SERVICES.map((s) => ({
        service: s,
        checked: newChecked.includes(s),
      }))
    } catch { /* ignore parse error */ }
  }

  // ── Document re-uploads (director only) ──────────────────────────────────
  if (isDirector && req.files) {
    for (const field of DOC_FIELDS) {
      if (req.files[field]) {
        const file = req.files[field][0]
        const key = `consumers/${req.user.agency._id}/${Date.now()}_${field}${getExtension(file.mimetype)}`
        try {
          const s3Key = await uploadToS3(file.buffer, key, file.mimetype)
          consumer[field] = {
            filename: s3Key,
            expiry: req.body[`${field}_expiry`] || consumer[field]?.expiry || null,
          }
          changes.push(`${field}: file replaced`)
        } catch {
          return next(new AppError(`Failed to upload ${field}`, 500))
        }
      } else if (req.body[`${field}_expiry`] && consumer[field]?.filename) {
        consumer[field].expiry = req.body[`${field}_expiry`]
        changes.push(`${field} expiry updated to ${req.body[`${field}_expiry`]}`)
      }
    }
  }

  if (changes.length === 0) {
    return res.status(200).json({ status: 'success', message: 'No changes detected', data: consumer })
  }

  // ── Audit trail ───────────────────────────────────────────────────────────
  const auditor = {
    user: req.user._id,
    name: `${req.user.firstName} ${req.user.lastName}`,
    role: req.user.role,
    at: new Date(),
  }

  consumer.lastUpdatedBy = auditor
  consumer.updateHistory.push({ ...auditor, changes })

  await consumer.save()
  res.status(200).json({ status: 'success', data: consumer })
})

// ── Deactivate consumer ───────────────────────────────────────────────────────
exports.deleteConsumer = catchAsync(async (req, res, next) => {
  const consumer = await Consumer.findById(req.params.id)
  if (!consumer) return next(new AppError('Consumer not found', 404))

  if (consumer.agency._id.toString() !== req.user.agency._id.toString()) {
    return next(new AppError('Access denied', 403))
  }

  if (!consumer.isActive) {
    return next(new AppError('Consumer is already deactivated', 400))
  }

  const auditor = {
    user: req.user._id,
    name: `${req.user.firstName} ${req.user.lastName}`,
    role: req.user.role,
    at: new Date(),
    reason: req.body.reason || null,
  }

  consumer.isActive = false
  consumer.deactivatedBy = auditor
  consumer.updateHistory.push({
    user: req.user._id,
    name: auditor.name,
    role: auditor.role,
    at: auditor.at,
    changes: [
      `Consumer deactivated${auditor.reason ? ` — Reason: ${auditor.reason}` : ''}`,
    ],
  })

  await consumer.save()
  res.status(200).json({ status: 'success', message: 'Consumer deactivated', data: consumer })
})

// ── Get signed URL for consumer document ─────────────────────────────────────
exports.getDocumentUrl = catchAsync(async (req, res, next) => {
  const { key } = req.query
  if (!key) return next(new AppError('No file key provided', 400))
  const url = getSignedUrl(key)
  res.status(200).json({ status: 'success', url })
})