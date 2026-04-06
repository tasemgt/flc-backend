const ConsumerSatisfaction = require('../models/directorForm/consumerSatisfaction.model')
const CriticalIncident = require('../models/directorForm/criticalIncident.model')
const ExclusionSchedule = require('../models/directorForm/exclusionSchedule.model')
const DebarVendor = require('../models/directorForm/debarVendor.model')
const DentalSummarySheet = require('../models/directorForm/dentalSummarySheet.model')
const MinorAdaptiveSummary = require('../models/directorForm/minorAdaptiveSummary.model')
const NoticeAdvisoryCommittee = require('../models/directorForm/noticeAdvisoryCommittee.model')
const Consumer = require('../models/consumer.model')
const AppError = require('../utils/appError')
const catchAsync = require('../utils/catchAsync')

const SATISFACTION_ITEMS = [
  'Are you satisfied with the services provided?',
  'Are your needs being met?',
  'Do staff treat you with respect?',
  'Are you given choices about your daily activities?',
  'Do you feel safe in your home?',
  'Are your rights respected?',
  'Do you have privacy when needed?',
  'Are your meals nutritious and prepared to your liking?',
  'Are staff on time and reliable?',
  'Would you recommend our services to others?',
]

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const QUARTERS = ['1st Qtr (JAN-MAR)','2nd Qtr (APR-JUN)','3rd Qtr (JUL-SEP)','4th Qtr (OCT-DEC)']

exports.getMeta = catchAsync(async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: { satisfactionItems: SATISFACTION_ITEMS, months: MONTHS, quarters: QUARTERS },
  })
})

// ── Consumer Satisfaction ────────────────────────────────────────────────────
exports.getSatisfactionForms = catchAsync(async (req, res) => {
  const docs = await ConsumerSatisfaction.find({ agency: req.user.agency._id }).sort('-createdAt').limit(100)
  res.status(200).json({ status: 'success', results: docs.length, data: docs })
})

exports.submitSatisfactionForm = catchAsync(async (req, res, next) => {
  const { lcNumber, personInterviewed, quarterlyPeriod, dateOfInterview, responses, clientSignature, clientSignatureDate, programManagerSignature, programManagerSignatureDate } = req.body
  const consumer = await Consumer.findOne({ lcNumber: lcNumber?.trim() })
  if (!consumer) return next(new AppError('Consumer not found', 404))
  if (consumer.agency._id.toString() !== req.user.agency._id.toString()) return next(new AppError('Access denied', 403))
  const parsedResponses = typeof responses === 'string' ? JSON.parse(responses) : responses || []
  const doc = await ConsumerSatisfaction.create({
    agency: req.user.agency._id, director: req.user._id,
    consumer: consumer._id, lcNumber: consumer.lcNumber,
    personInterviewed, quarterlyPeriod, dateOfInterview,
    sections: parsedResponses,
    clientSignature, clientSignatureDate,
    programManagerSignature, programManagerSignatureDate,
  })
  res.status(201).json({ status: 'success', data: doc })
})

// ── Critical Incident ────────────────────────────────────────────────────────
exports.getCriticalIncidents = catchAsync(async (req, res) => {
  const docs = await CriticalIncident.find({ agency: req.user.agency._id }).sort('-createdAt')
  res.status(200).json({ status: 'success', data: docs })
})

exports.upsertCriticalIncident = catchAsync(async (req, res) => {
  const { year, month, dateOfCompletion, date, signature } = req.body
  let doc = await CriticalIncident.findOne({ agency: req.user.agency._id, year })
  if (!doc) {
    doc = await CriticalIncident.create({ agency: req.user.agency._id, director: req.user._id, year, months: [] })
  }
  const existingIdx = doc.months.findIndex((m) => m.month === month)
  const entry = { month, dateOfCompletion, date, signature }
  if (existingIdx >= 0) doc.months[existingIdx] = entry
  else doc.months.push(entry)
  await doc.save()
  res.status(200).json({ status: 'success', data: doc })
})

// ── Exclusion Schedule ───────────────────────────────────────────────────────
exports.getExclusionSchedules = catchAsync(async (req, res) => {
  const docs = await ExclusionSchedule.find({ agency: req.user.agency._id }).sort('-createdAt')
  res.status(200).json({ status: 'success', data: docs })
})

exports.upsertExclusionSchedule = catchAsync(async (req, res) => {
  const { year, month, date, signature } = req.body
  let doc = await ExclusionSchedule.findOne({ agency: req.user.agency._id, year })
  if (!doc) {
    doc = await ExclusionSchedule.create({ agency: req.user.agency._id, director: req.user._id, year, months: [] })
  }
  const existingIdx = doc.months.findIndex((m) => m.month === month)
  const entry = { month, date, signature }
  if (existingIdx >= 0) doc.months[existingIdx] = entry
  else doc.months.push(entry)
  await doc.save()
  res.status(200).json({ status: 'success', data: doc })
})

// ── Debar Vendor ─────────────────────────────────────────────────────────────
exports.getDebarVendors = catchAsync(async (req, res) => {
  const docs = await DebarVendor.find({ agency: req.user.agency._id }).sort('-createdAt')
  res.status(200).json({ status: 'success', data: docs })
})

exports.upsertDebarVendor = catchAsync(async (req, res) => {
  const { year, quarter, date, signature } = req.body
  let doc = await DebarVendor.findOne({ agency: req.user.agency._id, year })
  if (!doc) {
    doc = await DebarVendor.create({ agency: req.user.agency._id, director: req.user._id, year, quarters: [] })
  }
  const existingIdx = doc.quarters.findIndex((q) => q.quarter === quarter)
  const entry = { quarter, date, signature }
  if (existingIdx >= 0) doc.quarters[existingIdx] = entry
  else doc.quarters.push(entry)
  await doc.save()
  res.status(200).json({ status: 'success', data: doc })
})

// ── Dental Summary Sheet ─────────────────────────────────────────────────────
exports.getDentalSummarySheets = catchAsync(async (req, res) => {
  const docs = await DentalSummarySheet.find({ agency: req.user.agency._id }).sort('-createdAt')
  res.status(200).json({ status: 'success', data: docs })
})

exports.submitDentalSummarySheet = catchAsync(async (req, res) => {
  const { componentCode, contractNumber, contactPerson, areaCode, telephoneNumber, serviceMonth, serviceYear, sections, signature, date } = req.body
  const parsedSections = typeof sections === 'string' ? JSON.parse(sections) : sections || []
  const doc = await DentalSummarySheet.create({
    agency: req.user.agency._id, director: req.user._id,
    componentCode, contractNumber, contactPerson, areaCode, telephoneNumber,
    serviceMonth, serviceYear, sections: parsedSections, signature, date,
  })
  res.status(201).json({ status: 'success', data: doc })
})

// ── Minor Adaptive Summary ───────────────────────────────────────────────────
exports.getMinorAdaptiveSummaries = catchAsync(async (req, res) => {
  const docs = await MinorAdaptiveSummary.find({ agency: req.user.agency._id }).sort('-createdAt')
  res.status(200).json({ status: 'success', data: docs })
})

exports.submitMinorAdaptiveSummary = catchAsync(async (req, res) => {
  const { componentCode, contractNumber, contactPerson, areaCode, telephoneNumber, serviceMonth, serviceYear, sections, signature, date } = req.body
  const parsedSections = typeof sections === 'string' ? JSON.parse(sections) : sections || []
  const doc = await MinorAdaptiveSummary.create({
    agency: req.user.agency._id, director: req.user._id,
    componentCode, contractNumber, contactPerson, areaCode, telephoneNumber,
    serviceMonth, serviceYear, sections: parsedSections, signature, date,
  })
  res.status(201).json({ status: 'success', data: doc })
})

// ── Notice for Advisory Committee ────────────────────────────────────────────
exports.getNoticeAdvisoryForms = catchAsync(async (req, res) => {
  const docs = await NoticeAdvisoryCommittee.find({ agency: req.user.agency._id }).sort('-createdAt')
  res.status(200).json({ status: 'success', data: docs })
})

exports.submitNoticeAdvisory = catchAsync(async (req, res) => {
  const { date, dateOfMeeting, timeOfMeeting, venue, copy } = req.body
  const doc = await NoticeAdvisoryCommittee.create({
    agency: req.user.agency._id, director: req.user._id,
    date, dateOfMeeting, timeOfMeeting, venue, copy: copy || '',
  })
  res.status(201).json({ status: 'success', data: doc })
})