const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const agencySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Agency name is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Agency location is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Agency description is required'],
    },
    logo: {
      type: String,
      default: null,
    },
    approved: {
      type: Boolean,
      default: false,
    },
    agencyId: { type: Number },
    // Applicant details captured at registration time
    // (Before a Director user record is created)
    applicant: {
      title: String,
      firstName: String,
      lastName: String,
      email: String,
      phone: String,
      ssn: String,
      bio: String,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// agencySchema.plugin(AutoIncrement, { inc_field: 'agencyId' });

agencySchema.pre('save', async function (next) {
  if (!this.isNew) return next()
  const lastAgency = await mongoose.model('Agency').findOne({}, { agencyId: 1 }).sort({ agencyId: -1 })
  this.agencyId = lastAgency ? lastAgency.agencyId + 1 : 1000
  next()
})

module.exports = mongoose.model('Agency', agencySchema);
