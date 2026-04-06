const mongoose = require('mongoose');

const documentField = {
  filename: { type: String, default: null },
  expiry: { type: String, default: null },
};

const consumerSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    lcNumber: {
      type: String,
      required: [true, 'Local Case Number is required'],
      unique: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
    },
    dob: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
    },
    behaviorPlan: {
      type: String,
      required: [true, 'Behavior plan selection is required'],
      enum: ['yes', 'no'],
    },
    consumerServices: [
      {
        service: String,
        checked: Boolean,
      },
    ],
    // Document records — each stores the S3 key and expiry date
    directedPlan: documentField,
    ipc: documentField,
    transferPaper: documentField,
    icap: documentField,
    idrc: documentField,
    consumerRights: documentField,
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agency',
      required: [true, 'An agency is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    
    // Audit trail
    lastUpdatedBy: {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      name: String,
      role: String,
      at: { type: Date },
    },
    deactivatedBy: {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      name: String,
      role: String,
      at: { type: Date },
      reason: String,
    },
    updateHistory: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        name: String,
        role: String,
        at: { type: Date, default: Date.now },
        changes: [String],
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

consumerSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

consumerSchema.pre(/^find/, function (next) {
  this.populate({ path: 'agency', select: 'name' });
  next();
});

module.exports = mongoose.model('Consumer', consumerSchema);
