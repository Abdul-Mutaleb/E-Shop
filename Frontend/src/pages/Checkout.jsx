import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { orderAPI } from '../services/api'
import { useCart } from '../context/CartContext'

export default function Checkout() {
  const { cartItems, cartTotal, clearCartLocally } = useCart()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    shipping_name:    '',
    shipping_phone:   '',
    shipping_address: '',
    shipping_city:    '',
    payment_method:   'cod',
    notes:            '',
  })
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)
    try {
      const res = await orderAPI.place(form)
      clearCartLocally()
      navigate('/orders', {
        state: { success: `Order ${res.data.order_number} placed successfully!` }
      })
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors)
      } else {
        setErrors({ general: err.response?.data?.message || 'Failed to place order' })
      }
    } finally {
      setLoading(false)
    }
  }

  if (cartItems.length === 0) {
    navigate('/cart')
    return null
  }

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Checkout</h2>
      <div className="row g-4">

        {/* Shipping Form */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Shipping Details</h5>

              {errors.general && (
                <div className="alert alert-danger">{errors.general}</div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  {[
                    ['shipping_name',    'Full Name',      'text',  'col-12'],
                    ['shipping_phone',   'Phone Number',   'tel',   'col-12'],
                    ['shipping_address', 'Street Address', 'text',  'col-12'],
                    ['shipping_city',    'City',           'text',  'col-12'],
                  ].map(([name, label, type, col]) => (
                    <div className={col} key={name}>
                      <label className="form-label">{label}</label>
                      <input
                        type={type}
                        name={name}
                        className={`form-control ${errors[name] ? 'is-invalid' : ''}`}
                        value={form[name]}
                        onChange={handleChange}
                        required
                      />
                      {errors[name] && (
                        <div className="invalid-feedback">{errors[name][0]}</div>
                      )}
                    </div>
                  ))}

                  <div className="col-12">
                    <label className="form-label">Payment Method</label>
                    <select
                      name="payment_method"
                      className="form-select"
                      value={form.payment_method}
                      onChange={handleChange}
                    >
                      <option value="cod">Cash on Delivery</option>
                      <option value="card">Credit / Debit Card</option>
                      <option value="bank_transfer">Bank Transfer</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label">Order Notes (optional)</label>
                    <textarea
                      name="notes"
                      className="form-control"
                      rows="3"
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="Special delivery instructions..."
                    />
                  </div>

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-success w-100 btn-lg"
                      disabled={loading}
                    >
                      {loading
                        ? <><span className="spinner-border spinner-border-sm me-2" />Placing order...</>
                        : '✅ Place Order'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Your Order</h5>
              {cartItems.map(item => {
                const price = item.product.sale_price || item.product.price
                return (
                  <div key={item.id} className="d-flex justify-content-between mb-2">
                    <span>{item.product.name} <span className="text-muted">×{item.quantity}</span></span>
                    <span>${(Number(price) * item.quantity).toFixed(2)}</span>
                  </div>
                )
              })}
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>Total</span>
                <span>${Number(cartTotal).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}