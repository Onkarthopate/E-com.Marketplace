const User = require('../models/User');

// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update current user profile details
// @route   PUT /api/users/profile
// @access  Private
exports.updateUserProfile = async (req, res) => {
  try {
    const { name, mobile, dob, gender } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: true, message: 'User not found' });
    }

    if (name) user.name = name;
    if (mobile) user.mobile = mobile;
    if (dob) user.dob = dob;
    if (gender) user.gender = gender;

    await user.save();
    
    // return user details without password
    const updatedUser = await User.findById(user._id).select('-password');

    res.status(200).json({ success: true, message: 'Profile updated successfully', user: updatedUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add/Update user address
// @route   PUT /api/users/address
// @access  Private
exports.updateAddresses = async (req, res) => {
  try {
    const { addresses } = req.body; // Array of address objects

    if (!addresses || !Array.isArray(addresses)) {
      return res.status(400).json({ success: false, message: 'Please provide address list' });
    }

    const user = await User.findById(req.user._id);
    user.addresses = addresses;
    await user.save();

    res.status(200).json({ success: true, message: 'Addresses updated successfully', addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user wishlist
// @route   GET /api/users/wishlist
// @access  Private
exports.getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      select: 'title price discount images brand category subCategory stock',
    });
    res.status(200).json({ success: true, wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle wishlist item
// @route   POST /api/users/wishlist
// @access  Private
exports.toggleWishlistItem = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required' });
    }

    const user = await User.findById(req.user._id);

    const isFav = user.wishlist.includes(productId);

    if (isFav) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
      await user.save();
      return res.status(200).json({ success: true, message: 'Product removed from wishlist', wishlist: user.wishlist });
    } else {
      user.wishlist.push(productId);
      await user.save();
      return res.status(200).json({ success: true, message: 'Product added to wishlist', wishlist: user.wishlist });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users list (Admin only)
// @route   GET /api/users/admin
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort('-createdAt');
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
