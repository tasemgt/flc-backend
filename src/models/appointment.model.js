const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    // FIX: Appointments are now properly linked to an agency, consumer and staff.
    // Previously these were completely missing, making appointments orphaned records.
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agency',
      required: [true, 'Agency is required'],
    },
    consumer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Consumer',
      required: [true, 'Consumer is required'],
    },
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Staff member is required'],
    },
    dateOfAppointment: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    time: {
      type: String,
      required: [true, 'Appointment time is required'],
    },
    reason: {
      type: String,
      required: [true, 'Appointment reason is required'],
    },
    notes: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'ongoing', 'completed', 'cancelled'],
      default: 'pending',
    },
    treatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    treatedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

appointmentSchema.pre(/^find/, function (next) {
  this.populate({ path: 'consumer', select: 'firstName lastName lcNumber phone' })
    .populate({ path: 'staff', select: 'firstName lastName role' })
    .populate({ path: 'agency', select: 'name' })
    .populate({ path: 'treatedBy', select: 'firstName lastName role' });
  next();
});

module.exports = mongoose.model('Appointment', appointmentSchema);
