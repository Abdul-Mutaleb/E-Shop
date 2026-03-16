import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { productAPI, categoryAPI, orderAPI } from '../services/api'
import Spinner from '../components/Spinner'

const IMG_BASE   = 'http://localhost:8000/storage/'
const PLACEHOLDER = 'https://via.placeholder.com/300x200?text=No+Image'

const SUB_TABS = [
  { key: 'overview',  label: '🏠 Overview'   },
  { key: 'products',  label: '🛍️ Products'   },
  { key: 'orders',    label: '📦 My Orders'  },
  { key: 'cart',      label: '🛒 Cart'       },
]

export default function UserDashboard() {
  const { user }            = useAuth()
  const { cartCount, cartItems, addToCart } = useCart()
  const navigate            = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [products, setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [orders, setOrders]         = useState([])
  const [search, setSearch]         = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [page, setPage]             = useState(1)
  const [meta, setMeta]             = useState(null)
  const [loading, setLoading]       = useState(false)

  // Fetch products
  useEffect(() => {
    if (activeTab !== 'products') return
    setLoading(true)
    const params = { page }
    if (search)     params.search      = search
    if (categoryId) params.category_id = categoryId
    productAPI.getAll(params)
      .then(r => { setProducts(r.data.data); setMeta(r.data) })
      .finally(() => setLoading(false))
  }, [activeTab, search, categoryId, page])

  // Fetch categories
  useEffect(() => {
    categoryAPI.getAll().then(r => setCategories(r.data))
  }, [])

  // Fetch orders
  useEffect(() => {
    if (activeTab !== 'orders') return
    setLoading(true)
    orderAPI.getAll()
      .then(r => setOrders(r.data.data || r.data))
      .finally(() => setLoading(false))
  }, [activeTab])

  const handleAddToCart = async (product) => {
    const result = await addToCart(product.id, 1)
    if (!result.success) alert(result.message)
  }

  return (
    <div>
      {/* ✅ SECOND NAVBAR — Dashboard Sub-Navigation */}
      <div className="bg-white border-bottom shadow-sm sticky-top" style={{ top: '56px', zIndex: 100 }}>
        <div className="container-fluid px-3 px-lg-4">
          <div className="d-flex align-items-center justify-content-between py-2">
            {/* Welcome + Tab Pills */}
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <span className="fw-semibold text-dark d-none d-md-inline">
                👋 Welcome, {user?.name}
              </span>
              <div className="d-flex gap-1 flex-wrap">
                {SUB_TABS.map(tab => (
                  <button
                    key={tab.key}
                    className={`btn btn-sm ${activeTab === tab.key ? 'btn-primary' : 'btn-outline-secondary'}`}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    {tab.label}
                    {tab.key === 'cart' && cartCount > 0 && (
                      <span className="badge bg-danger ms-1">{cartCount}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            {/* Quick actions */}
            <div className="d-flex gap-2">
              <Link to="/orders" className="btn btn-outline-primary btn-sm d-none d-md-flex">
                All Orders
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ TAB CONTENT ═══ */}
      <div className="container-fluid px-3 px-lg-4 py-4">

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <div>
            <h4 className="fw-bold mb-4">My Dashboard</h4>
            <div className="row g-3 mb-4">
              {[
                { label: 'My Orders',   value: orders.length || '—',  icon: '📦', color: 'primary', tab: 'orders'   },
                { label: 'Cart Items',  value: cartCount,               icon: '🛒', color: 'warning', tab: 'cart'     },
                { label: 'Browse Shop', value: 'View All',              icon: '🛍️', color: 'success', tab: 'products' },
              ].map(({ label, value, icon, color, tab }) => (
                <div key={tab} className="col-6 col-md-4">
                  <div
                    className={`card border-0 shadow-sm h-100 border-start border-4 border-${color}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setActiveTab(tab)}
                  >
                    <div className="card-body">
                      <div className="fs-2 mb-1">{icon}</div>
                      <div className="fw-bold fs-5">{value}</div>
                      <small className="text-muted">{label}</small>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h6 className="fw-semibold mb-3">Quick Actions</h6>
                <div className="d-flex gap-2 flex-wrap">
                  <button className="btn btn-primary" onClick={() => setActiveTab('products')}>
                    🛍️ Browse Products
                  </button>
                  <button className="btn btn-outline-primary" onClick={() => setActiveTab('orders')}>
                    📦 View My Orders
                  </button>
                  <Link to="/cart" className="btn btn-outline-warning">
                    🛒 Go to Cart
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── PRODUCTS TAB ── */}
        {activeTab === 'products' && (
          <div>
            <h4 className="fw-bold mb-3">Browse Products</h4>

            {/* Filters */}
            <div className="row g-2 mb-4">
              <div className="col-md-6">
                <input
                  type="text" className="form-control"
                  placeholder="🔍 Search products..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1) }}
                />
              </div>
              <div className="col-md-4">
                <select className="form-select" value={categoryId}
                  onChange={e => { setCategoryId(e.target.value); setPage(1) }}>
                  <option value="">All Categories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? <Spinner /> : (
              <>
                <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-3">
                  {products.map(p => {
                    const price  = p.sale_price || p.price
                    const imgSrc = p.image ? IMG_BASE + p.image : PLACEHOLDER
                    return (
                      <div key={p.id} className="col">
                        <div className="card h-100 border-0 shadow-sm">
                          <Link to={`/products/${p.slug}`}>
                            <img src={imgSrc} className="card-img-top"
                              alt={p.name} style={{ height: '180px', objectFit: 'cover' }} />
                          </Link>
                          <div className="card-body d-flex flex-column p-3">
                            <span className="badge bg-secondary mb-1 align-self-start small">
                              {p.category?.name}
                            </span>
                            <h6 className="card-title fw-semibold small mb-2">
                              <Link to={`/products/${p.slug}`} className="text-dark text-decoration-none">
                                {p.name}
                              </Link>
                            </h6>
                            <div className="mt-auto">
                              <div className="d-flex align-items-center gap-2 mb-2">
                                <span className="fw-bold text-primary">${Number(price).toFixed(2)}</span>
                                {p.sale_price && (
                                  <span className="text-muted text-decoration-line-through small">
                                    ${Number(p.price).toFixed(2)}
                                  </span>
                                )}
                              </div>
                              <button
                                className="btn btn-primary btn-sm w-100"
                                onClick={() => handleAddToCart(p)}
                                disabled={p.stock === 0}
                              >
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
                  <div className="d-flex justify-content-center gap-2 mt-4">
                    <button className="btn btn-outline-secondary btn-sm"
                      disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                    <span className="align-self-center small text-muted">
                      Page {page} of {meta.last_page}
                    </span>
                    <button className="btn btn-outline-secondary btn-sm"
                      disabled={page === meta.last_page} onClick={() => setPage(p => p + 1)}>Next →</button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ── ORDERS TAB ── */}
        {activeTab === 'orders' && (
          <div>
            <h4 className="fw-bold mb-3">My Orders</h4>
            {loading ? <Spinner /> : orders.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <div className="fs-1">📦</div>
                <p>No orders yet. <button className="btn btn-link p-0"
                  onClick={() => setActiveTab('products')}>Shop now</button></p>
              </div>
            ) : orders.slice(0, 5).map(order => (
              <div key={order.id} className="card border-0 shadow-sm mb-3">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <strong>{order.order_number}</strong>
                    <span className={`badge bg-${
                      { pending:'warning', processing:'info', shipped:'primary',
                        delivered:'success', cancelled:'danger' }[order.status] || 'secondary'}`}>
                      {order.status}
                    </span>
                  </div>
                  <small className="text-muted">
                    {new Date(order.created_at).toLocaleDateString()} —
                    Total: <strong>${Number(order.total_amount).toFixed(2)}</strong>
                  </small>
                </div>
              </div>
            ))}
            <Link to="/orders" className="btn btn-outline-primary btn-sm">View All Orders</Link>
          </div>
        )}

        {/* ── CART TAB ── */}
        {activeTab === 'cart' && (
          <div>
            <h4 className="fw-bold mb-3">My Cart</h4>
            {cartItems.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <div className="fs-1">🛒</div>
                <p>Cart is empty. <button className="btn btn-link p-0"
                  onClick={() => setActiveTab('products')}>Browse products</button></p>
              </div>
            ) : (
              <>
                {cartItems.map(item => (
                  <div key={item.id} className="card border-0 shadow-sm mb-2">
                    <div className="card-body d-flex align-items-center gap-3">
                      <img
                        src={item.product.image ? IMG_BASE + item.product.image : PLACEHOLDER}
                        alt={item.product.name}
                        style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }}
                      />
                      <div className="flex-grow-1">
                        <div className="fw-semibold">{item.product.name}</div>
                        <small className="text-muted">Qty: {item.quantity}</small>
                      </div>
                      <span className="fw-bold text-primary">
                        ${(Number(item.product.sale_price || item.product.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
                <div className="d-flex gap-2 mt-3">
                  <Link to="/cart" className="btn btn-outline-primary">Go to Cart</Link>
                  <Link to="/checkout" className="btn btn-success">✅ Checkout</Link>
                </div>
              </>
            )}
          </div>
        )}

      </div>
    </div>
  )
}