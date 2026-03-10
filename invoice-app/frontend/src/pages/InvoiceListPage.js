import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getInvoices, deleteInvoice } from '../services/api';
import { Plus, Eye, Trash2, RefreshCw } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import toast from 'react-hot-toast';

const STATUSES = ['', 'Pending', 'Completed', 'Draft', 'Cancelled'];

export default function InvoiceListPage() {
  const [invoices,  setInvoices]  = useState([]);
  const [pagination, setPagination] = useState({});
  const [search,    setSearch]    = useState('');
  const [status,    setStatus]    = useState('');
  const [page,      setPage]      = useState(1);
  const [loading,   setLoading]   = useState(true);
  const navigate = useNavigate();

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getInvoices({ search, status, page, limit: 10 });
      setInvoices(data.data);
      setPagination(data.pagination);
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => { fetchInvoices(); }, [fetchInvoices]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this invoice?')) return;
    try {
      await deleteInvoice(id);
      toast.success('Invoice deleted');
      fetchInvoices();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Invoices</h1>
          <p className="page-subtitle">{pagination.total ?? 0} total invoices</p>
        </div>
        <Link to="/invoices/create" className="btn btn-primary">
          <Plus size={16} /> New Invoice
        </Link>
      </div>

      <div className="card">
        {/* Filters */}
        <div className="search-bar">
          <input
            className="form-control"
            placeholder="Search invoice # or customer..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
          <select className="form-control" style={{ maxWidth: 160 }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            {STATUSES.map((s) => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
          </select>
          <button className="btn-icon" onClick={fetchInvoices} title="Refresh"><RefreshCw size={15} /></button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice #</th><th>Customer</th><th>Items</th>
                <th>Grand Total</th><th>Status</th><th>Notified</th><th>Date</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32 }}><div className="spinner" style={{ margin: 'auto' }} /></td></tr>
              ) : invoices.length === 0 ? (
                <tr><td colSpan={8}>
                  <div className="empty-state">
                    <h3>No invoices found</h3>
                    <p>Create your first invoice to get started</p>
                  </div>
                </td></tr>
              ) : invoices.map((inv) => (
                <tr key={inv._id}>
                  <td style={{ fontWeight: 600, color: 'var(--accent)' }}>{inv.invoiceNumber}</td>
                  <td>
                    <div>{inv.customerSnapshot?.name}</div>
                    <div className="text-muted" style={{ fontSize: 11 }}>{inv.customerSnapshot?.phone}</div>
                  </td>
                  <td className="text-muted">{inv.items?.length} item(s)</td>
                  <td style={{ fontWeight: 700 }}>₹{inv.grandTotal?.toLocaleString('en-IN')}</td>
                  <td><StatusBadge status={inv.status} /></td>
                  <td>
                    {inv.notificationSent
                      ? <span className="notif-sent">✓ Sent ({inv.notificationMethod})</span>
                      : <span className="notif-unsent">—</span>}
                  </td>
                  <td className="text-muted">{new Date(inv.createdAt).toLocaleDateString('en-IN')}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn-icon" onClick={() => navigate(`/invoices/${inv._id}`)} title="View"><Eye size={14} /></button>
                      <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(inv._id)} title="Delete"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex gap-2 items-center" style={{ marginTop: 16, justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
            <span className="text-muted">Page {page} of {pagination.pages}</span>
            <button className="btn btn-secondary btn-sm" disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
