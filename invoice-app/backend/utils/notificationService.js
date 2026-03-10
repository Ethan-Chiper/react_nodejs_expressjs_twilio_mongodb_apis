const twilio = require('twilio');

/**
 * Lazy Twilio client — only created when actually needed.
 * This prevents a crash on startup when .env credentials are missing.
 */
let _client = null;
const getClient = () => {
  if (_client) return _client;

  const sid   = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;

  if (!sid || !token) {
    throw new Error(
      '❌  Twilio credentials missing. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in your .env file.'
    );
  }

  _client = twilio(sid, token);
  return _client;
};

/**
 * Build a human-readable invoice message
 */
const buildInvoiceMessage = (invoice) => {
  const itemLines = invoice.items
    .map(
      (item, i) =>
        `  ${i + 1}. ${item.productName} x${item.quantity} @ ₹${item.unitPrice.toFixed(2)} = ₹${item.lineTotal.toFixed(2)}`
    )
    .join('\n');

  return `
🧾 *INVOICE RECEIPT*
━━━━━━━━━━━━━━━━━━━━
Invoice No : ${invoice.invoiceNumber}
Date       : ${new Date(invoice.createdAt).toLocaleDateString('en-IN')}
Status     : ✅ ${invoice.status}
━━━━━━━━━━━━━━━━━━━━
Dear ${invoice.customerSnapshot.name},

Thank you for your business! Here are your invoice details:

📦 *ITEMS*
${itemLines}

━━━━━━━━━━━━━━━━━━━━
Sub Total  : ₹${invoice.subTotal.toFixed(2)}
Discount   : -₹${invoice.totalDiscount.toFixed(2)}
Tax        : +₹${invoice.totalTax.toFixed(2)}
━━━━━━━━━━━━━━━━━━━━
💰 TOTAL   : ₹${invoice.grandTotal.toFixed(2)}
━━━━━━━━━━━━━━━━━━━━
${invoice.notes ? `📝 Notes: ${invoice.notes}\n` : ''}
For any queries, please contact us.
Thank you! 🙏
  `.trim();
};

/**
 * Send SMS notification
 */
const sendSMS = async (phone, message) => {
  const msg = await getClient().messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phone,
  });
  console.log(`📱 SMS sent → SID: ${msg.sid}`);
  return msg;
};

/**
 * Send WhatsApp notification
 */
const sendWhatsApp = async (phone, message) => {
  const toWhatsApp = phone.startsWith('whatsapp:') ? phone : `whatsapp:${phone}`;
  const msg = await getClient().messages.create({
    body: message,
    from: process.env.TWILIO_WHATSAPP_NUMBER,
    to: toWhatsApp,
  });
  console.log(`💬 WhatsApp sent → SID: ${msg.sid}`);
  return msg;
};

/**
 * Main dispatcher — sends based on NOTIFICATION_METHOD env var
 */
const sendInvoiceNotification = async (invoice) => {
  // Skip silently if Twilio is not configured
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    console.warn('⚠️  Twilio not configured — notification skipped. Add credentials to .env to enable.');
    return { sent: false, reason: 'Twilio not configured' };
  }

  const phone = invoice.customerSnapshot?.phone;
  if (!phone) {
    console.warn('⚠️  No customer phone — notification skipped');
    return { sent: false, reason: 'No phone number' };
  }

  const method  = (process.env.NOTIFICATION_METHOD || 'sms').toLowerCase();
  const message = buildInvoiceMessage(invoice);
  const results = {};

  try {
    if (method === 'sms' || method === 'both') {
      results.sms = await sendSMS(phone, message);
    }
    if (method === 'whatsapp' || method === 'both') {
      results.whatsapp = await sendWhatsApp(phone, message);
    }
    return { sent: true, method, results };
  } catch (err) {
    console.error('❌  Notification error:', err.message);
    return { sent: false, error: err.message };
  }
};

module.exports = { sendInvoiceNotification, buildInvoiceMessage };
