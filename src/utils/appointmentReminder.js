const Appointment = require('../models/appointment.model')
const notify = require('./notify')

const sendAppointmentReminders = async () => {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const start = new Date(tomorrow.setHours(0, 0, 0, 0))
  const end = new Date(tomorrow.setHours(23, 59, 59, 999))

  const appointments = await Appointment.find({
    dateOfAppointment: { $gte: start, $lte: end },
    status: { $in: ['pending', 'ongoing'] },
  }).populate('staff consumer')

  for (const appt of appointments) {
    if (!appt.staff?.email) continue
    await notify({
      recipient: appt.staff._id,
      recipientEmail: appt.staff.email,
      agency: appt.agency,
      type: 'appointment_booked',
      title: 'Appointment Reminder — Tomorrow',
      message:
        `Hello ${appt.staff.firstName},\n\n` +
        `Reminder: You have an appointment tomorrow.\n\n` +
        `Consumer: ${appt.consumer?.firstName} ${appt.consumer?.lastName}\n` +
        `Date: ${new Date(appt.dateOfAppointment).toLocaleDateString('en-US')}\n` +
        `Time: ${appt.time}\n` +
        `Reason: ${appt.reason}\n\n` +
        `FreeLotCare Team`,
      link: '/staff/appointments',
    })
  }

  console.log(`Reminders sent for ${appointments.length} appointments`)
}

module.exports = sendAppointmentReminders