const express = require('express');
const router = express.Router();

// Static category data matching Stitch design
const categories = [
  {
    name: 'Electronics',
    subCategories: ['Laptops', 'Desktops', 'Tablets', 'Accessories']
  },
  {
    name: 'Fashion',
    subCategories: ['Men\'s Wear', 'Women\'s Wear', 'Footwear', 'Watches']
  },
  {
    name: 'Home & Garden',
    subCategories: ['Furniture', 'Decor', 'Kitchenware', 'Gardening']
  },
  {
    name: 'Groceries',
    subCategories: ['Fresh Produce', 'Beverages', 'Snacks', 'Packaged Foods']
  },
  {
    name: 'Sports',
    subCategories: ['Fitness Gear', 'Sports Wear', 'Footballs & Bats', 'Outdoor Camping']
  }
];

// @desc    Get all categories and subcategories
// @route   GET /api/categories
// @access  Public
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    categories
  });
});

module.exports = router;
