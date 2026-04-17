const express = require('express');
const agencyController = require('../controllers/agency.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { multerImage } = require('../utils/fileUpload');

const router = express.Router();

// Public
router.post('/apply', agencyController.applyAgency);

// Public — for employment application form dropdown
router.get('/public/approved', agencyController.getApprovedAgencies)

// Protected
router.use(authenticate);

router.get('/my-logo-url', authorize('director', 'nurse', 'caregiver'), agencyController.getMyLogoUrl);
router.get('/', authorize('admin'), agencyController.getAllAgencies);
router.get('/:id', authorize('admin', 'director'), agencyController.getAgency);
router.patch('/:id/approve', authorize('admin'), agencyController.approveAgency);
router.patch('/:id/settings', authorize('director'), multerImage('logo'), agencyController.updateAgencySettings);
router.patch('/:id', authorize('admin'), agencyController.updateAgency);
router.delete('/:id', authorize('admin'), agencyController.deleteAgency);

module.exports = router;
