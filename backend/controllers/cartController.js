const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Get logged in user's cart
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user._id }).populate({
      path: 'items.productId',
      select: 'title price discount images stock brand category subCategory',
    });

    if (!cart) {
      // Create empty cart if doesn't exist
      cart = await Cart.create({ userId: req.user._id, items: [] });
    }

    res.status(200).json({ success: true, cart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add/Update item in cart
// @route   POST /api/cart
// @access  Private
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity, color, size } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ success: false, message: `Only ${product.stock} items left in stock` });
    }

    let cart = await Cart.findOne({ userId: req.user._id });

    if (!cart) {
      cart = await Cart.create({ userId: req.user._id, items: [] });
    }

    // Check if product is already in cart with same color and size
    const itemIndex = cart.items.findIndex(
      (item) =>
        item.productId.toString() === productId &&
        item.color === color &&
        item.size === size
    );

    if (itemIndex > -1) {
      // Product exists, update quantity
      cart.items[itemIndex].quantity = quantity;
    } else {
      // Product does not exist, push new item
      cart.items.push({ productId, quantity, color, size });
    }

    await cart.save();

    // Populate and return updated cart
    const updatedCart = await Cart.findOne({ userId: req.user._id }).populate({
      path: 'items.productId',
      select: 'title price discount images stock brand category subCategory',
    });

    res.status(200).json({ success: true, message: 'Cart updated successfully', cart: updatedCart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const { color, size } = req.query; // Remove specific color/size item if requested, else match by ID

    let cart = await Cart.findOne({ userId: req.user._id });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.items = cart.items.filter((item) => {
      const matchProduct = item.productId.toString() === productId;
      if (matchProduct) {
        if (color && size) {
          return !(item.color === color && item.size === size);
        }
        return false; // Remove all instances of this product ID
      }
      return true;
    });

    await cart.save();

    const updatedCart = await Cart.findOne({ userId: req.user._id }).populate({
      path: 'items.productId',
      select: 'title price discount images stock brand category subCategory',
    });

    res.status(200).json({ success: true, message: 'Item removed from cart', cart: updatedCart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
