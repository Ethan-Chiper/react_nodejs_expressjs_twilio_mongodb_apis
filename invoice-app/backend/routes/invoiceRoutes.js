const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/invoiceController');
const { protect } = require('../middleware/authMiddleware');

router.get('/stats',       protect, ctrl.getStats);
router.get('/',            protect, ctrl.getAllInvoices);
router.get('/:id',         protect, ctrl.getInvoiceById);
router.post('/',           protect, ctrl.createInvoice);
router.put('/:id',         protect, ctrl.updateInvoice);
router.delete('/:id',      protect, ctrl.deleteInvoice);
router.post('/:id/resend', protect, ctrl.resendNotification);

module.exports = router;
