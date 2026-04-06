const mongoose = require('mongoose')
const ConsumerForm = require('./consumerForm.base.model')

const DentalFormSchema = new mongoose.Schema({
  examinerName: { type: String, required: true },
  diagnosis: { type: String, default: '' },
  prescription: { type: String, default: '' },
})

module.exports = ConsumerForm.discriminator('DentalForm', DentalFormSchema)