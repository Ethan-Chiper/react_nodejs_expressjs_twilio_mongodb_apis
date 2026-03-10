const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');

router.get('/',      protect, ctrl.getAllCustomers);
router.get('/:id',   protect, ctrl.getCustomerById);
router.post('/',     protect, ctrl.createCustomer);
router.put('/:id',   protect, ctrl.updateCustomer);
router.delete('/:id',protect, ctrl.deleteCustomer);

module.exports = router;
