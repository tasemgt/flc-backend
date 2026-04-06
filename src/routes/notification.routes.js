const express = require('express')
const ctrl = require('../controllers/notification.controller')
const { authenticate } = require('../middlewares/auth.middleware')

const router = express.Router()
router.use(authenticate)

router.get('/', ctrl.getMyNotifications)
router.get('/unread-count', ctrl.getUnreadCount)
router.patch('/mark-all-read', ctrl.markAllRead)
router.patch('/:id/read', ctrl.markRead)
router.delete('/:id', ctrl.deleteNotification)

module.exports = router