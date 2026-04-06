const mongoose = require('mongoose')

const nursingServiceChecklistSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  descriptions: [{
    title: String,
    items: [{ title: String, checked: Boolean, kids: [{ title: String, checked: Boolean }] }]
  }],
}, { timestamps: true })

module.exports = mongoose.model('NursingServiceChecklist', nursingServiceChecklistSchema)