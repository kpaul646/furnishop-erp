const express = require('express');
const router = express.Router();
const locationController = require('../../controllers/location.controller');

router.get('/countries', locationController.getCountries);
router.get('/currencies', locationController.getCurrencies);
router.get('/tax-rates', locationController.getTaxRates);

module.exports = router;
