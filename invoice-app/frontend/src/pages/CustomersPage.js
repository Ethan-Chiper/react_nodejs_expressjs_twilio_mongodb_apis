import React, { useState, useEffect, useCallback } from 'react';
import { getCustomers, createCustomer, updateCustomer } from '../services/api';
import { Plus, Edit2, X } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { name: '', email: '', phone: '', address: '', company: '' };

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [modal,     setModal]     = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [form,      setForm]      = useState(EMPTY);
  const [saving,    setSaving]    = useState(false);
  const [search,    setSearch]    = useState('');

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data } = await getCustomers({ search });
    setCustomers(data.data);
    setLoading(false);
  }, [search]);

  useEffect(() => { fetch(); }, [fetch]);

  const openCreate = () => { setForm(EMPTY); setEditing(null); setModal(true); };
  const openEdit   = (c) => { setForm(c); setEditing(c._id); setModal(true); };
  const closeModal = ()  => { setModal(false); setEditing(null); };
  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) await updateCustomer(editing, form);
      else         await createCustomer(form);
      toast.success(editing ? 'Customer updated' : 'Customer created');
      closeModal(); fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-subtitle">{customers.length} customers</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Customer</button>
      </div>

      <div className="card">
        <div className="search-bar">
          <input className="form-control" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Company</th><th>Email</th><th>Phone</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32 }}><div className="spinner" style={{ margin: 'auto' }} /></td></tr>
              ) : customers.map((c) => (
                <tr key={c._id}>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td className="text-muted">{c.company || '—'}</td>
                  <td className="text-muted">{c.email || '—'}</td>
                  <td>{c.phone || '—'}</td>
                  <td>
                    <button className="btn-icon" onClick={() => openEdit(c)}><Edit2 size={14} /></button>
                  </td>
                </tr>
              ))}
              {!loading && customers.length === 0 && (
                <tr><td colSpan={5}><div className="empty-state"><h3>No customers yet</h3><p>Add your first customer</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? 'Edit Customer' : 'New Customer'}</h3>
              <button className="btn-icon" onClick={closeModal}><X size={16} /></button>
            </div>
            <form onSubmit={save}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input name="name" className="form-control" value={form.name} onChange={handle} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input name="company" className="form-control" value={form.company} onChange={handle} />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input name="email" type="email" className="form-control" value={form.email} onChange={handle} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone (E.164 e.g. +919876543210)</label>
                  <input name="phone" className="form-control" placeholder="+919876543210" value={form.phone} onChange={handle} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <textarea name="address" className="form-control" rows={2} value={form.address} onChange={handle} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Customer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
