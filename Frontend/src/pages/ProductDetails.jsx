import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { productAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import Spinner from '../components/Spinner'

const IMG_BASE = 'http://localhost:8000/storage/'

export default function ProductDetails() {
  const { slug }           = useParams()
  const { user }           = useAuth()
  const { addToCart }      = useCart()
  const navigate           = useNavigate()
  const [product, setProduct] = useState(null)
  const [qty, setQty]         = useState(1)
  const [loading, setLoading] = useState(true)
  const [adding, setAdding]   = useState(false)
  const [msg, setMsg]         = useState(null)

  useEffect(() => {
    productAPI.getOne(slug)
      .then(r => setProduct(r.data))
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false))
  }, [slug])

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return }
    setAdding(true)
    const result = await addToCart(product.id, qty)
    setMsg(result.success
      ? { type: 'success', text: 'Added to cart!' }
      : { type: 'danger', text: result.message }
    )
    setAdding(false)
    setTimeout(() => setMsg(null), 3000)
  }

  if (loading) return <Spinner />
  if (!product) return null

  const price  = product.sale_price || product.price
  const imgSrc = product.image ? IMG_BASE + product.image : 'https://via.placeholder.com/500x400'

  return (
    <div className="container py-5">
      <div className="row g-5">
        <div className="col-md-5">
          <img src={imgSrc} alt={product.name}
            className="img-fluid rounded shadow-sm w-100"
            style={{ maxHeight: '420px', objectFit: 'cover' }}
          />
        </div>
        <div className="col-md-7">
          <span className="badge bg-secondary mb-2">{product.category?.name}</span>
          <h2 className="fw-bold">{product.name}</h2>

          <div className="d-flex align-items-center gap-3 my-3">
            <span className="fs-3 fw-bold text-primary">${Number(price).toFixed(2)}</span>
            {product.sale_price && (
              <span className="fs-5 text-muted text-decoration-line-through">
                ${Number(product.price).toFixed(2)}
              </span>
            )}
          </div>

          <p className="text-muted">{product.description || 'No description available.'}</p>

          <p className="mb-3">
            <strong>Stock: </strong>
            <span className={product.stock > 0 ? 'text-success' : 'text-danger'}>
              {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
            </span>
          </p>

          {msg && (
            <div className={`alert alert-${msg.type} py-2`}>{msg.text}</div>
          )}

          {product.stock > 0 && (
            <div className="d-flex align-items-center gap-3">
              <div className="input-group" style={{ width: '130px' }}>
                <button className="btn btn-outline-secondary"
                  onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <input type="number" className="form-control text-center"
                  value={qty} readOnly />
                <button className="btn btn-outline-secondary"
                  onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
              </div>
              <button
                className="btn btn-primary px-4"
                onClick={handleAddToCart}
                disabled={adding}
              >
                {adding ? <span className="spinner-border spinner-border-sm me-2" /> : '🛒 '}
                Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}