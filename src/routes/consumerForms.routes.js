const express = require('express')
const ctrl = require('../controllers/consumerForms.controller')
const { authenticate, authorize } = require('../middlewares/auth.middleware')

const router = express.Router()
const allRoles = ['director', 'nurse', 'caregiver']

router.use(authenticate)

// Meta — checklist data for building form UIs
router.get('/meta', authorize(...allRoles), ctrl.getFormMeta)

// List and get forms
router.get('/', authorize(...allRoles), ctrl.getForms)
router.get('/:id', authorize(...allRoles), ctrl.getForm)
router.delete('/:id', authorize('director'), ctrl.deleteForm)

// Submit forms — all authenticated roles
router.post('/dental', authorize(...allRoles), ctrl.submitDentalForm)
router.post('/environmental', authorize(...allRoles), ctrl.submitEnvironmentalForm)
router.post('/hot-water', authorize(...allRoles), ctrl.submitHotWaterForm)
router.post('/fire-evac', authorize(...allRoles), ctrl.submitFireEvacForm)
router.post('/fire-emergency', authorize(...allRoles), ctrl.submitFireEmergencyForm)
router.post('/poison', authorize(...allRoles), ctrl.submitPoisonForm)
router.post('/legal', authorize(...allRoles), ctrl.submitLegalForm)
router.post('/respite', authorize(...allRoles), ctrl.submitRespiteForm)
router.post('/rss-sl', authorize(...allRoles), ctrl.submitRssSlForm)
router.post('/supported-home', authorize(...allRoles), ctrl.submitSupportedHomeForm)
router.post('/supported-employment', authorize(...allRoles), ctrl.submitSupportedEmploymentForm)
router.post('/day-habilitation', authorize(...allRoles), ctrl.submitDayHabForm)
router.post('/prn-medication', authorize(...allRoles), ctrl.submitPrnForm)
router.post('/consent-medical', authorize(...allRoles), ctrl.submitConsentForm)

module.exports = router