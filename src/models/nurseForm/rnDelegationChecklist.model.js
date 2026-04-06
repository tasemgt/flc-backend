const mongoose = require('mongoose')

const rnDelegationChecklistSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  providerName: { type: String, required: true },
  reviewerIndividual: { type: String, required: true },
  contractComponentCode: { type: String, required: true },
  date: { type: Date, required: true },
  sections: [{
    title: String,
    items: [{ item: String, response: { type: String, enum: ['yes', 'no', 'n/a'] }, issues: String }]
  }],
}, { timestamps: true })

module.exports = mongoose.model('RnDelegationChecklist', rnDelegationChecklistSchema)