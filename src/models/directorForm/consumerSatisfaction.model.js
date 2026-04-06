const mongoose = require('mongoose')

const consumerSatisfactionSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  director: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  consumer: { type: mongoose.Schema.Types.ObjectId, ref: 'Consumer', required: true },
  lcNumber: { type: String, required: true },
  personInterviewed: { type: String, required: true },
  quarterlyPeriod: { type: String, required: true },
  dateOfInterview: { type: Date, required: true },
  sections: [{ item: String, response: String, comment: String }],
  clientSignature: { type: String, required: true },
  clientSignatureDate: { type: Date, required: true },
  programManagerSignature: { type: String, required: true },
  programManagerSignatureDate: { type: Date, required: true },
}, { timestamps: true })

consumerSatisfactionSchema.pre(/^find/, function (next) {
  this.populate({ path: 'consumer', select: 'firstName lastName lcNumber' })
    .populate({ path: 'director', select: 'firstName lastName' })
  next()
})

module.exports = mongoose.model('ConsumerSatisfaction', consumerSatisfactionSchema)