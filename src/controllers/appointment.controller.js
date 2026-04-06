const Appointment = require('../models/appointment.model')
const Consumer = require('../models/consumer.model')
const User = require('../models/user/user.model')
const AppError = require('../utils/appError')
const catchAsync = require('../utils/catchAsync')
const { sendEmail } = require('../utils/email')
const notify = require('../utils/notify')


exports.getAppointments = catchAsync(async (req, res) => {
  const filter = { agency: req.user.agency._id }
  if (req.query.status) filter.status = req.query.status
  if (req.query.consumer) filter.consumer = req.query.consumer
  if (req.query.staff) filter.staff = req.query.staff

  const page = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20)

  const [appointments, total] = await Promise.all([
    Appointment.find(filter).skip((page - 1) * limit).limit(limit).sort('-dateOfAppointment'),
    Appointment.countDocuments(filter),
  ])

  res.status(200).json({ status: 'success', total, results: appointments.length, page, data: appointments })
})

exports.getAppointment = catchAsync(async (req, res, next) => {
  const appt = await Appointment.findById(req.params.id)
  if (!appt) return next(new AppError('Appointment not found', 404))
  if (appt.agency._id.toString() !== req.user.agency._id.toString())
    return next(new AppError('Access denied', 403))
  res.status(200).json({ status: 'success', data: appt })
})

exports.createAppointment = catchAsync(async (req, res, next) => {
  const { consumerId, lcNumber, staffId, dateOfAppointment, time, reason, notes } = req.body

  let consumer
  if (consumerId) {
    consumer = await Consumer.findById(consumerId)
  } else if (lcNumber) {
    consumer = await Consumer.findOne({ lcNumber: lcNumber.trim() })
  }
  if (!consumer) return next(new AppError('Consumer not found', 404))
  if (consumer.agency._id.toString() !== req.user.agency._id.toString())
    return next(new AppError('Consumer does not belong to your agency', 403))

  const staff = await User.findById(staffId)
  if (!staff) return next(new AppError('Staff member not found', 404))

  const appt = await Appointment.create({
    agency: req.user.agency._id,
    consumer: consumer._id,
    staff: staffId,
    dateOfAppointment,
    time,
    reason,
    notes: notes || null,
  })

  await notify({
    recipient: staff._id,
    recipientEmail: staff.email,
    agency: req.user.agency._id,
    type: 'appointment_booked',
    title: 'New Appointment Assigned to You',
    message:
      `Hello ${staff.firstName},\n\n` +
      `You have been assigned a new appointment:\n\n` +
      `Consumer: ${consumer.firstName} ${consumer.lastName} (LC: ${consumer.lcNumber})\n` +
      `Date: ${new Date(dateOfAppointment).toLocaleDateString('en-US')}\n` +
      `Time: ${time}\n` +
      `Reason: ${reason}\n` +
      `${notes ? `Notes: ${notes}\n` : ''}` +
      `\nPlease log in to view details.\n\nFreeLotCare Team`,
    link: '/staff/appointments',
  })

  res.status(201).json({ status: 'success', data: appt })
})

exports.updateAppointment = catchAsync(async (req, res, next) => {
  const appt = await Appointment.findById(req.params.id)
  if (!appt) return next(new AppError('Appointment not found', 404))
  if (appt.agency._id.toString() !== req.user.agency._id.toString())
    return next(new AppError('Access denied', 403))

  const allowed = ['dateOfAppointment', 'time', 'reason', 'notes', 'status', 'staff']
  allowed.forEach((f) => { if (req.body[f] !== undefined) appt[f] = req.body[f] })
  await appt.save()

  const staffUser = await User.findById(appt.staff)
  if (staffUser) {
    await notify({
      recipient: staffUser._id,
      recipientEmail: staffUser.email,
      agency: appt.agency,
      type: 'appointment_updated',
      title: 'Appointment Updated',
      message:
        `Hello ${staffUser.firstName},\n\n` +
        `An appointment assigned to you has been updated.\n` +
        `Consumer: ${appt.consumer?.firstName || ''} ${appt.consumer?.lastName || ''}\n` +
        `New Date: ${new Date(appt.dateOfAppointment).toLocaleDateString('en-US')}\n` +
        `Time: ${appt.time}\n` +
        `Status: ${appt.status}\n\n` +
        `FreeLotCare Team`,
      link: '/staff/appointments',
    })
  }

  res.status(200).json({ status: 'success', data: appt })
})

exports.treatAppointment = catchAsync(async (req, res, next) => {
  const appt = await Appointment.findById(req.params.id)
  if (!appt) return next(new AppError('Appointment not found', 404))
  if (appt.agency._id.toString() !== req.user.agency._id.toString())
    return next(new AppError('Access denied', 403))
  if ((appt.staff._id.toString() !== req.user._id.toString()) && (req.user.role !== 'director'))
    return next(new AppError('You can only treat appointments assigned to you', 403))
  if (appt.status === 'completed')
    return next(new AppError('Appointment already marked as treated', 400))

  appt.status = 'completed'
  appt.treatedBy = req.user._id
  appt.treatedAt = new Date()
  await appt.save()

  res.status(200).json({ status: 'success', data: appt })
})

exports.deleteAppointment = catchAsync(async (req, res, next) => {
  const appt = await Appointment.findById(req.params.id)
  if (!appt) return next(new AppError('Appointment not found', 404))
  if (appt.agency._id.toString() !== req.user.agency._id.toString())
    return next(new AppError('Access denied', 403))
  await appt.deleteOne()
  res.status(204).json({ status: 'success', data: null })
})