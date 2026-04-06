const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agency',
      default: null,
    },
    type: {
      type: String,
      enum: [
        'agency_approved',
        'employment_approved',
        'employment_submitted',
        'appointment_booked',
        'appointment_updated',
        'form_submitted',
        'password_changed',
        'general',
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    read: {
      type: Boolean,
      default: false,
    },
    link: {
      type: String,
      default: null, // Frontend route to navigate to on click
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast unread-count queries per user
notificationSchema.index({ recipient: 1, read: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
