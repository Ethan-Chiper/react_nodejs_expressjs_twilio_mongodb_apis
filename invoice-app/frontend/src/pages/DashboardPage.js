import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getInvoiceStats, getInvoices } from '../services/api';
import { FileText, CheckCircle, Clock, DollarSign, Plus } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

export default function DashboardPage() {
  const [stats,    setStats]    = useState(null);
  const [recent,   setRecent]   = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([getInvoiceStats(), getInvoices({ limit: 5 })])
      .then(([s, i]) => { setStats(s.data.data); setRecent(i.data.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen" style={{ height: 400 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back! Here's your overview.</p>
        </div>
        <Link to="/invoices/create" className="btn btn-primary">
          <Plus size={16} /> New Invoice
        </Link>
      </div>

      <div className="stat-grid">
        <div className="stat-card purple">
          <p className="stat-label">Total Invoices</p>
          <p className="stat-value">{stats?.total ?? 0}</p>
          <FileText size={32} style={{ position: 'absolute', right: 16, top: 20, opacity: 0.1 }} />
        </div>
        <div className="stat-card green">
          <p className="stat-label">Completed</p>
          <p className="stat-value">{stats?.completed ?? 0}</p>
          <CheckCircle size={32} style={{ position: 'absolute', right: 16, top: 20, opacity: 0.1 }} />
        </div>
        <div className="stat-card amber">
          <p className="stat-label">Pending</p>
          <p className="stat-value">{stats?.pending ?? 0}</p>
          <Clock size={32} style={{ position: 'absolute', right: 16, top: 20, opacity: 0.1 }} />
        </div>
        <div className="stat-card pink">
          <p className="stat-label">Total Revenue</p>
          <p className="stat-value">₹{(stats?.revenue ?? 0).toLocaleString('en-IN')}</p>
          <DollarSign size={32} style={{ position: 'absolute', right: 16, top: 20, opacity: 0.1 }} />
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Invoices</h2>
          <Link to="/invoices" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice #</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((inv) => (
                <tr key={inv._id}>
                  <td><Link to={`/invoices/${inv._id}`} style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>{inv.invoiceNumber}</Link></td>
                  <td>{inv.customerSnapshot?.name}</td>
                  <td style={{ fontWeight: 600 }}>₹{inv.grandTotal?.toLocaleString('en-IN')}</td>
                  <td><StatusBadge status={inv.status} /></td>
                  <td className="text-muted">{new Date(inv.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No invoices yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
