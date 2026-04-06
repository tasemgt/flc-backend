const mongoose = require('mongoose')

const exclusionHhccSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  individualName: { type: String, required: true },
  hhccProviderName: { type: String, required: true },
  nurseSignature: { type: String, required: true },
  date: { type: Date, required: true },
}, { timestamps: true })

exclusionHhccSchema.pre(/^find/, function (next) {
  this.populate({ path: 'staff', select: 'firstName lastName role' })
  next()
})

module.exports = mongoose.model('ExclusionHhcc', exclusionHhccSchema)