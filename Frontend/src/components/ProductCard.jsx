import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useNavigate } from 'react-router-dom'

const IMG_BASE = 'http://localhost:8000/storage/'
const PLACEHOLDER = 'https://via.placeholder.com/300x200?text=No+Image'

export default function ProductCard({ product }) {
  const { user }        = useAuth()
  const { addToCart }   = useCart()
  const navigate        = useNavigate()
  const price           = product.sale_price || product.price
  const imgSrc          = product.image ? IMG_BASE + product.image : PLACEHOLDER

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return }
    const result = await addToCart(product.id, 1)
    if (!result.success) alert(result.message)
  }

  return (
    <div className="card h-100 border-0 shadow-sm">
      <Link to={`/products/${product.slug}`}>
        <img src={imgSrc} className="card-img-top" alt={product.name}
          style={{ height: '200px', objectFit: 'cover' }} />
      </Link>
      {product.is_featured && (
        <span className="position-absolute top-0 start-0 m-2 badge bg-warning text-dark">
          Featured
        </span>
      )}
      <div className="card-body d-flex flex-column">
        <span className="badge bg-secondary mb-2 align-self-start">
          {product.category?.name}
        </span>
        <h6 className="card-title fw-semibold">
          <Link to={`/products/${product.slug}`} className="text-dark text-decoration-none">
            {product.name}
          </Link>
        </h6>
        <div className="mt-auto">
          <div className="d-flex align-items-center gap-2 mb-2">
            <span className="fw-bold text-primary fs-6">
              ${Number(price).toFixed(2)}
            </span>
            {product.sale_price && (
              <span className="text-muted text-decoration-line-through small">
                ${Number(product.price).toFixed(2)}
              </span>
            )}
          </div>
          <button
            className="btn btn-primary w-100 btn-sm"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? '❌ Out of Stock' : '🛒 Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}