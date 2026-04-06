const mongoose = require('mongoose')
const ConsumerForm = require('./consumerForm.base.model')

const ConsentMedicalInfoFormSchema = new mongoose.Schema({
  dob: { type: Date, required: true },
  ssn: { type: String, required: true },
  authorizedParty: { type: String, required: true },
  purpose: { type: String, required: true },
  limited: { type: String, required: true },
})

module.exports = ConsumerForm.discriminator('ConsentMedicalInfoForm', ConsentMedicalInfoFormSchema)