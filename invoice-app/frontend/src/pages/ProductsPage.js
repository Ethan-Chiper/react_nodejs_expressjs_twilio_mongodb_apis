import React, { useState, useEffect, useCallback } from 'react';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../services/api';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { name: '', code: '', description: '', price: '', unit: 'pcs', tax: 0, category: '', isActive: true };

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [form,     setForm]     = useState(EMPTY);
  const [saving,   setSaving]   = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data } = await getProducts();
    setProducts(data.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const openCreate = () => { setForm(EMPTY); setEditing(null); setModal(true); };
  const openEdit   = (p)  => { setForm({ ...p, price: p.price.toString() }); setEditing(p._id); setModal(true); };
  const closeModal = ()   => { setModal(false); setEditing(null); };

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) await updateProduct(editing, form);
      else         await createProduct(form);
      toast.success(editing ? 'Product updated' : 'Product created');
      closeModal(); fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete product?')) return;
    try { await deleteProduct(id); toast.success('Deleted'); fetch(); }
    catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">{products.length} products</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Product</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Code</th><th>Category</th><th>Price</th><th>Tax%</th><th>Unit</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32 }}><div className="spinner" style={{ margin: 'auto' }} /></td></tr>
              ) : products.map((p) => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td className="text-muted">{p.code || '—'}</td>
                  <td className="text-muted">{p.category || '—'}</td>
                  <td style={{ fontWeight: 700, color: 'var(--accent)' }}>₹{p.price.toFixed(2)}</td>
                  <td>{p.tax}%</td>
                  <td>{p.unit}</td>
                  <td><span className={`badge ${p.isActive ? 'badge-completed' : 'badge-cancelled'}`}>{p.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn-icon" onClick={() => openEdit(p)}><Edit2 size={14} /></button>
                      <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => remove(p._id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && products.length === 0 && (
                <tr><td colSpan={8}><div className="empty-state"><h3>No products yet</h3><p>Add your first product</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? 'Edit Product' : 'New Product'}</h3>
              <button className="btn-icon" onClick={closeModal}><X size={16} /></button>
            </div>
            <form onSubmit={save}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input name="name" className="form-control" value={form.name} onChange={handle} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Code</label>
                  <input name="code" className="form-control" value={form.code} onChange={handle} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea name="description" className="form-control" rows={2} value={form.description} onChange={handle} />
              </div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input name="price" type="number" min="0" step="0.01" className="form-control" value={form.price} onChange={handle} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Tax %</label>
                  <input name="tax" type="number" min="0" max="100" className="form-control" value={form.tax} onChange={handle} />
                </div>
                <div className="form-group">
                  <label className="form-label">Unit</label>
                  <input name="unit" className="form-control" value={form.unit} onChange={handle} />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input name="category" className="form-control" value={form.category} onChange={handle} />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select name="isActive" className="form-control" value={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.value === 'true' })}>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
