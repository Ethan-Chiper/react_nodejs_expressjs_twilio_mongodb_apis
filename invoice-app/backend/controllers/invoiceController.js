const Invoice  = require('../models/Invoice');
const Customer = require('../models/Customer');
const Product  = require('../models/Product');
const { sendInvoiceNotification } = require('../utils/notificationService');

// ─── GET /api/invoices ────────────────────────────────────────────────────────
exports.getAllInvoices = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { 'customerSnapshot.name': { $regex: search, $options: 'i' } },
      ];
    }

    const total    = await Invoice.countDocuments(query);
    const invoices = await Invoice.find(query)
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      data: invoices,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/invoices/:id ────────────────────────────────────────────────────
exports.getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customer')
      .populate('items.product');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, data: invoice });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/invoices ───────────────────────────────────────────────────────
exports.createInvoice = async (req, res) => {
  try {
    const { customerId, items, dueDate, notes } = req.body;

    // Validate customer
    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });

    // Validate & enrich each line item with current product data
    const enrichedItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.productId} not found` });
      }
      enrichedItems.push({
        product:     product._id,
        productName: product.name,
        productCode: product.code,
        quantity:    item.quantity,
        unitPrice:   item.unitPrice ?? product.price,
        discount:    item.discount  ?? 0,
        tax:         item.tax       ?? product.tax ?? 0,
      });
    }

    // Create invoice with status = Completed
    const invoice = await Invoice.create({
      customer: customer._id,
      customerSnapshot: {
        name:  customer.name,
        email: customer.email,
        phone: customer.phone,
      },
      items:     enrichedItems,
      dueDate,
      notes,
      status:    'Completed',
      createdBy: req.user?._id,
    });

    // Send notification
    const notifResult = await sendInvoiceNotification(invoice);
    invoice.notificationSent   = notifResult.sent;
    invoice.notificationMethod = notifResult.method || 'none';
    await invoice.save();

    res.status(201).json({
      success: true,
      message: 'Invoice created and notification sent',
      data: invoice,
      notification: notifResult,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── PUT /api/invoices/:id ────────────────────────────────────────────────────
exports.updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    if (invoice.status === 'Completed') {
      return res.status(400).json({ success: false, message: 'Completed invoices cannot be edited' });
    }

    const { notes, dueDate, status } = req.body;
    if (notes   !== undefined) invoice.notes   = notes;
    if (dueDate !== undefined) invoice.dueDate = dueDate;
    if (status  !== undefined) invoice.status  = status;

    await invoice.save();
    res.json({ success: true, data: invoice });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── DELETE /api/invoices/:id ─────────────────────────────────────────────────
exports.deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, message: 'Invoice deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/invoices/:id/resend ────────────────────────────────────────────
exports.resendNotification = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });

    const notifResult = await sendInvoiceNotification(invoice);
    invoice.notificationSent   = notifResult.sent;
    invoice.notificationMethod = notifResult.method || invoice.notificationMethod;
    await invoice.save();

    res.json({ success: true, message: 'Notification resent', notification: notifResult });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/invoices/stats ──────────────────────────────────────────────────
exports.getStats = async (req, res) => {
  try {
    const [stats] = await Invoice.aggregate([
      {
        $group: {
          _id: null,
          total:     { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          pending:   { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
          revenue:   { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, '$grandTotal', 0] } },
        },
      },
    ]);
    res.json({ success: true, data: stats || { total: 0, completed: 0, pending: 0, revenue: 0 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
