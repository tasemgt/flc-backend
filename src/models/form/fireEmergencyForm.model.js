const mongoose = require('mongoose')
const ConsumerForm = require('./consumerForm.base.model')

const FireEmergencyFormSchema = new mongoose.Schema({
  drillOfficial: { type: String, required: true },
  personsEvacuated: { type: String, required: true },
  fireLocation: { type: String, required: true },
  address: { type: String, required: true },
  residentialType: { type: String, required: true },
  beginTime: { type: String, required: true },
  endTime: { type: String, required: true },
  followUpAction: { type: String, default: '' },
})

module.exports = ConsumerForm.discriminator('FireEmergencyForm', FireEmergencyFormSchema)