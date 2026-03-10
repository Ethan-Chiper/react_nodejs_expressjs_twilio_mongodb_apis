import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getInvoiceById, resendNotification } from '../services/api';
import { ArrowLeft, RefreshCw, Printer } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import toast from 'react-hot-toast';

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    getInvoiceById(id)
      .then(({ data }) => setInvoice(data.data))
      .catch(() => { toast.error('Invoice not found'); navigate('/invoices'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleResend = async () => {
    setResending(true);
    try {
      await resendNotification(id);
      toast.success('Notification resent!');
      const { data } = await getInvoiceById(id);
      setInvoice(data.data);
    } catch { toast.error('Failed to resend'); }
    finally { setResending(false); }
  };

  if (loading) return <div className="loading-screen" style={{ height: 400 }}><div className="spinner" /></div>;
  if (!invoice) return null;

  const { customerSnapshot: cs, items, invoiceNumber, status, createdAt, dueDate, notes, grandTotal, subTotal, totalDiscount, totalTax, notificationSent, notificationMethod } = invoice;

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/invoices')}>
          <ArrowLeft size={14} /> Back to Invoices
        </button>
      </div>

      <div className="card">
        {/* Header */}
        <div className="invoice-detail-header">
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800 }}>{invoiceNumber}</h1>
            <div className="flex gap-2 items-center mt-1">
              <StatusBadge status={status} />
              {notificationSent
                ? <span className="notif-sent">✓ Notification sent via {notificationMethod}</span>
                : <span className="notif-unsent">No notification sent</span>}
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-secondary" onClick={handleResend} disabled={resending}>
              <RefreshCw size={14} /> {resending ? 'Sending...' : 'Resend Notification'}
            </button>
            <button className="btn btn-secondary" onClick={() => window.print()}>
              <Printer size={14} /> Print
            </button>
          </div>
        </div>

        <hr className="divider" />

        {/* Customer & Meta */}
        <div className="detail-meta">
          <div className="meta-block">
            <label>Customer</label>
            <p style={{ fontWeight: 600 }}>{cs?.name}</p>
            {cs?.email && <p className="text-muted">{cs.email}</p>}
            {cs?.phone && <p className="text-muted">{cs.phone}</p>}
          </div>
          <div className="meta-block">
            <label>Invoice Date</label>
            <p>{new Date(createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
          </div>
          {dueDate && (
            <div className="meta-block">
              <label>Due Date</label>
              <p>{new Date(dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
            </div>
          )}
        </div>

        {/* Line Items */}
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)' }}>Items</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th><th>Product</th><th>Qty</th><th>Unit Price</th><th>Disc%</th><th>Tax%</th><th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i}>
                  <td className="text-muted">{i + 1}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.productName}</div>
                    {item.productCode && <div className="text-muted" style={{ fontSize: 11 }}>Code: {item.productCode}</div>}
                  </td>
                  <td>{item.quantity}</td>
                  <td>₹{item.unitPrice?.toFixed(2)}</td>
                  <td>{item.discount}%</td>
                  <td>{item.tax}%</td>
                  <td className="text-right font-bold" style={{ color: 'var(--accent)' }}>₹{item.lineTotal?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <div className="totals-box">
            <div className="totals-row"><span className="text-muted">Sub Total</span><span>₹{subTotal?.toFixed(2)}</span></div>
            <div className="totals-row"><span className="text-muted">Discount</span><span style={{ color: 'var(--accent-2)' }}>-₹{totalDiscount?.toFixed(2)}</span></div>
            <div className="totals-row"><span className="text-muted">Tax</span><span style={{ color: 'var(--warning)' }}>+₹{totalTax?.toFixed(2)}</span></div>
            <div className="totals-row"><span>Grand Total</span><span style={{ color: 'var(--accent)' }}>₹{grandTotal?.toFixed(2)}</span></div>
          </div>
        </div>

        {notes && (
          <div style={{ marginTop: 24, padding: '14px 16px', background: 'var(--bg-input)', borderRadius: 8, borderLeft: '3px solid var(--accent)' }}>
            <div className="text-muted" style={{ fontSize: 11, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notes</div>
            <p>{notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
