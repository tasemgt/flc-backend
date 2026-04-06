const ConsumerForm = require('../models/form/consumerForm.base.model')
const DentalForm = require('../models/form/dentalForm.model')
const EnvironmentalChecklistForm = require('../models/form/environmentalChecklistForm.model')
const HotWaterForm = require('../models/form/hotWaterForm.model')
const FireEvacForm = require('../models/form/fireEvacForm.model')
const FireEmergencyForm = require('../models/form/fireEmergencyForm.model')
const PoisonAssessmentForm = require('../models/form/poisonAssessmentForm.model')
const LegalAssessmentForm = require('../models/form/legalAssessmentForm.model')
const RespiteServiceForm = require('../models/form/respiteServiceForm.model')
const RssSlServiceForm = require('../models/form/rssSlServiceForm.model')
const SupportedHomeLivingForm = require('../models/form/supportedHomeLivingForm.model')
const SupportedEmploymentForm = require('../models/form/supportedEmploymentForm.model')
const DayHabilitationForm = require('../models/form/dayHabilitationForm.model')
const PrnMedicationForm = require('../models/form/prnMedicationForm.model')
const ConsentMedicalInfoForm = require('../models/form/consentMedicalInfoForm.model')
const Consumer = require('../models/consumer.model')
const AppError = require('../utils/appError')
const catchAsync = require('../utils/catchAsync')

const ENVIRONMENTAL_CHECKLIST = [
  {
    title: 'General',
    questions: [
      'Are walls, ceiling and baseboards clean?',
      'Are they free from chips and holes?',
      'Is wall paper clean and well maintained?',
      'Are vents free of lint and dust?',
      'Are floors free of holes?',
      'Are tiles free of chips and cracks?',
      'Are rooms odor free?',
      'Furniture in good condition?',
      'Yard free of Ant beds?',
      'Smoke Alarms functional?',
      'All light fixtures working?',
      'Heating and cooling system working?',
      'Any Hazards outside?',
    ],
  },
  {
    title: 'Bedrooms',
    questions: [
      'Bed frames and mattresses in good condition?',
      'Curtains and Blinds well maintained?',
      'Bed have pillows, sheets and spread?',
      'Personal items well stored?',
    ],
  },
  {
    title: 'Bathrooms',
    questions: [
      'Do toilets flush properly?',
      'Are the commodes and tubs clean?',
      'Are the areas free of odor?',
      'Are towels and paper towels provided?',
      'Area free of dirty linens?',
      'Is liquid soap provided?',
      'Is floor free of running water?',
    ],
  },
  {
    title: 'Kitchen',
    questions: [
      'Is refrigerator clean and odor free?',
      'Are all food properly stored?',
      'Is the pantry clean?',
      'Are dry food stored properly?',
      'Are countertops clean?',
      'Are all appliances working?',
      'Is trash covered?',
      'Is there a fire extinguisher?',
      'Are cleaning supplies stored away from edibles?',
    ],
  },
  {
    title: 'Medical Storage',
    questions: [
      'Are Externals and internals stored separately?',
      'Are individual medications stored separate boxes and properly labelled?',
      'Are Expired medications present?',
      'Is the storage place locked?',
      'Is the area clean?',
      'Can you locate medication book?',
      "Is the Nurse's telephone number posted?",
    ],
  },
  {
    title: 'Laundry Area',
    questions: [
      'Is the area clean and organized?',
      'Is the dryer free of lint?',
      'Are laundry supplies properly stored?',
    ],
  },
]

const HOT_WATER_QUESTIONS = [
  'Client can identify hot water',
  'Client can identify cold water',
  'Client knows how to use hot and cold water',
  'Client can adjust water temperature',
]

const FIRE_EVAC_QUESTIONS = [
  'Client can choose primary escape route',
  'Client can choose alternate escape route during fire drill',
  'Client can stay at designated safety waiting area',
  'Client can identify fire alarm sound',
  'Client can identify the device to sound fire alarm',
]

const POISON_QUESTIONS = [
  'Can individual tell signs of poison like skull and crossbones?',
  'Individual knows that detergent, chlorox and windex are not drinkable.',
  'When presented with Ajax, Ammonia, Chlorox, Windex and Fabuloso, could Consumer demonstrate how to use them',
  'When presented with a bottle of water and fabuloso bottle can individual rightly choose the one to drink?',
  'Can Consumer state 2 dangers of wrong use of toxic substances?',
]

const LEGAL_QUESTIONS = [
  { question: '1. The consumer is able to make decisions which promote his/her health, safety and welfare:', subQuestion: 'Medical' },
  { question: '1. The consumer is able to make decisions which promote his/her health, safety and welfare:', subQuestion: 'Financial' },
  { question: '1. The consumer is able to make decisions which promote his/her health, safety and welfare:', subQuestion: 'Programmatic' },
  { question: '2. The Consumer is able to express preferences, choices, and provide input in the interdisciplinary Team process:', subQuestion: 'Living Arrangement' },
  { question: '2. The Consumer is able to express preferences, choices, and provide input in the interdisciplinary Team process:', subQuestion: 'Leisure Activities' },
  { question: '2. The Consumer is able to express preferences, choices, and provide input in the interdisciplinary Team process:', subQuestion: 'HCS-O Services' },
  { question: '2. The Consumer is able to express preferences, choices, and provide input in the interdisciplinary Team process:', subQuestion: 'Generic Services' },
  { question: '2. The Consumer is able to express preferences, choices, and provide input in the interdisciplinary Team process:', subQuestion: 'Educational / Vocational Services' },
  { question: '3. The consumer is capable of giving informed consent.', subQuestion: '' },
  { question: '4. The Consumer is capable of self advocacy and has demonstrated the exercise of his/her rights as evidenced by:', subQuestion: 'Voting' },
  { question: '4. The Consumer is capable of self advocacy and has demonstrated the exercise of his/her rights as evidenced by:', subQuestion: 'Receiving and Opening Mail' },
  { question: '4. The Consumer is capable of self advocacy and has demonstrated the exercise of his/her rights as evidenced by:', subQuestion: 'Expressing wants and needs' },
  { question: '4. The Consumer is capable of self advocacy and has demonstrated the exercise of his/her rights as evidenced by:', subQuestion: 'Obtaining citizenship information and education' },
  { question: '5. The consumer is capable of registering complaints.', subQuestion: '' },
]

const RESPITE_ACTIVITIES = [
  { title: 'Activities of Daily Living', items: ['Bathing','Dressing','Personal Hygiene','Eating','Meal Planning','Meal Preparation','Housekeeping'] },
  { title: 'Habitation', items: ['Improve Independent Living Skills','Community Integration','Develop Socially Valued Behaviors','Use of Natural Supports','Participate in Leisure Activities','IP Skill Development'] },
  { title: 'Assisting With', items: ['Ambulation and Mobility','Reinforcing','Reinforcing Specialized Therapies','Transportation','Supervising Safety and Security','Other'] },
]

const RSS_ACTIVITIES = [
  { title: 'Activities of Daily Living', items: ['Bathing','Dressing','Personal Hygiene','Eating','Meal Planning','Meal Preparation','Housekeeping'] },
  { title: 'Habitation', items: ['Improve Independent Living Skills','Community Integration','Develop Socially Valued Behaviors','Use of Natural Supports','Participate in Leisure Activities','IP Skill Development'] },
  { title: 'Assisting With', items: ['Ambulation and Mobility','Administration of Medication','Reinforcing Specialized Therapies','Transportation','Supervising Safety and Security'] },
  { title: 'Night Shift', items: ['Supervising Safety and Security','Monitoring Health','Monitoring Personal Hygiene'] },
  { title: 'Not in Home', items: ['Temporary Discharge','Active on Leave'] },
]

const DAY_HAB_ACTIVITIES = [
  { title: 'Self-Help Skills', items: ['Personal Hygiene','Eating','Meal Preparation','Cleaning'] },
  { title: 'Adaptive Skills', items: ['Ambulation and Mobility','Reinforcing Therapies'] },
  { title: 'Socialization Skills', items: ['Communication','Socialization Skills Development','Community Activities','Group Activity','Transportation'] },
  { title: 'Implementation Plan Skill Development', items: ['Other','Other'] },
]

// ── Helper — resolve consumer from lcNumber or consumerId ───────────────────
const resolveConsumer = async (lcNumber, consumerId, agencyId, next) => {
  let consumer
  if (consumerId) {
    consumer = await Consumer.findById(consumerId)
  } else if (lcNumber) {
    consumer = await Consumer.findOne({ lcNumber: lcNumber.trim() })
  }
  if (!consumer) return next(new AppError('Consumer not found with that LC Number', 404))
  if (consumer.agency._id.toString() !== agencyId.toString()) {
    return next(new AppError('Consumer does not belong to your agency', 403))
  }
  return consumer
}

// ── Get all forms for agency (optionally filtered by consumer) ───────────────
exports.getForms = catchAsync(async (req, res) => {
  const filter = { agency: req.user.agency._id }
  if (req.query.consumer) filter.consumer = req.query.consumer
  if (req.query.recordType) filter.recordType = req.query.recordType

  const page = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20)
  const skip = (page - 1) * limit

  const [forms, total] = await Promise.all([
    ConsumerForm.find(filter).skip(skip).limit(limit).sort('-createdAt'),
    ConsumerForm.countDocuments(filter),
  ])

  res.status(200).json({ status: 'success', total, results: forms.length, page, data: forms })
})

// ── Get single form ──────────────────────────────────────────────────────────
exports.getForm = catchAsync(async (req, res, next) => {
  const form = await ConsumerForm.findById(req.params.id)
  if (!form) return next(new AppError('Form not found', 404))
  if (form.agency.toString() !== req.user.agency._id.toString()) {
    return next(new AppError('Access denied', 403))
  }
  res.status(200).json({ status: 'success', data: form })
})

// ── Get checklist data (for building form UI) ────────────────────────────────
exports.getFormMeta = catchAsync(async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      environmentalChecklist: ENVIRONMENTAL_CHECKLIST,
      hotWaterQuestions: HOT_WATER_QUESTIONS,
      fireEvacQuestions: FIRE_EVAC_QUESTIONS,
      poisonQuestions: POISON_QUESTIONS,
      legalQuestions: LEGAL_QUESTIONS,
      respiteActivities: RESPITE_ACTIVITIES,
      rssActivities: RSS_ACTIVITIES,
      dayHabActivities: DAY_HAB_ACTIVITIES,
      // Supported Home and Supported Employment use RSS activities
      supportedHomeActivities: RSS_ACTIVITIES,
      supportedEmploymentActivities: RESPITE_ACTIVITIES,
    },
  })
})

// ── Submit Dental Form ───────────────────────────────────────────────────────
exports.submitDentalForm = catchAsync(async (req, res, next) => {
  const { lcNumber, consumerId, dateOfAppointment, signatoryName, examinerName, diagnosis, prescription } = req.body
  const consumer = await resolveConsumer(lcNumber, consumerId, req.user.agency._id, next)
  if (!consumer) return

  const form = await DentalForm.create({
    formName: 'Dental Examination Form',
    recordType: 'DentalForm',
    consumer: consumer._id,
    lcNumber: consumer.lcNumber,
    dateOfAppointment,
    signatoryName,
    agency: req.user.agency._id,
    staff: req.user._id,
    examinerName,
    diagnosis: diagnosis || '',
    prescription: prescription || '',
  })

  res.status(201).json({ status: 'success', data: form })
})

// ── Submit Environmental Checklist Form ─────────────────────────────────────
exports.submitEnvironmentalForm = catchAsync(async (req, res, next) => {
  const { lcNumber, consumerId, dateOfAppointment, signatoryName, inspectorName, siteInspected, titleOfInspection, checklist } = req.body
  const consumer = await resolveConsumer(lcNumber, consumerId, req.user.agency._id, next)
  if (!consumer) return

  let parsedChecklist = checklist
  if (typeof checklist === 'string') {
    try { parsedChecklist = JSON.parse(checklist) } catch { parsedChecklist = [] }
  }

  const form = await EnvironmentalChecklistForm.create({
    formName: 'Environmental Safety Checklist',
    recordType: 'EnvironmentalChecklistForm',
    consumer: consumer._id,
    lcNumber: consumer.lcNumber,
    dateOfAppointment,
    signatoryName,
    agency: req.user.agency._id,
    staff: req.user._id,
    inspectorName,
    siteInspected,
    titleOfInspection,
    checklist: parsedChecklist,
  })

  res.status(201).json({ status: 'success', data: form })
})

// ── Submit Hot Water Assessment Form ────────────────────────────────────────
exports.submitHotWaterForm = catchAsync(async (req, res, next) => {
  const { lcNumber, consumerId, dateOfAppointment, signatoryName, address, residentialType, strengths, needs, recommendations, responses } = req.body
  const consumer = await resolveConsumer(lcNumber, consumerId, req.user.agency._id, next)
  if (!consumer) return

  let parsedResponses = responses
  if (typeof responses === 'string') {
    try { parsedResponses = JSON.parse(responses) } catch { parsedResponses = [] }
  }

  const form = await HotWaterForm.create({
    formName: 'Hot Water Assessment',
    recordType: 'HotWaterForm',
    consumer: consumer._id,
    lcNumber: consumer.lcNumber,
    dateOfAppointment,
    signatoryName,
    agency: req.user.agency._id,
    staff: req.user._id,
    address,
    residentialType,
    strengths: strengths || '',
    needs: needs || '',
    recommendations: recommendations || '',
    responses: parsedResponses,
  })

  res.status(201).json({ status: 'success', data: form })
})

// ── Submit Fire Evacuation Assessment Form ───────────────────────────────────
exports.submitFireEvacForm = catchAsync(async (req, res, next) => {
  const { lcNumber, consumerId, dateOfAppointment, signatoryName, address, residentialType, strengths, needs, recommendations, responses } = req.body
  const consumer = await resolveConsumer(lcNumber, consumerId, req.user.agency._id, next)
  if (!consumer) return

  let parsedResponses = responses
  if (typeof responses === 'string') {
    try { parsedResponses = JSON.parse(responses) } catch { parsedResponses = [] }
  }

  const form = await FireEvacForm.create({
    formName: 'Fire Evacuation Assessment',
    recordType: 'FireEvacForm',
    consumer: consumer._id,
    lcNumber: consumer.lcNumber,
    dateOfAppointment,
    signatoryName,
    agency: req.user.agency._id,
    staff: req.user._id,
    address,
    residentialType,
    strengths: strengths || '',
    needs: needs || '',
    recommendations: recommendations || '',
    responses: parsedResponses,
  })

  res.status(201).json({ status: 'success', data: form })
})

// ── Submit Fire/Emergency Drill Form ────────────────────────────────────────
exports.submitFireEmergencyForm = catchAsync(async (req, res, next) => {
  const { lcNumber, consumerId, dateOfAppointment, signatoryName, drillOfficial, personsEvacuated, fireLocation, address, residentialType, beginTime, endTime, followUpAction } = req.body
  const consumer = await resolveConsumer(lcNumber, consumerId, req.user.agency._id, next)
  if (!consumer) return

  const form = await FireEmergencyForm.create({
    formName: 'Fire / Emergency Drill',
    recordType: 'FireEmergencyForm',
    consumer: consumer._id,
    lcNumber: consumer.lcNumber,
    dateOfAppointment,
    signatoryName,
    agency: req.user.agency._id,
    staff: req.user._id,
    drillOfficial,
    personsEvacuated,
    fireLocation,
    address,
    residentialType,
    beginTime,
    endTime,
    followUpAction: followUpAction || '',
  })

  res.status(201).json({ status: 'success', data: form })
})

// ── Submit Poison Assessment Form ────────────────────────────────────────────
exports.submitPoisonForm = catchAsync(async (req, res, next) => {
  const { lcNumber, consumerId, dateOfAppointment, signatoryName, address, responses } = req.body
  const consumer = await resolveConsumer(lcNumber, consumerId, req.user.agency._id, next)
  if (!consumer) return

  let parsedResponses = responses
  if (typeof responses === 'string') {
    try { parsedResponses = JSON.parse(responses) } catch { parsedResponses = [] }
  }

  const form = await PoisonAssessmentForm.create({
    formName: 'Toxic Poison Assessment',
    recordType: 'PoisonAssessmentForm',
    consumer: consumer._id,
    lcNumber: consumer.lcNumber,
    dateOfAppointment,
    signatoryName,
    agency: req.user.agency._id,
    staff: req.user._id,
    address,
    responses: parsedResponses,
  })

  res.status(201).json({ status: 'success', data: form })
})

// ── Submit Legal Assessment Form ─────────────────────────────────────────────
exports.submitLegalForm = catchAsync(async (req, res, next) => {
  const { lcNumber, consumerId, dateOfAppointment, signatoryName, dob, evaluator, minorOrAdult, currentStatus, recommendation, guardianshipType, responses, actionToBeTaken } = req.body
  const consumer = await resolveConsumer(lcNumber, consumerId, req.user.agency._id, next)
  if (!consumer) return

  let parsedResponses = responses
  if (typeof responses === 'string') {
    try { parsedResponses = JSON.parse(responses) } catch { parsedResponses = [] }
  }

  const form = await LegalAssessmentForm.create({
    formName: 'Annual Assessment of Legal Status',
    recordType: 'LegalAssessmentForm',
    consumer: consumer._id,
    lcNumber: consumer.lcNumber,
    dateOfAppointment,
    signatoryName,
    agency: req.user.agency._id,
    staff: req.user._id,
    dob,
    evaluator,
    minorOrAdult,
    currentStatus,
    recommendation,
    guardianshipType,
    responses: parsedResponses,
    actionToBeTaken: actionToBeTaken || '',
  })

  res.status(201).json({ status: 'success', data: form })
})

// ── Helper Function — build sections from activity definitions + submitted times ───────
const buildSections = (activityDefs, timesData) => {
  let parsedTimes = timesData
  if (typeof timesData === 'string') {
    try { parsedTimes = JSON.parse(timesData) } catch { parsedTimes = {} }
  }

  return activityDefs.map((section) => ({
    sectionTitle: section.title,
    activities: section.items.map((item) => {
      const key = `${section.title}__${item}`
      const times = parsedTimes?.[key] || {}
      return {
        activityName: item,
        morningIn: times.morningIn || '',
        morningOut: times.morningOut || '',
        afternoonIn: times.afternoonIn || '',
        afternoonOut: times.afternoonOut || '',
        eveningIn: times.eveningIn || '',
        eveningOut: times.eveningOut || '',
      }
    }),
  }))
}

// ── Submit Delivery Log (shared logic) ───────────────────────────────────────
const submitDeliveryLog = async (Model, formName, recordType, activityDefs, req, res, next) => {
  const { lcNumber, consumerId, dateOfAppointment, signatoryName, placeOfService, times, comment } = req.body
  const consumer = await resolveConsumer(lcNumber, consumerId, req.user.agency._id, next)
  if (!consumer) return

  const sections = buildSections(activityDefs, times)

  let parsedComment = comment
  if (typeof comment === 'string') {
    try { parsedComment = JSON.parse(comment) } catch { parsedComment = {} }
  }

  const form = await Model.create({
    formName,
    recordType,
    consumer: consumer._id,
    lcNumber: consumer.lcNumber,
    dateOfAppointment,
    signatoryName,
    agency: req.user.agency._id,
    staff: req.user._id,
    placeOfService,
    sections,
    comment: parsedComment || {},
  })

  res.status(201).json({ status: 'success', data: form })
}

exports.submitRespiteForm = catchAsync(async (req, res, next) => {
  await submitDeliveryLog(RespiteServiceForm, 'Respite Service Delivery Log', 'RespiteServiceForm', RESPITE_ACTIVITIES, req, res, next)
})

exports.submitRssSlForm = catchAsync(async (req, res, next) => {
  await submitDeliveryLog(RssSlServiceForm, 'RSS and SL Service Delivery Log', 'RssSlServiceForm', RSS_ACTIVITIES, req, res, next)
})

exports.submitSupportedHomeForm = catchAsync(async (req, res, next) => {
  await submitDeliveryLog(SupportedHomeLivingForm, 'Supported Home Living CFC-PASS Service Delivery', 'SupportedHomeLivingForm', RSS_ACTIVITIES, req, res, next)
})

exports.submitSupportedEmploymentForm = catchAsync(async (req, res, next) => {
  await submitDeliveryLog(SupportedEmploymentForm, 'Supported Employment/EA Service Delivery', 'SupportedEmploymentForm', RESPITE_ACTIVITIES, req, res, next)
})

exports.submitDayHabForm = catchAsync(async (req, res, next) => {
  await submitDeliveryLog(DayHabilitationForm, 'Day Habilitation Service Delivery', 'DayHabilitationForm', DAY_HAB_ACTIVITIES, req, res, next)
})

// ── Submit PRN Medication List ───────────────────────────────────────────────
exports.submitPrnForm = catchAsync(async (req, res, next) => {
  const { lcNumber, consumerId, dateOfAppointment, signatoryName, dob, allergies, physicianName, additionalPrnMeds } = req.body
  const consumer = await resolveConsumer(lcNumber, consumerId, req.user.agency._id, next)
  if (!consumer) return

  const form = await PrnMedicationForm.create({
    formName: 'PRN Medication List',
    recordType: 'PrnMedicationForm',
    consumer: consumer._id,
    lcNumber: consumer.lcNumber,
    dateOfAppointment,
    signatoryName,
    agency: req.user.agency._id,
    staff: req.user._id,
    dob,
    allergies,
    physicianName,
    additionalPrnMeds: additionalPrnMeds || '',
  })

  res.status(201).json({ status: 'success', data: form })
})

// ── Submit Consent for Release of Medical Information ────────────────────────
exports.submitConsentForm = catchAsync(async (req, res, next) => {
  const { lcNumber, consumerId, dateOfAppointment, signatoryName, dob, ssn, authorizedParty, purpose, limited } = req.body
  const consumer = await resolveConsumer(lcNumber, consumerId, req.user.agency._id, next)
  if (!consumer) return

  const form = await ConsentMedicalInfoForm.create({
    formName: 'Consent for Release of Medical Information',
    recordType: 'ConsentMedicalInfoForm',
    consumer: consumer._id,
    lcNumber: consumer.lcNumber,
    dateOfAppointment,
    signatoryName,
    agency: req.user.agency._id,
    staff: req.user._id,
    dob,
    ssn,
    authorizedParty,
    purpose,
    limited,
  })

  res.status(201).json({ status: 'success', data: form })
})


// ── Delete form ──────────────────────────────────────────────────────────────
exports.deleteForm = catchAsync(async (req, res, next) => {
  const form = await ConsumerForm.findById(req.params.id)
  if (!form) return next(new AppError('Form not found', 404))
  if (form.agency.toString() !== req.user.agency._id.toString()) {
    return next(new AppError('Access denied', 403))
  }
  await form.deleteOne()
  res.status(204).json({ status: 'success', data: null })
})