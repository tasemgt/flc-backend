const mongoose = require('mongoose');
const User = require('./user.model');

const staffSchema = new mongoose.Schema({
  address: { type: String, trim: true },
  ssn: { type: String, trim: true },
  agency: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agency',
    required: [true, 'An agency is required for staff'],
  },
  employment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmploymentForm',
    required: [true, 'An approved employment application is required'],
  },
});

staffSchema.pre(/^find/, function (next) {
  this.populate({ path: 'agency', select: 'name location logo' });
  next();
});

module.exports = User.discriminator('Staff', staffSchema);
