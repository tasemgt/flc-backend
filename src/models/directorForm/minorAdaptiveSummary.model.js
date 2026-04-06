const mongoose = require('mongoose')

const minorAdaptiveSummarySchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  director: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  componentCode: { type: String, required: true },
  contractNumber: { type: String, required: true },
  contactPerson: { type: String, required: true },
  areaCode: { type: String, required: true },
  telephoneNumber: { type: String, required: true },
  serviceMonth: { type: String, required: true },
  serviceYear: { type: String, required: true },
  sections: [{
    name: String, clientCareId: String, serviceDate: Date,
    minorModification: { serviceCode: String, dollarsSpent: Number, requisitionFee: Number },
    adaptiveAids: { serviceCode: String, dollarsSpent: Number, requisitionFee: Number },
  }],
  signature: { type: String, required: true },
  date: { type: Date, required: true },
}, { timestamps: true })

module.exports = mongoose.model('MinorAdaptiveSummary', minorAdaptiveSummarySchema)