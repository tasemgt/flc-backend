const mongoose = require('mongoose')

const debarVendorSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  director: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  year: { type: String, required: true },
  quarters: [{
    quarter: String,
    date: Date,
    signature: String,
  }],
}, { timestamps: true })

debarVendorSchema.index({ agency: 1, year: 1 }, { unique: true })

module.exports = mongoose.model('DebarVendor', debarVendorSchema)