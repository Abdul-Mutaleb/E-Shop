import { useState, useEffect } from 'react'
import { adminAPI, categoryAPI } from '../services/api'
import Spinner from '../components/Spinner'

const IMG_BASE = 'http://localhost:8000/storage/'
const EMPTY_FORM = {
  name:'', description:'', price:'', sale_price:'', stock:'',
  category_id:'', is_featured:false, is_active:true, image:null
}

export default function AdminProducts() {
  const [products, setProducts]     = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading]       = useState(true)
  const [showModal, setShowModal]   = useState(false)
  const [editing, setEditing]       = useState(null)   // null = create, object = edit
  const [form, setForm]             = useState(EMPTY_FORM)
  const [saving, setSaving]         = useState(false)
  const [error, setError]           = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([adminAPI.getProducts(), categoryAPI.getAll()])
      .then(([pRes, cRes]) => {
        setProducts(pRes.data.data || pRes.data)
        setCategories(cRes.data)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setError('')
    setShowModal(true)
  }

  const openEdit = (product) => {
    setEditing(product)
    setForm({
      name:        product.name,
      description: product.description || '',
      price:       product.price,
      sale_price:  product.sale_price || '',
      stock:       product.stock,
      category_id: product.category_id,
      is_featured: product.is_featured,
      is_active:   product.is_active,
      image:       null,
    })
    setError('')
    setShowModal(true)
  }

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target
    if (type === 'file') {
      setForm(prev => ({ ...prev, image: files[0] }))
    } else if (type === 'checkbox') {
      setForm(prev => ({ ...prev, [name]: checked }))
    } else {
      setForm(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== '') {
          if (k === 'is_featured' || k === 'is_active') {
            fd.append(k, v ? '1' : '0')
          } else {
            fd.append(k, v)
          }
        }
      })
      if (editing) {
        await adminAPI.updateProduct(editing.id, fd)
      } else {
        await adminAPI.createProduct(fd)
      }
      setShowModal(false)
      load()
    } catch (err) {
      const errs = err.response?.data?.errors
      setError(errs
        ? Object.values(errs).flat().join(' | ')
        : err.response?.data?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return
    await adminAPI.deleteProduct(id)
    load()
  }

  if (loading) return <Spinner />

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Products</h2>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Product</button>
      </div>

      <div className="table-responsive card border-0 shadow-sm">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Image</th><th>Name</th><th>Category</th>
              <th>Price</th><th>Stock</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td>
                  <img
                    src={p.image ? IMG_BASE + p.image : 'https://via.placeholder.com/50'}
                    width="50" height="50"
                    style={{ objectFit:'cover', borderRadius:'6px' }}
                    alt={p.name}
                  />
                </td>
                <td><strong>{p.name}</strong></td>
                <td>{p.category?.name}</td>
                <td>
                  ${Number(p.price).toFixed(2)}
                  {p.sale_price && (
                    <small className="text-success d-block">
                      Sale: ${Number(p.sale_price).toFixed(2)}
                    </small>
                  )}
                </td>
                <td>
                  <span className={p.stock < 5 ? 'text-danger fw-bold' : ''}>
                    {p.stock}
                  </span>
                </td>
                <td>
                  <span className={`badge bg-${p.is_active ? 'success' : 'secondary'}`}>
                    {p.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-outline-primary btn-sm me-2"
                    onClick={() => openEdit(p)}>Edit</button>
                  <button className="btn btn-outline-danger btn-sm"
                    onClick={() => handleDelete(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ background:'rgba(0,0,0,.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editing ? 'Edit Product' : 'Add Product'}</h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {error && <div className="alert alert-danger">{error}</div>}
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label">Product Name *</label>
                      <input name="name" className="form-control"
                        value={form.name} onChange={handleChange} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Category *</label>
                      <select name="category_id" className="form-select"
                        value={form.category_id} onChange={handleChange} required>
                        <option value="">Select category</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Stock *</label>
                      <input type="number" name="stock" className="form-control"
                        value={form.stock} onChange={handleChange} required min="0" />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Price *</label>
                      <input type="number" name="price" className="form-control"
                        value={form.price} onChange={handleChange} required min="0" step="0.01" />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Sale Price</label>
                      <input type="number" name="sale_price" className="form-control"
                        value={form.sale_price} onChange={handleChange} min="0" step="0.01" />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Description</label>
                      <textarea name="description" className="form-control" rows="3"
                        value={form.description} onChange={handleChange} />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Product Image</label>
                      <input type="file" name="image" className="form-control"
                        accept="image/*" onChange={handleChange} />
                      {editing?.image && !form.image && (
                        <img src={IMG_BASE + editing.image} height="60"
                          className="mt-2 rounded" alt="current" />
                      )}
                    </div>
                    <div className="col-6">
                      <div className="form-check">
                        <input type="checkbox" className="form-check-input"
                          name="is_featured" id="is_featured"
                          checked={form.is_featured} onChange={handleChange} />
                        <label className="form-check-label" htmlFor="is_featured">Featured</label>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="form-check">
                        <input type="checkbox" className="form-check-input"
                          name="is_active" id="is_active"
                          checked={form.is_active} onChange={handleChange} />
                        <label className="form-check-label" htmlFor="is_active">Active</label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary"
                    onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : (editing ? 'Update' : 'Create')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}