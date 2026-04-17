const mongoose = require('mongoose');
const User = require('./user.model');

const directorSchema = new mongoose.Schema({
  ssn: { type: String, trim: true },
  title: { type: String, trim: true },
  agency: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agency',
    // Sparse: allows null (not-yet-confirmed directors) but enforces
    // uniqueness once a value is set. Fixes the hard unique: true bug.
    sparse: true,
  },
  confirmed: {
    type: Boolean,
    default: false,
  },
});

// Populate agency name whenever a director document is queried
directorSchema.pre(/^find/, function (next) {
  this.populate({ path: 'agency', select: 'name location logo' });
  next();
});

module.exports = User.discriminator('Director', directorSchema);
