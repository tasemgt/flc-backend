const mongoose = require('mongoose')

const nursingTasksScreeningSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  programParticipant: { type: String, required: true },
  date: { type: Date, required: true },
  physicianDelegation: { type: String, enum: ['yes', 'no'], required: true },
  medicationRoutes: [{ route: String, checked: Boolean }],
  sections: [{ title: String, items: [{ question: String, answer: { type: String, enum: ['yes', 'no'] } }] }],
  selectedReview: { type: Number, default: 0 },
  programProviderSignature: { type: String, required: true },
  programProviderDate: { type: Date, required: true },
}, { timestamps: true })

module.exports = mongoose.model('NursingTasksScreening', nursingTasksScreeningSchema)