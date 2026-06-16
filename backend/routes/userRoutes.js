const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateUserProfile,
  updateAddresses,
  getWishlist,
  toggleWishlistItem,
  getAllUsers,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/profile')
  .get(getUserProfile)
  .put(updateUserProfile);

router.put('/address', updateAddresses);
router.route('/wishlist')
  .get(getWishlist)
  .post(toggleWishlistItem);

router.get('/admin', authorize('admin'), getAllUsers);

module.exports = router;
