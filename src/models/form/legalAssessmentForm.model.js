const mongoose = require('mongoose')
const ConsumerForm = require('./consumerForm.base.model')

const LegalAssessmentFormSchema = new mongoose.Schema({
  dob: { type: Date, required: true },
  evaluator: { type: String, required: true },
  minorOrAdult: { type: String, enum: ['Minor', 'Adult'], required: true },
  currentStatus: {
    type: String,
    enum: ['Minor', 'Minor in conservatorship', 'Adult with a guardian', 'Adult without a guardian'],
    required: true,
  },
  recommendation: {
    type: String,
    enum: ['Guardian not indicated', 'Guardian indicated', 'Guardianship not applicable'],
    required: true,
  },
  guardianshipType: {
    type: String,
    enum: ['Person', 'Estate', 'Not Applicable', 'Person and Estate'],
    required: true,
  },
  // Array of { question, subQuestion, answer: 'yes'|'no' }
  responses: [
    {
      question: String,
      subQuestion: String,
      answer: { type: String, enum: ['yes', 'no'], default: 'yes' },
    },
  ],
  actionToBeTaken: { type: String, default: '' },
})

module.exports = ConsumerForm.discriminator('LegalAssessmentForm', LegalAssessmentFormSchema)