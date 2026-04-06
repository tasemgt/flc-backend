const mongoose = require('mongoose')

const formOptions = {
  discriminatorKey: 'recordType',
  collection: 'consumerforms',
}

const ConsumerFormSchema = new mongoose.Schema(
  {
    formName: {
      type: String,
      required: [true, 'Form name is required'],
    },
    consumer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Consumer',
      required: [true, 'A consumer is required'],
    },
    lcNumber: {
      type: String,
      required: [true, 'LC Number is required'],
    },
    dateOfAppointment: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    signatoryName: {
      type: String,
      required: [true, 'Signatory name is required'],
    },
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agency',
      required: [true, 'Agency is required'],
    },
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Filing staff is required'],
    },
  },
  { ...formOptions, timestamps: true }
)

ConsumerFormSchema.pre(/^find/, function (next) {
  this.populate({ path: 'consumer', select: 'firstName lastName lcNumber' })
    .populate({ path: 'staff', select: 'firstName lastName role' })
  next()
})

module.exports = mongoose.model('ConsumerForm', ConsumerFormSchema)