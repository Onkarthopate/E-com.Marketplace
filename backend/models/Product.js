const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please enter product title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please enter product description'],
    },
    category: {
      type: String,
      required: [true, 'Please enter product category'],
      trim: true,
    },
    subCategory: {
      type: String,
      required: [true, 'Please enter product subcategory'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Please enter brand'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Please enter price'],
    },
    discount: {
      type: Number,
      default: 0, // In percentage, e.g. 10 for 10%
    },
    images: [
      {
        type: String,
      },
    ],
    colors: [
      {
        type: String,
      },
    ],
    sizes: [
      {
        type: String,
      },
    ],
    stock: {
      type: Number,
      required: [true, 'Please enter stock quantity'],
      default: 0,
    },
    ratings: {
      type: Number,
      default: 0,
    },
    reviews: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        rating: {
          type: Number,
          required: true,
        },
        comment: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
