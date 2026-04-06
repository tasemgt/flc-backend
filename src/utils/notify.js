const Notification = require('../models/notification.model')
const sendEmail = require('./email')

/**
 * Create a DB notification and optionally send an email.
 * Non-blocking — never throws, logs errors only.
 */
const notify = async ({ recipient, recipientEmail, agency, type, title, message, link }) => {
  try {
    await Notification.create({ recipient, agency, type, title, message, link })
  } catch (err) {
    console.error('Notification DB error:', err.message)
  }
  if (recipientEmail) {
    try {
      await sendEmail({ email: recipientEmail, subject: title, message })
    } catch (err) {
      console.error('Notification email error:', err.message)
    }
  }
}

module.exports = notify