const express = require('express');
const router = express.Router();
const trainingController = require('../controllers/trainingController');
const auth = require('../middleware/auth');

router.get('/:business_id', auth, trainingController.getTrainingDataByBusiness);
router.post('/', auth, trainingController.createTrainingData);
router.put('/:id', auth, trainingController.updateTrainingData);
router.delete('/:id', auth, trainingController.deleteTrainingData);

module.exports = router;
