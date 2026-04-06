const express = require('express')
const consumerController = require('../controllers/consumer.controller')
const { authenticate, authorize } = require('../middlewares/auth.middleware')
const { multerPdf } = require('../utils/fileUpload')

const router = express.Router()

const consumerDocs = [
  { name: 'directedPlan', maxCount: 1 },
  { name: 'ipc', maxCount: 1 },
  { name: 'transferPaper', maxCount: 1 },
  { name: 'icap', maxCount: 1 },
  { name: 'idrc', maxCount: 1 },
  { name: 'consumerRights', maxCount: 1 },
]

router.use(authenticate)

// Signed URL for document viewing (director + staff)
router.get('/signed-url', authorize('director', 'nurse', 'caregiver'), consumerController.getDocumentUrl)

// Consumer CRUD — director creates, all roles can read
router.get('/', authorize('director', 'nurse', 'caregiver'), consumerController.getConsumers)
router.post('/', authorize('director'), multerPdf(consumerDocs), consumerController.createConsumer)
router.get('/:id', authorize('director', 'nurse', 'caregiver'), consumerController.getConsumer)
router.patch('/:id', authorize('director', 'nurse', 'caregiver'), multerPdf(consumerDocs), consumerController.updateConsumer)
router.delete('/:id', authorize('director'), consumerController.deleteConsumer)

module.exports = router