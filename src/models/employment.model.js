const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const employmentSchema = new mongoose.Schema(
  {
    applicationId: Number, // Auto-incremented application ID
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agency',
      required: [true, 'Agency is required'],
    },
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
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
    },
    // NOTE: SSN stored here for employment record purposes.
    // For a production healthcare system you should encrypt this field
    // at the application level (e.g. with mongoose-field-encryption + AES-256).
    ssn: {
      type: String,
      required: [true, 'Social Security Number is required'],
    },
    highSchool: {
      type: String,
      required: [true, 'High school is required'],
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
    },
    references: [
      {
        name: { type: String, required: [true, 'Reference name is required'] },
        email: { type: String, required: [true, 'Reference email is required'] },
      },
    ],
    // Document uploads (S3 keys)
    idCard: {
      file: String,
      expiry: String,
    },
    ssCard: String,
    highSchoolCert: String,
    autoInsurance: String,
    approved: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

employmentSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

employmentSchema.pre(/^find/, function (next) {
  this.populate({ path: 'agency', select: 'name location' });
  next();
});

// employmentSchema.plugin(AutoIncrement, { inc_field: 'applicationId' });

employmentSchema.pre('save', async function (next) {
  if (!this.isNew) return next()
  const last = await mongoose.model('EmploymentForm').findOne({}, { applicationId: 1 }).sort({ applicationId: -1 })
  this.applicationId = last ? last.applicationId + 1 : 2000
  next()
});

module.exports = mongoose.model('EmploymentForm', employmentSchema);
