const mongoose = require('mongoose')

const criticalIncidentSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  director: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  year: { type: String, required: true },
  months: [{
    month: String,
    dateOfCompletion: Date,
    date: Date,
    signature: String,
  }],
}, { timestamps: true })

criticalIncidentSchema.index({ agency: 1, year: 1 }, { unique: true })

module.exports = mongoose.model('CriticalIncident', criticalIncidentSchema)