const NursingServiceDelivery = require('../models/nurseForm/nursingServiceDelivery.model')
const NursingServiceChecklist = require('../models/nurseForm/nursingServiceChecklist.model')
const RnDelegationChecklist = require('../models/nurseForm/rnDelegationChecklist.model')
const NursingTasksScreening = require('../models/nurseForm/nursingTasksScreening.model')
const ExclusionHhcc = require('../models/nurseForm/exclusionHhcc.model')
const ComprehensiveNursingAssessment = require('../models/nurseForm/comprehensiveNursingAssessment.model')
const AppError = require('../utils/appError')
const catchAsync = require('../utils/catchAsync')

const CHECKLIST = require('../data/nursingServiceChecklist.data');

const NURSING_DESCRIPTIONS = [
  '1. Preparing and administering medication or performing a treatment as ordered.',
  '2. Assisting with or observing administration of a medication or the performance of a treatment.',
  '3. Assessing health status face-to-face or by video conference.',
  '4. Drug reconciliation.',
  '5. Reviewing documents to evaluate quality of care.',
  '6. Conducting an RN nursing assessment (RN only).*',
  '7. Providing special needs training.*',
  '8. Reviewing documents, including online, in preparation for training.',
  '9. Communicating with pharmacist, health insurance provider or Social Security Administration (SSA) by telephone or face-to-face.',
  '10. Supervising a Licensed Vocational Nurse (LVN) (RN only).',
  '11. RN Delegation including training on nursing tasks and verification of competency (RN only).',
  '12. Participating in service planning meeting.*',
  '13. Participating in development of an Individual Plan of Care (IPC).*',
  '15. Annual Nursing Report.*',
  '16. Other',
]

const MEDICATION_ROUTES = [
  'Oral', 'Eye or ear drops', 'Intravenous/IV', 'Topical',
  'Injections (Including insulin)', 'Nebulizer', 'Nasal',
  'Sublingual (under the tongue)', 'Enteral tube/naso-gastric (NG)/gastric (G-tube)',
  'Metered dose inhaler (by mouth)', 'Suppositories (rectal or vaginal)',
]

const TASKS_SECTIONS = [
  { title: 'Special Procedures', items: ['Does the individual require assistance from paid staff to measure pulse, respiration, blood pressure, temperature, weight, fluid intake or output, oxygen saturation or glucose levels?', 'Does the individual require assistance from paid staff to perform sterile procedures?', 'Does the individual require assistance from paid staff to use a CPAP, BiPAP or other oxygen therapy?', 'Does the individual require assistance from paid staff to use a vagal nerve stimulator for seizure control?', 'Does the individual require assistance from paid staff to administer PRN medication to manage behavior?'] },
  { title: 'Eating', items: ['Does the individual require paid staff to provide intravenous/IV nutrition or NG or G-tube feeding, special diets or additives?', 'Does the individual require paid staff to intervene due to a history of frequent choking episodes?'] },
  { title: 'Bathing', items: ['Does the individual require paid staff to bathe him/her using specific bathing techniques because the individual has a chronic condition?'] },
  { title: 'Toileting', items: ['Does the individual require paid staff to perform urinary catheterization, either long term or occasionally?', 'Does the individual require paid staff to intervene due to a history of bowel impactions/chronic constipation that required medical intervention?'] },
  { title: 'Mobility', items: ['Does the individual require paid staff to change his/her position to prevent skin breakdown?', 'Does the individual require paid staff to use a mechanical lift to transfer him/her?', 'Does the individual require the use of physical or mechanical restraints by paid staff?'] },
]

const getList = (Model, agencyId) => Model.find({ agency: agencyId }).sort('-createdAt').limit(100)
const getOne = async (Model, id, agencyId, next) => {
  const doc = await Model.findById(id)
  if (!doc) return next(new AppError('Form not found', 404))
  if (doc.agency.toString() !== agencyId.toString()) return next(new AppError('Access denied', 403))
  return doc
}

exports.getMeta = catchAsync(async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: { nursingDescriptions: NURSING_DESCRIPTIONS, medicationRoutes: MEDICATION_ROUTES, tasksSections: TASKS_SECTIONS },
  })
})

// ── Nursing Service Delivery ─────────────────────────────────────────────────
exports.getNursingDeliveries = catchAsync(async (req, res) => {
  const docs = await getList(NursingServiceDelivery, req.user.agency._id)
  res.status(200).json({ status: 'success', results: docs.length, data: docs })
})

exports.submitNursingDelivery = catchAsync(async (req, res, next) => {
  const { individualName, location, lcNumber, serviceDate, beginTime, endTime, unitsOfService, nurseName, nurseSignature, title, staffID, checkedDescriptions, checkedComponents } = req.body
  const parsedDesc = typeof checkedDescriptions === 'string' ? JSON.parse(checkedDescriptions) : checkedDescriptions || []
  const parsedComp = typeof checkedComponents === 'string' ? JSON.parse(checkedComponents) : checkedComponents || []
  const doc = await NursingServiceDelivery.create({
    agency: req.user.agency._id, staff: req.user._id,
    individualName, location, lcNumber, serviceDate, beginTime, endTime,
    unitsOfService, nurseName, nurseSignature, title, staffID,
    descriptions: NURSING_DESCRIPTIONS.map((item, i) => ({ item, checked: parsedDesc.includes(i) })),
    nursingComponent: parsedComp,
  })
  res.status(201).json({ status: 'success', data: doc })
})

// ── Nursing Service Checklist ────────────────────────────────────────────────
exports.getNursingChecklists = catchAsync(async (req, res) => {
  const docs = await getList(NursingServiceChecklist, req.user.agency._id)
  res.status(200).json({ status: 'success', results: docs.length, data: docs })
})

exports.submitNursingChecklist = catchAsync(async (req, res) => {
  const { date, checkedItems } = req.body
  const parsed = typeof checkedItems === 'string' ? JSON.parse(checkedItems) : checkedItems || {}
  // console.log('Checklist', CHECKLIST);
  const descriptions = CHECKLIST.map((section) => ({
    title: section.title,
    items: section.items.map((item) => ({
      title: item.title,
      checked: !!(parsed[item.title]),
      kids: item.kids.map((k) => ({ title: k, checked: !!(parsed[k]) })),
    })),
  }))
  const doc = await NursingServiceChecklist.create({ agency: req.user.agency._id, staff: req.user._id, date, descriptions })
  res.status(201).json({ status: 'success', data: doc })
})

// ── RN Delegation Checklist ──────────────────────────────────────────────────
exports.getRnDelegations = catchAsync(async (req, res) => {
  const docs = await getList(RnDelegationChecklist, req.user.agency._id)
  res.status(200).json({ status: 'success', results: docs.length, data: docs })
})

exports.submitRnDelegation = catchAsync(async (req, res) => {
  const { providerName, reviewerIndividual, contractComponentCode, date, sections } = req.body
  const parsed = typeof sections === 'string' ? JSON.parse(sections) : sections || []
  const doc = await RnDelegationChecklist.create({
    agency: req.user.agency._id, staff: req.user._id,
    providerName, reviewerIndividual, contractComponentCode, date, sections: parsed,
  })
  res.status(201).json({ status: 'success', data: doc })
})

// ── Nursing Tasks Screening ──────────────────────────────────────────────────
exports.getNursingTasksScreenings = catchAsync(async (req, res) => {
  const docs = await getList(NursingTasksScreening, req.user.agency._id)
  res.status(200).json({ status: 'success', results: docs.length, data: docs })
})

exports.submitNursingTasksScreening = catchAsync(async (req, res) => {
  const { programParticipant, date, physicianDelegation, checkedRoutes, sectionAnswers, selectedReview, programProviderSignature, programProviderDate } = req.body
  const parsedRoutes = typeof checkedRoutes === 'string' ? JSON.parse(checkedRoutes) : checkedRoutes || []
  const parsedAnswers = typeof sectionAnswers === 'string' ? JSON.parse(sectionAnswers) : sectionAnswers || {}
  const doc = await NursingTasksScreening.create({
    agency: req.user.agency._id, staff: req.user._id,
    programParticipant, date, physicianDelegation,
    medicationRoutes: MEDICATION_ROUTES.map((route) => ({ route, checked: parsedRoutes.includes(route) })),
    sections: TASKS_SECTIONS.map((section) => ({
      title: section.title,
      items: section.items.map((question) => ({ question, answer: parsedAnswers[question] || 'no' })),
    })),
    selectedReview: parseInt(selectedReview, 10) || 0,
    programProviderSignature, programProviderDate,
  })
  res.status(201).json({ status: 'success', data: doc })
})

// ── Exclusion HH/CC ──────────────────────────────────────────────────────────
exports.getExclusionHhcc = catchAsync(async (req, res) => {
  const docs = await getList(ExclusionHhcc, req.user.agency._id)
  res.status(200).json({ status: 'success', results: docs.length, data: docs })
})

exports.submitExclusionHhcc = catchAsync(async (req, res) => {
  const { individualName, hhccProviderName, nurseSignature, date } = req.body
  const doc = await ExclusionHhcc.create({ agency: req.user.agency._id, staff: req.user._id, individualName, hhccProviderName, nurseSignature, date })
  res.status(201).json({ status: 'success', data: doc })
})

// ── Comprehensive Nursing Assessment ────────────────────────────────────────
exports.getComprehensiveAssessments = catchAsync(async (req, res) => {
  const docs = await getList(ComprehensiveNursingAssessment, req.user.agency._id)
  res.status(200).json({ status: 'success', results: docs.length, data: docs })
})

exports.submitComprehensiveAssessment = catchAsync(async (req, res) => {
  const { individualName, dob, assessmentDate, healthCareTeam, supports, healthHistory, currentMedications, systemChecks, rnSignature, individualSignature, signatureDate } = req.body
  const parse = (v) => typeof v === 'string' ? JSON.parse(v) : v || []
  const doc = await ComprehensiveNursingAssessment.create({
    agency: req.user.agency._id, staff: req.user._id,
    individualName, dob, assessmentDate,
    healthCareTeam: parse(healthCareTeam),
    supports: parse(supports),
    healthHistory: parse(healthHistory),
    currentMedications: parse(currentMedications),
    systemChecks: parse(systemChecks),
    rnSignature, individualSignature, signatureDate,
  })
  res.status(201).json({ status: 'success', data: doc })
})

// ── Generic get single ───────────────────────────────────────────────────────
exports.getNurseFormById = catchAsync(async (req, res, next) => {
  const models = { NursingServiceDelivery, NursingServiceChecklist, RnDelegationChecklist, NursingTasksScreening, ExclusionHhcc, ComprehensiveNursingAssessment }
  const { type, id } = req.params
  const Model = models[type]
  if (!Model) return next(new AppError('Unknown form type', 400))
  const doc = await getOne(Model, id, req.user.agency._id, next)
  if (!doc) return
  res.status(200).json({ status: 'success', data: doc })
})