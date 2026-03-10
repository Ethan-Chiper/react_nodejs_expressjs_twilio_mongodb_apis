const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

// ─── Line-Item Sub-Schema ─────────────────────────────────────────────────────
const lineItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productName: { type: String, required: true },
    productCode: { type: String },
    quantity:    { type: Number, required: true, min: 1 },
    unitPrice:   { type: Number, required: true, min: 0 },
    discount:    { type: Number, default: 0, min: 0, max: 100 }, // percentage
    tax:         { type: Number, default: 0, min: 0 },           // percentage
    lineTotal:   { type: Number },   // computed before save
  },
  { _id: false }
);

// ─── Invoice Schema ───────────────────────────────────────────────────────────
const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      unique: true,
      default: () => `INV-${Date.now()}-${uuidv4().slice(0, 6).toUpperCase()}`,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    // Snapshot of customer data at invoice time
    customerSnapshot: {
      name:  { type: String, required: true },
      email: { type: String },
      phone: { type: String },
    },
    items:      { type: [lineItemSchema], required: true, validate: v => v.length > 0 },
    subTotal:   { type: Number },
    totalDiscount: { type: Number, default: 0 },
    totalTax:   { type: Number, default: 0 },
    grandTotal:  { type: Number },
    status: {
      type: String,
      enum: ['Draft', 'Pending', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    dueDate:    { type: Date },
    notes:      { type: String, trim: true },
    notificationSent: { type: Boolean, default: false },
    notificationMethod: {
      type: String,
      enum: ['sms', 'whatsapp', 'both', 'none'],
      default: 'none',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// ─── Pre-save: compute totals ─────────────────────────────────────────────────
invoiceSchema.pre('save', function (next) {
  let subTotal = 0;
  let totalDiscount = 0;
  let totalTax = 0;

  this.items.forEach((item) => {
    const gross     = item.quantity * item.unitPrice;
    const discAmt   = (gross * item.discount) / 100;
    const taxAmt    = ((gross - discAmt) * item.tax) / 100;
    item.lineTotal  = +(gross - discAmt + taxAmt).toFixed(2);
    subTotal       += gross;
    totalDiscount  += discAmt;
    totalTax       += taxAmt;
  });

  this.subTotal      = +subTotal.toFixed(2);
  this.totalDiscount = +totalDiscount.toFixed(2);
  this.totalTax      = +totalTax.toFixed(2);
  this.grandTotal    = +(subTotal - totalDiscount + totalTax).toFixed(2);
  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);
