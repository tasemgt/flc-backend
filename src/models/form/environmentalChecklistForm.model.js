const mongoose = require('mongoose')
const ConsumerForm = require('./consumerForm.base.model')

const EnvironmentalChecklistSchema = new mongoose.Schema({
  inspectorName: { type: String, required: true },
  siteInspected: { type: String, required: true },
  titleOfInspection: { type: String, required: true },
  // Array of { sectionTitle, question, answer: 'yes'|'no' }
  checklist: [
    {
      sectionTitle: String,
      question: String,
      answer: { type: String, enum: ['yes', 'no'], default: 'yes' },
    },
  ],
})

module.exports = ConsumerForm.discriminator('EnvironmentalChecklistForm', EnvironmentalChecklistSchema)