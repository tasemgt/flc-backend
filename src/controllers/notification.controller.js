const Notification = require('../models/notification.model')
const catchAsync = require('../utils/catchAsync')

exports.getMyNotifications = catchAsync(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort('-createdAt').limit(50)
  res.status(200).json({ status: 'success', data: notifications })
})

exports.getUnreadCount = catchAsync(async (req, res) => {
  const count = await Notification.countDocuments({ recipient: req.user._id, read: false })
  res.status(200).json({ status: 'success', count })
})

exports.markRead = catchAsync(async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { read: true }
  )
  res.status(200).json({ status: 'success' })
})

exports.markAllRead = catchAsync(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, read: false }, { read: true })
  res.status(200).json({ status: 'success' })
})

exports.deleteNotification = catchAsync(async (req, res) => {
  await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user._id })
  res.status(204).json({ status: 'success' })
})