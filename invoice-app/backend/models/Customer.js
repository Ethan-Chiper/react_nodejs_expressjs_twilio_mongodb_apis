const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name:    { type: String, required: true, trim: true },
    email:   { type: String, trim: true, lowercase: true },
    phone:   { type: String, trim: true },           // E.164 format e.g. +919876543210
    address: { type: String, trim: true },
    company: { type: String, trim: true },
    isActive:{ type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Customer', customerSchema);
