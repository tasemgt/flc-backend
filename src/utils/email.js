const nodemailer = require('nodemailer');
const sgMail = require('@sendgrid/mail');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

/**
 * @param {Object} options
 * @param {string} options.email     - Recipient email address
 * @param {string} options.subject   - Email subject
 * @param {string} options.message   - Plain text body
 * @param {string} [options.html]    - Optional HTML body (falls back to message)
 */
const sendEmailDev = async (options) => {
  const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `FreeLotCare <${process.env.GMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || options.message.replace(/\n/g, '<br>'),
  });
};

const sendEmailProd = async (options) => {
  const msg = {
    from: `FreeLotCare <${process.env.FROM_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || options.message.replace(/\n/g, '<br>'),
  };

  try {
    await sgMail.send(msg);
    console.log(`✅ Email sent to ${options.email}`);
  } catch (error) {
    console.error('❌ SendGrid error:', error.response?.body || error.message);
    throw error;
  }
};

const sendEmail =
  process.env.NODE_ENV === 'production' ? sendEmailProd : sendEmailDev;

module.exports = sendEmail;
