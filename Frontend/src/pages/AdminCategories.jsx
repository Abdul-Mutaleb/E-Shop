import { useState, useEffect } from 'react'
import { adminAPI } from '../services/api'
import Spinner from '../components/Spinner'

const EMPTY_FORM = { name: '', description: '', is_active: true }

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading]       = useState(true)
  const [showModal, setShowModal]   = useState(false)
  const [editing, setEditing]       = useState(null)
  const [form, setForm]             = useState(EMPTY_FORM)
  const [saving, setSaving]         = useState(false)
  const [error, setError]           = useState('')

  const load = () => {
    setLoading(true)
    adminAPI.getCategories()
      .then(r => setCategories(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setEditing(null); setForm(EMPTY_FORM); setError(''); setShowModal(true)
  }
  const openEdit = (cat) => {
    setEditing(cat)
    setForm({ name: cat.name, description: cat.description || '', is_active: cat.is_active, image: null })
    setError(''); setShowModal(true)
  }

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target
    if (type === 'file')     setForm(p => ({ ...p, image: files[0] }))
    else if (type === 'checkbox') setForm(p => ({ ...p, [name]: checked }))
    else setForm(p => ({ ...p, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== '') {
          fd.append(k, k === 'is_active' ? (v ? '1' : '0') : v)
        }
      })
      if (editing) await adminAPI.updateCategory(editing.id, fd)
      else         await adminAPI.createCategory(fd)
      setShowModal(false); load()
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return
    await adminAPI.deleteCategory(id); load()
  }

  if (loading) return <Spinner />

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Categories</h2>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Category</button>
      </div>

      <div className="row row-cols-1 row-cols-md-3 g-3">
        {categories.map(cat => (
          <div key={cat.id} className="col">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="fw-bold">{cat.name}</h6>
                  <small className="text-muted">{cat.products_count} products</small><br />
                  <span className={`badge bg-${cat.is_active ? 'success' : 'secondary'} mt-1`}>
                    {cat.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="d-flex gap-1">
                  <button className="btn btn-outline-primary btn-sm"
                    onClick={() => openEdit(cat)}>Edit</button>
                  <button className="btn btn-outline-danger btn-sm"
                    onClick={() => handleDelete(cat.id)}>Del</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal show d-block" style={{ background:'rgba(0,0,0,.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editing ? 'Edit Category' : 'Add Category'}</h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {error && <div className="alert alert-danger">{error}</div>}
                  <div className="mb-3">
                    <label className="form-label">Name *</label>
                    <input name="name" className="form-control"
                      value={form.name} onChange={handleChange} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea name="description" className="form-control" rows="3"
                      value={form.description} onChange={handleChange} />
                  </div>
                  <div className="form-check">
                    <input type="checkbox" className="form-check-input"
                      name="is_active" id="cat_active"
                      checked={form.is_active} onChange={handleChange} />
                    <label className="form-check-label" htmlFor="cat_active">Active</label>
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