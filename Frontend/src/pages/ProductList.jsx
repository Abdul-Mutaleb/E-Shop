import { useState, useEffect } from 'react'
import { productAPI, categoryAPI } from '../services/api'
import ProductCard from "../components/ProductCard";

export default function ProductList() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [meta, setMeta] = useState(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    categoryAPI.getAll().then(r => setCategories(r.data))
  }, [])

  useEffect(() => {
    setLoading(true)
    productAPI.getAll({ search, category_id: categoryId || undefined, page })
      .then(r => { setProducts(r.data.data); setMeta(r.data) })
      .finally(() => setLoading(false))
  }, [search, categoryId, page])

  return (
    <div className="container py-4">
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <input type="text" className="form-control"
            placeholder="Search products..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <div className="col-md-4">
          <select className="form-select"
            value={categoryId} onChange={e => { setCategoryId(e.target.value); setPage(1) }}>
            <option value="">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
      ) : (
        <>
          <div className="row row-cols-1 row-cols-md-3 row-cols-lg-4 g-4">
            {products.map(p => (
              <div className="col" key={p.id}><ProductCard product={p} /></div>
            ))}
          </div>

          {meta && meta.last_page > 1 && (
            <nav className="mt-4 d-flex justify-content-center">
              <ul className="pagination">
                {[...Array(meta.last_page)].map((_, i) => (
                  <li key={i} className={`page-item ${page === i+1 ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(i+1)}>{i+1}</button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </>
      )}
    </div>
  )
}