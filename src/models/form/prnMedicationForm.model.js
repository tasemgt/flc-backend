const mongoose = require('mongoose')
const ConsumerForm = require('./consumerForm.base.model')

const PrnMedicationFormSchema = new mongoose.Schema({
  dob: { type: Date, required: true },
  allergies: { type: String, required: true },
  physicianName: { type: String, required: true },
  additionalPrnMeds: { type: String, default: '' },
})

module.exports = ConsumerForm.discriminator('PrnMedicationForm', PrnMedicationFormSchema)