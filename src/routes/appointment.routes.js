const express = require('express')
const ctrl = require('../controllers/appointment.controller')
const { authenticate, authorize } = require('../middlewares/auth.middleware')

const router = express.Router()
const all = ['director', 'nurse', 'caregiver']

router.use(authenticate)

router.get('/', authorize(...all), ctrl.getAppointments)
router.post('/', authorize('director'), ctrl.createAppointment)
router.get('/:id', authorize(...all), ctrl.getAppointment)
router.patch('/:id', authorize('director'), ctrl.updateAppointment)
router.delete('/:id', authorize('director'), ctrl.deleteAppointment)
router.patch('/:id/treat', authorize('director', 'nurse', 'caregiver'), ctrl.treatAppointment)

module.exports = router