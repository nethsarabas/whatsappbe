const express = require('express');
const router = express.Router();
const businessController = require('../controllers/businessController');
const auth = require('../middleware/auth');

router.get('/', auth, businessController.getAllBusinesses);
router.post('/', auth, businessController.createBusiness);
router.put('/:id', auth, businessController.updateBusiness);
router.delete('/:id', auth, businessController.deleteBusiness);

module.exports = router;
