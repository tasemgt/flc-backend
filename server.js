require('dotenv').config();
const cron = require('node-cron')
const connectDB = require('./src/config/db');
const app = require('./src/app');

// Handle uncaught synchronous exceptions — must be registered first
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION 💥 Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

connectDB();

const sendAppointmentReminders = require('./src/utils/appointmentReminder')

// Run daily at 8am
cron.schedule('0 8 * * *', async () => {
  console.log('Running appointment reminders...')
  await sendAppointmentReminders()
})

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION 💥 Shutting down...');
  console.error(err.name, err.message);
  server.close(() => process.exit(1));
});
