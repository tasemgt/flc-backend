const express = require('express');
const { authenticate } = require('../middlewares/auth.middleware');

const CONSUMER_SERVICES = [
  'Residential Support Services (RSS)',
  'Supervised Living (SL)',
  'Host Home Companion',
  'Supported Home Living (CFC)',
  'Respite',
  'Nursing Services',
  'Behavior Support',
  'Physical Therapy',
  'Occupational Therapy',
  'Dietary Services',
  'Speech Therapy',
  'Adaptive Aids',
  'Minor Home Modifications',
  'Dental Services',
  'Supported Employment',
  'Cognitive Rehabilitation Therapy',
  'Individual Skills and Socialization Services',
  'Employment Assistance',
  'Audiology',
  'Transportation for CFC/SHL',
]

const router = express.Router();
router.use(authenticate);

router.get('/consumer-services', authenticate, (req, res) => {
  res.status(200).json({ status: 'success', data: CONSUMER_SERVICES })
})

router.get('/residential-types', (req, res) => {
  const types = ['Own Home','Family Home','Group Home','Assisted Living','Other'];
  res.status(200).json({ status: 'success', data: types });
});

router.get('/countries', (req, res) => {
  const countries = ['United States','Canada','United Kingdom','Nigeria','Ghana','Other'];
  res.status(200).json({ status: 'success', data: countries });
});

module.exports = router;
