const express = require('express');
const employmentController = require('../controllers/employment.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { multerMixed } = require('../utils/fileUpload');

const router = express.Router();

// File fields for employment application
const employmentDocs = [
  { name: 'idCard', maxCount: 1 },
  { name: 'ssCard', maxCount: 1 },
  { name: 'highSchoolCert', maxCount: 1 },
  { name: 'autoInsurance', maxCount: 1 },
];

// Public: submit application
router.post('/apply', multerMixed(employmentDocs), employmentController.applyEmployment);

// Protected
router.use(authenticate);

router.get('/signed-url', authorize('admin', 'director'), employmentController.getDocumentUrl);

router.get('/', authorize('admin', 'director'), employmentController.getEmployments);
router.get('/:id', authorize('admin', 'director'), employmentController.getEmployment);
router.patch('/:id/approve', authorize('admin', 'director'), employmentController.approveEmployment);
router.delete('/:id', authorize('admin', 'director'), employmentController.deleteEmployment);

module.exports = router;
