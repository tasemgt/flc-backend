const mongoose = require('mongoose')

const nursingServiceDeliverySchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  individualName: { type: String, required: true },
  location: { type: String, required: true },
  lcNumber: { type: String, required: true },
  serviceDate: { type: Date, required: true },
  beginTime: { type: String, required: true },
  endTime: { type: String, required: true },
  unitsOfService: { type: String, required: true },
  nurseName: { type: String, required: true },
  nurseSignature: { type: String, required: true },
  title: { type: String, required: true },
  staffID: { type: String, required: true },
  descriptions: [{ item: String, checked: Boolean }],
  nursingComponent: [{ item: String, checked: Boolean }],
}, { timestamps: true })

nursingServiceDeliverySchema.pre(/^find/, function (next) {
  this.populate({ path: 'staff', select: 'firstName lastName role' })
  next()
})

module.exports = mongoose.model('NursingServiceDelivery', nursingServiceDeliverySchema)