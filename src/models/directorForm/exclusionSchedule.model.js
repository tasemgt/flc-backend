const mongoose = require('mongoose')

const exclusionScheduleSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  director: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  year: { type: String, required: true },
  months: [{
    month: String,
    date: Date,
    signature: String,
    records: [{ sN: Number, empVendor: Boolean }],
  }],
}, { timestamps: true })

exclusionScheduleSchema.index({ agency: 1, year: 1 }, { unique: true })

module.exports = mongoose.model('ExclusionSchedule', exclusionScheduleSchema)