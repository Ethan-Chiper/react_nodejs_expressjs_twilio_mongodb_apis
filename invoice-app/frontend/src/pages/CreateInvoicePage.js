import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCustomers, getProducts, createInvoice } from '../services/api';
import { Plus, Trash2, ArrowLeft, Send } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY_ITEM = { productId: '', productName: '', unitPrice: 0, quantity: 1, discount: 0, tax: 0 };

export default function CreateInvoicePage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products,  setProducts]  = useState([]);
  const [loading,   setLoading]   = useState(false);

  const [form, setForm] = useState({
    customerId: '',
    dueDate: '',
    notes: '',
    items: [{ ...EMPTY_ITEM }],
  });

  useEffect(() => {
    Promise.all([getCustomers(), getProducts({ isActive: true })]).then(([c, p]) => {
      setCustomers(c.data.data);
      setProducts(p.data.data);
    });
  }, []);

  // ─── Item helpers ────────────────────────────────────────────────────────────
  const updateItem = (idx, field, value) => {
    const items = [...form.items];
    items[idx] = { ...items[idx], [field]: value };

    if (field === 'productId') {
      const prod = products.find((p) => p._id === value);
      if (prod) {
        items[idx].productName = prod.name;
        items[idx].unitPrice   = prod.price;
        items[idx].tax         = prod.tax || 0;
      }
    }
    setForm({ ...form, items });
  };

  const addItem    = () => setForm({ ...form, items: [...form.items, { ...EMPTY_ITEM }] });
  const removeItem = (idx) => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });

  // ─── Compute totals ──────────────────────────────────────────────────────────
  const itemTotals = form.items.map((item) => {
    const gross   = (item.quantity || 0) * (item.unitPrice || 0);
    const disc    = (gross * (item.discount || 0)) / 100;
    const tax     = ((gross - disc) * (item.tax || 0)) / 100;
    return { gross, disc, tax, lineTotal: gross - disc + tax };
  });
  const subTotal      = itemTotals.reduce((s, t) => s + t.gross, 0);
  const totalDiscount = itemTotals.reduce((s, t) => s + t.disc, 0);
  const totalTax      = itemTotals.reduce((s, t) => s + t.tax, 0);
  const grandTotal    = subTotal - totalDiscount + totalTax;

  // ─── Submit ──────────────────────────────────────────────────────────────────
  const submit = async (e) => {
    e.preventDefault();
    if (!form.customerId) return toast.error('Please select a customer');
    if (form.items.some((i) => !i.productId)) return toast.error('Please select a product for each line item');

    setLoading(true);
    try {
      const { data } = await createInvoice(form);
      toast.success('Invoice created! Notification sent to customer.');
      navigate(`/invoices/${data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create invoice');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <button className="btn btn-secondary btn-sm" style={{ marginBottom: 8 }} onClick={() => navigate('/invoices')}>
            <ArrowLeft size={14} /> Back
          </button>
          <h1 className="page-title">Create Invoice</h1>
          <p className="page-subtitle">Fill in the details — invoice will be marked Completed on submit</p>
        </div>
      </div>

      <form onSubmit={submit}>
        {/* ─── Customer & Meta ────────────────────────────────────────────── */}
        <div className="card mb-4">
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Invoice Details</h2>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Customer *</label>
              <select
                className="form-control"
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                required
              >
                <option value="">— Select Customer —</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>{c.name} {c.phone ? `(${c.phone})` : ''}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input
                type="date"
                className="form-control"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea
              className="form-control"
              rows={2}
              placeholder="Payment terms, delivery info..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        </div>

        {/* ─── Line Items ──────────────────────────────────────────────────── */}
        <div className="card mb-4">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>Products / Line Items</h2>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
              <Plus size={14} /> Add Item
            </button>
          </div>

          <div className="table-wrap">
            <table className="line-items-table">
              <thead>
                <tr>
                  <th style={{ minWidth: 200 }}>Product</th>
                  <th style={{ width: 100 }}>Qty</th>
                  <th style={{ width: 120 }}>Unit Price (₹)</th>
                  <th style={{ width: 90 }}>Disc %</th>
                  <th style={{ width: 90 }}>Tax %</th>
                  <th style={{ width: 120 }}>Total (₹)</th>
                  <th style={{ width: 40 }}></th>
                </tr>
              </thead>
              <tbody>
                {form.items.map((item, idx) => (
                  <tr key={idx}>
                    <td>
                      <select
                        className="form-control"
                        value={item.productId}
                        onChange={(e) => updateItem(idx, 'productId', e.target.value)}
                        required
                      >
                        <option value="">— Select —</option>
                        {products.map((p) => (
                          <option key={p._id} value={p._id}>{p.name}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input type="number" className="form-control" min={1}
                        value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', +e.target.value)} />
                    </td>
                    <td>
                      <input type="number" className="form-control" min={0} step="0.01"
                        value={item.unitPrice} onChange={(e) => updateItem(idx, 'unitPrice', +e.target.value)} />
                    </td>
                    <td>
                      <input type="number" className="form-control" min={0} max={100}
                        value={item.discount} onChange={(e) => updateItem(idx, 'discount', +e.target.value)} />
                    </td>
                    <td>
                      <input type="number" className="form-control" min={0} max={100}
                        value={item.tax} onChange={(e) => updateItem(idx, 'tax', +e.target.value)} />
                    </td>
                    <td className="line-total">
                      ₹{itemTotals[idx]?.lineTotal?.toFixed(2) ?? '0.00'}
                    </td>
                    <td>
                      <button type="button" className="remove-btn" onClick={() => removeItem(idx)} disabled={form.items.length === 1}>
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <div className="totals-box">
              <div className="totals-row"><span className="text-muted">Sub Total</span><span>₹{subTotal.toFixed(2)}</span></div>
              <div className="totals-row"><span className="text-muted">Discount</span><span style={{ color: 'var(--accent-2)' }}>-₹{totalDiscount.toFixed(2)}</span></div>
              <div className="totals-row"><span className="text-muted">Tax</span><span style={{ color: 'var(--warning)' }}>+₹{totalTax.toFixed(2)}</span></div>
              <div className="totals-row"><span>Grand Total</span><span style={{ color: 'var(--accent)' }}>₹{grandTotal.toFixed(2)}</span></div>
            </div>
          </div>
        </div>

        {/* ─── Submit ──────────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/invoices')}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Send size={15} />
            {loading ? 'Creating...' : 'Create Invoice & Send Notification'}
          </button>
        </div>
      </form>
    </div>
  );
}
