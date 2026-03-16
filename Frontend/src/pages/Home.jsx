import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { productAPI, categoryAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import Spinner from '../components/Spinner'

const IMG_BASE    = 'http://localhost:8000/storage/'
const PLACEHOLDER = 'https://via.placeholder.com/300x200?text=No+Image'

export default function Home() {
  const { user }              = useAuth()
  const { addToCart }         = useCart()
  const navigate              = useNavigate()

  const [allProducts, setAllProducts] = useState([])
  const [featured, setFeatured]       = useState([])
  const [categories, setCategories]   = useState([])
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState('')
  const [activeCategory, setActiveCategory] = useState('')
  const [page, setPage]               = useState(1)
  const [meta, setMeta]               = useState(null)
  const [prodLoading, setProdLoading] = useState(false)

  // Fetch categories + featured on mount
  useEffect(() => {
    Promise.all([
      productAPI.getAll({ featured: 1, per_page: 8 }),
      categoryAPI.getAll(),
    ]).then(([pRes, cRes]) => {
      setFeatured(pRes.data.data || [])
      setCategories(cRes.data || [])
    }).finally(() => setLoading(false))
  }, [])

  // Fetch all products with filter
  useEffect(() => {
    setProdLoading(true)
    const params = { page, per_page: 12 }
    if (search)         params.search      = search
    if (activeCategory) params.category_id = activeCategory
    productAPI.getAll(params)
      .then(r => { setAllProducts(r.data.data || []); setMeta(r.data) })
      .finally(() => setProdLoading(false))
  }, [search, activeCategory, page])

  const handleAddToCart = async (product) => {
    if (!user) { navigate('/login'); return }
    const result = await addToCart(product.id, 1)
    if (!result.success) alert(result.message)
  }

  if (loading) return <Spinner />

  return (
    <>
      {/* ════════════════ HERO ════════════════ */}
      <div className="hero-banner">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <p className="mb-2" style={{ color:'var(--accent)', fontWeight:700, fontSize:'13px',
                letterSpacing:'1px', textTransform:'uppercase' }}>
                🛒 Welcome to E-Shop
              </p>
              <h1 className="mb-3">Shop the Latest<br className="d-none d-md-block" />Trends</h1>
              <p className="mb-4">Discover thousands of products at unbeatable prices.
                Free delivery on orders over $50.</p>
              <div className="d-flex gap-3 flex-wrap">
                <Link to="/products" className="btn btn-warning fw-bold px-4">
                  🛍️ Shop Now
                </Link>
                {!user && (
                  <Link to="/register" className="btn btn-outline-light px-4">
                    Join Free
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════ CATEGORIES ════════════════ */}
      {categories.length > 0 && (
        <section className="py-4 py-md-5 bg-white">
          <div className="container">
            <h2 className="page-title mb-4">Shop by Category</h2>
            <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-3">
              {/* All category button */}
              <div className="col">
                <button
                  onClick={() => { setActiveCategory(''); setPage(1) }}
                  className={`btn w-100 h-100 d-flex flex-column align-items-center
                    justify-content-center py-3 ${activeCategory === ''
                    ? 'btn-primary' : 'btn-outline-secondary'}`}
                  style={{ borderRadius:'12px', gap:'6px', minHeight:'90px' }}
                >
                  <span style={{ fontSize:'24px' }}>🏪</span>
                  <span style={{ fontSize:'12px', fontWeight:700 }}>All</span>
                </button>
              </div>
              {categories.map(cat => (
                <div key={cat.id} className="col">
                  <button
                    onClick={() => { setActiveCategory(String(cat.id)); setPage(1) }}
                    className={`btn w-100 h-100 d-flex flex-column align-items-center
                      justify-content-center py-3 ${activeCategory === String(cat.id)
                      ? 'btn-primary' : 'btn-outline-secondary'}`}
                    style={{ borderRadius:'12px', gap:'6px', minHeight:'90px' }}
                  >
                    <span style={{ fontSize:'24px' }}>🛍️</span>
                    <span style={{ fontSize:'12px', fontWeight:700, textAlign:'center',
                      lineHeight:1.3 }}>{cat.name}</span>
                    <span style={{ fontSize:'10px', opacity:.65 }}>{cat.products_count} items</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ════════════════ FEATURED PRODUCTS ════════════════ */}
      {featured.length > 0 && !activeCategory && !search && (
        <section className="py-4 py-md-5">
          <div className="container">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h2 className="page-title mb-0">⭐ Featured</h2>
              <Link to="/products" className="btn btn-outline-primary btn-sm">View All</Link>
            </div>
            <div className="row row-cols-2 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-3">
              {featured.map(p => {
                const price  = p.sale_price || p.price
                const imgSrc = p.image ? IMG_BASE + p.image : PLACEHOLDER
                return (
                  <div key={p.id} className="col">
                    <div className="card product-card h-100 shadow-card">
                      <div className="img-wrap position-relative">
                        <Link to={`/products/${p.slug}`}>
                          <img src={imgSrc} className="card-img-top" alt={p.name} />
                        </Link>
                        {p.is_featured && (
                          <span className="badge bg-warning text-dark position-absolute"
                            style={{ top:'8px', left:'8px', fontSize:'10px' }}>⭐ Featured</span>
                        )}
                      </div>
                      <div className="card-body d-flex flex-column p-3">
                        <span className="badge bg-secondary mb-1 align-self-start"
                          style={{ fontSize:'10px' }}>{p.category?.name}</span>
                        <h6 className="fw-semibold mb-auto" style={{ fontSize:'13px', lineHeight:1.4 }}>
                          <Link to={`/products/${p.slug}`}
                            className="text-dark text-decoration-none">{p.name}</Link>
                        </h6>
                        <div className="mt-2">
                          <div className="d-flex align-items-center gap-2 mb-2">
                            <span className="fw-bold text-primary">${Number(price).toFixed(2)}</span>
                            {p.sale_price && (
                              <span className="text-muted text-decoration-line-through"
                                style={{ fontSize:'12px' }}>${Number(p.price).toFixed(2)}</span>
                            )}
                          </div>
                          <button className="btn btn-primary btn-sm w-100"
                            onClick={() => handleAddToCart(p)} disabled={p.stock === 0}>
                            {p.stock === 0 ? '❌ Out of Stock' : '🛒 Add to Cart'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ════════════════ ALL PRODUCTS ════════════════ */}
      <section className="py-4 py-md-5 bg-white">
        <div className="container">
          <div className="d-flex flex-wrap align-items-center
            justify-content-between gap-3 mb-4">
            <h2 className="page-title mb-0">
              {activeCategory
                ? categories.find(c => String(c.id) === activeCategory)?.name || 'Products'
                : 'All Products'}
            </h2>
            {meta && <small className="text-muted">{meta.total} products found</small>}
          </div>

          {/* Products Grid */}
          {prodLoading ? <Spinner /> : allProducts.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <div style={{ fontSize:'48px' }}>🛍️</div>
              <p className="mt-3">No products found.
                <button className="btn btn-link p-0 ms-1"
                  onClick={() => { setSearch(''); setActiveCategory('') }}>
                  Clear filters
                </button>
              </p>
            </div>
          ) : (
            <>
              <div className="row row-cols-2 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-3">
                {allProducts.map(p => {
                  const price  = p.sale_price || p.price
                  const imgSrc = p.image ? IMG_BASE + p.image : PLACEHOLDER
                  return (
                    <div key={p.id} className="col">
                      <div className="card product-card h-100 shadow-card">
                        <div className="img-wrap position-relative">
                          <Link to={`/products/${p.slug}`}>
                            <img src={imgSrc} className="card-img-top" alt={p.name} />
                          </Link>
                          {p.sale_price && (
                            <span className="badge bg-danger position-absolute"
                              style={{ top:'8px', right:'8px', fontSize:'10px' }}>SALE</span>
                          )}
                        </div>
                        <div className="card-body d-flex flex-column p-3">
                          <span className="badge bg-secondary mb-1 align-self-start"
                            style={{ fontSize:'10px' }}>{p.category?.name}</span>
                          <h6 className="fw-semibold mb-auto" style={{ fontSize:'13px', lineHeight:1.4 }}>
                            <Link to={`/products/${p.slug}`}
                              className="text-dark text-decoration-none">{p.name}</Link>
                          </h6>
                          <div className="mt-2">
                            <div className="d-flex align-items-center gap-2 mb-2">
                              <span className="fw-bold text-primary">${Number(price).toFixed(2)}</span>
                              {p.sale_price && (
                                <span className="text-muted text-decoration-line-through"
                                  style={{ fontSize:'12px' }}>${Number(p.price).toFixed(2)}</span>
                              )}
                            </div>
                            <button className="btn btn-primary btn-sm w-100"
                              onClick={() => handleAddToCart(p)} disabled={p.stock === 0}>
                              {p.stock === 0 ? '❌ Out of Stock' : '🛒 Add to Cart'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Pagination */}
              {meta && meta.last_page > 1 && (
                <div className="d-flex justify-content-center align-items-center gap-2 mt-5">
                  <button className="btn btn-outline-secondary btn-sm"
                    disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                  {Array.from({ length: Math.min(meta.last_page, 5) }, (_, i) => {
                    const p = Math.max(1, Math.min(page - 2, meta.last_page - 4)) + i
                    return (
                      <button key={p}
                        className={`btn btn-sm ${page === p ? 'btn-primary' : 'btn-outline-secondary'}`}
                        onClick={() => setPage(p)}>{p}</button>
                    )
                  })}
                  <button className="btn btn-outline-secondary btn-sm"
                    disabled={page === meta.last_page} onClick={() => setPage(p => p + 1)}>Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ════════════════ FOOTER BANNER ════════════════ */}
      <div className="py-4 py-md-5 text-center"
        style={{ background:'linear-gradient(135deg, var(--primary-l), #fff)' }}>
        <div className="container">
          <h3 className="fw-bold mb-2" style={{ color:'var(--secondary)' }}>
            Ready to start shopping?
          </h3>
          <p className="text-muted mb-3">Join thousands of happy customers today.</p>
          {!user ? (
            <div className="d-flex gap-3 justify-content-center flex-wrap">
              <Link to="/register" className="btn btn-primary px-4">Create Account</Link>
              <Link to="/login"    className="btn btn-outline-primary px-4">Sign In</Link>
            </div>
          ) : (
            <Link to="/dashboard" className="btn btn-primary px-4">Go to My Dashboard</Link>
          )}
        </div>
      </div>
    </>
  )
}