const mongoose = require('mongoose')

const dentalSummarySheetSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  director: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  componentCode: { type: String, required: true },
  contractNumber: { type: String, required: true },
  contactPerson: { type: String, required: true },
  areaCode: { type: String, required: true },
  telephoneNumber: { type: String, required: true },
  serviceMonth: { type: String, required: true },
  serviceYear: { type: String, required: true },
  sections: [{ name: String, clientCareId: String, serviceDate: Date, serviceCode: String, dollarsSpent: String, requisitionFee: String }],
  signature: { type: String, required: true },
  date: { type: Date, required: true },
}, { timestamps: true })

module.exports = mongoose.model('DentalSummarySheet', dentalSummarySheetSchema)