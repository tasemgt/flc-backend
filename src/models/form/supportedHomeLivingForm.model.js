const mongoose = require('mongoose')
const ConsumerForm = require('./consumerForm.base.model')

const activitySchema = new mongoose.Schema({
  activityName: String,
  morningIn: String,
  morningOut: String,
  afternoonIn: String,
  afternoonOut: String,
  eveningIn: String,
  eveningOut: String,
}, { _id: false })

const SupportedHomeLivingFormSchema = new mongoose.Schema({
  placeOfService: { type: String, required: true },
  sections: [{
    sectionTitle: String,
    activities: [activitySchema],
  }],
  comment: {
    commentDate: { type: Date, default: Date.now },
    staffInitials: String,
    commentText: String,
  },
})

module.exports = ConsumerForm.discriminator('SupportedHomeLivingForm', SupportedHomeLivingFormSchema)