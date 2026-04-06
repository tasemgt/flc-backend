const mongoose = require('mongoose')
const ConsumerForm = require('./consumerForm.base.model')

const responseOptions = ['Physical assistance', 'Verbal prompting', 'Independently']

const FireEvacFormSchema = new mongoose.Schema({
  address: { type: String, required: true },
  residentialType: { type: String, required: true },
  strengths: { type: String, default: '' },
  needs: { type: String, default: '' },
  recommendations: { type: String, default: '' },
  responses: [
    {
      question: String,
      answer: { type: String, enum: responseOptions },
    },
  ],
})

module.exports = ConsumerForm.discriminator('FireEvacForm', FireEvacFormSchema)