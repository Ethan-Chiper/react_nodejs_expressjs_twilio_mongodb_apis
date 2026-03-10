const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    code:        { type: String, trim: true, unique: true, sparse: true },
    description: { type: String, trim: true },
    price:       { type: Number, required: true, min: 0 },
    unit:        { type: String, default: 'pcs' },
    tax:         { type: Number, default: 0, min: 0 }, // default tax %
    category:    { type: String, trim: true },
    isActive:    { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
