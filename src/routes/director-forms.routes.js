const express = require('express');
const { authenticate } = require('../middlewares/auth.middleware');
const router = express.Router();
router.use(authenticate);
// Phase 4+ — director-forms routes
router.get('/', (req, res) => res.status(200).json({ status: 'success', message: 'director-forms — coming in next phase' }));
module.exports = router;
