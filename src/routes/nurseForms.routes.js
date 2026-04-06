const express = require('express')
const ctrl = require('../controllers/nurseForms.controller')
const { authenticate, authorize } = require('../middlewares/auth.middleware')

const router = express.Router()
const nurseRoles = ['director', 'nurse']

router.use(authenticate)

router.get('/meta', authorize('director', 'nurse', 'caregiver'), ctrl.getMeta)
router.get('/nursing-delivery', authorize(...nurseRoles), ctrl.getNursingDeliveries)
router.post('/nursing-delivery', authorize(...nurseRoles), ctrl.submitNursingDelivery)
router.get('/nursing-checklist', authorize(...nurseRoles), ctrl.getNursingChecklists)
router.post('/nursing-checklist', authorize('director'), ctrl.submitNursingChecklist)
router.get('/rn-delegation', authorize(...nurseRoles), ctrl.getRnDelegations)
router.post('/rn-delegation', authorize(...nurseRoles), ctrl.submitRnDelegation)
router.get('/tasks-screening', authorize(...nurseRoles), ctrl.getNursingTasksScreenings)
router.post('/tasks-screening', authorize(...nurseRoles), ctrl.submitNursingTasksScreening)
router.get('/exclusion-hhcc', authorize('director', 'nurse', 'caregiver'), ctrl.getExclusionHhcc)
router.post('/exclusion-hhcc', authorize('director', 'nurse', 'caregiver'), ctrl.submitExclusionHhcc)
router.get('/comprehensive-assessment', authorize(...nurseRoles), ctrl.getComprehensiveAssessments)
router.post('/comprehensive-assessment', authorize(...nurseRoles), ctrl.submitComprehensiveAssessment)
router.get('/:type/:id', authorize(...nurseRoles), ctrl.getNurseFormById)

module.exports = router