const express = require('express');
const router = express.Router();
const {
  createRazorpayOrder,
  verifyPayment,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.use(protect); // protect all payment endpoints

router.post('/order', createRazorpayOrder);
router.post('/verify', verifyPayment);

module.exports = router;
