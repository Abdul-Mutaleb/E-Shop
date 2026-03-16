import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import Spinner from '../components/Spinner'

const IMG_BASE = 'http://localhost:8000/storage/'

export default function Cart() {
  const { cartItems, cartTotal, cartLoading, updateQuantity, removeFromCart } = useCart()

  if (cartLoading) return <Spinner />

  if (cartItems.length === 0) {
    return (
      <div className="container text-center py-5">
        <div className="fs-1 mb-3">🛒</div>
        <h3 className="mb-3">Your cart is empty</h3>
        <Link to="/products" className="btn btn-primary">Continue Shopping</Link>
      </div>
    )
  }

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Shopping Cart</h2>
      <div className="row g-4">

        {/* Cart Items */}
        <div className="col-lg-8">
          {cartItems.map(item => {
            const price  = item.product.sale_price || item.product.price
            const imgSrc = item.product.image
              ? IMG_BASE + item.product.image
              : 'https://via.placeholder.com/80x80'

            return (
              <div key={item.id} className="card border-0 shadow-sm mb-3">
                <div className="card-body">
                  <div className="row align-items-center">
                    <div className="col-auto">
                      <img src={imgSrc} width="80" height="80"
                        style={{ objectFit: 'cover', borderRadius: '8px' }}
                        alt={item.product.name}
                      />
                    </div>
                    <div className="col">
                      <h6 className="mb-1">{item.product.name}</h6>
                      <span className="text-primary fw-semibold">
                        ${Number(price).toFixed(2)}
                      </span>
                    </div>
                    <div className="col-auto">
                      <div className="input-group input-group-sm" style={{ width: '110px' }}>
                        <button className="btn btn-outline-secondary"
                          onClick={() => item.quantity > 1
                            ? updateQuantity(item.id, item.quantity - 1)
                            : removeFromCart(item.id)
                          }>−</button>
                        <span className="form-control text-center">{item.quantity}</span>
                        <button className="btn btn-outline-secondary"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                      </div>
                    </div>
                    <div className="col-auto text-end">
                      <div className="fw-bold">
                        ${(Number(price) * item.quantity).toFixed(2)}
                      </div>
                      <button className="btn btn-link text-danger btn-sm p-0 mt-1"
                        onClick={() => removeFromCart(item.id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Summary */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="fw-bold mb-3">Order Summary</h5>
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal ({cartItems.length} items)</span>
                <span>${Number(cartTotal).toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Shipping</span>
                <span className="text-success">Free</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
                <span>Total</span>
                <span>${Number(cartTotal).toFixed(2)}</span>
              </div>
              <Link to="/checkout" className="btn btn-primary w-100 btn-lg">
                Proceed to Checkout
              </Link>
              <Link to="/products" className="btn btn-outline-secondary w-100 mt-2">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}