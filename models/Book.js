const mongoose = require('mongoose');

// Schema for a single book in the store
const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true
    },
    genre: {
      type: String,
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative']
    },
    publishedDate: {
      type: Date
    },
    inStock: {
      type: Boolean,
      default: true
    }
  },
  {
    // adds createdAt and updatedAt automatically
    timestamps: true
  }
);

module.exports = mongoose.model('Book', bookSchema);
