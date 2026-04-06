const mongoose = require('mongoose')

const noticeAdvisoryCommitteeSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  director: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  dateOfMeeting: { type: Date, required: true },
  timeOfMeeting: { type: String, required: true },
  venue: { type: String, required: true },
  copy: { type: String, default: '' },
}, { timestamps: true })

module.exports = mongoose.model('NoticeAdvisoryCommittee', noticeAdvisoryCommitteeSchema)