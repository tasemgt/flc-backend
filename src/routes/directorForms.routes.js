const express = require('express')
const ctrl = require('../controllers/directorForms.controller')
const { authenticate, authorize } = require('../middlewares/auth.middleware')

const router = express.Router()

router.use(authenticate, authorize('director'))

router.get('/meta', ctrl.getMeta)
router.get('/satisfaction', ctrl.getSatisfactionForms)
router.post('/satisfaction', ctrl.submitSatisfactionForm)
router.get('/critical-incident', ctrl.getCriticalIncidents)
router.post('/critical-incident', ctrl.upsertCriticalIncident)
router.get('/exclusion-schedule', ctrl.getExclusionSchedules)
router.post('/exclusion-schedule', ctrl.upsertExclusionSchedule)
router.get('/debar-vendor', ctrl.getDebarVendors)
router.post('/debar-vendor', ctrl.upsertDebarVendor)
router.get('/dental-summary', ctrl.getDentalSummarySheets)
router.post('/dental-summary', ctrl.submitDentalSummarySheet)
router.get('/minor-adaptive', ctrl.getMinorAdaptiveSummaries)
router.post('/minor-adaptive', ctrl.submitMinorAdaptiveSummary)
router.get('/notice-advisory', ctrl.getNoticeAdvisoryForms)
router.post('/notice-advisory', ctrl.submitNoticeAdvisory)

module.exports = router