const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  removeFromCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.use(protect); // protect all cart endpoints

router.route('/')
  .get(getCart)
  .post(addToCart);

router.route('/:productId').delete(removeFromCart);

module.exports = router;
