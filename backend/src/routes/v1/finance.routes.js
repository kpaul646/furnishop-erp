const express = require('express');
const router = express.Router();
const financeController = require('../../controllers/finance.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { orgFilter } = require('../../middleware/org.middleware');

router.use(authenticate);
router.use(orgFilter);

router.get('/accounts', financeController.getAccounts);
router.post('/accounts', financeController.createAccount);
router.get('/journal-entries', financeController.getJournalEntries);
router.post('/journal-entries', financeController.createJournalEntry);
router.get('/assets', financeController.getAssets);
router.post('/assets', financeController.createAsset);
router.get('/budgets', financeController.getBudgets);
router.post('/budgets', financeController.createBudget);
router.get('/trial-balance', financeController.getTrialBalance);

module.exports = router;
