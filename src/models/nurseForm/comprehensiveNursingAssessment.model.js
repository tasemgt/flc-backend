const mongoose = require('mongoose')

const comprehensiveNursingAssessmentSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  individualName: { type: String, required: true },
  dob: { type: Date, required: true },
  assessmentDate: { type: Date, required: true },
  // Health care team
  healthCareTeam: [{ practitioner: String, name: String, lastSeen: String, comment: String }],
  supports: [{ role: String, name: String, phone: String }],
  healthHistory: [{ category: String, diagnosis: String }],
  currentMedications: [{ medication: String, dose: String, freq: String, route: String, purpose: String, sideEffects: String }],
  // System checks — each item has a label and selected options
  systemChecks: [{ system: String, item: String, selected: Boolean }],
  // Signatures
  rnSignature: { type: String },
  individualSignature: { type: String },
  signatureDate: { type: Date },
}, { timestamps: true })

module.exports = mongoose.model('ComprehensiveNursingAssessment', comprehensiveNursingAssessmentSchema)