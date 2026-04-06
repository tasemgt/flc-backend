const mongoose = require('mongoose')
const ConsumerForm = require('./consumerForm.base.model')

const PoisonAssessmentFormSchema = new mongoose.Schema({
  address: { type: String, required: true },
  // Array of { question, answer: 'yes'|'no' }
  responses: [
    {
      question: String,
      answer: { type: String, enum: ['yes', 'no'], default: 'yes' },
    },
  ],
})

module.exports = ConsumerForm.discriminator('PoisonAssessmentForm', PoisonAssessmentFormSchema)