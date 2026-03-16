import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { orderAPI } from '../services/api'
import Spinner from '../components/Spinner'

const STATUS_BADGE = {
  pending:    'warning',
  processing: 'info',
  shipped:    'primary',
  delivered:  'success',
  cancelled:  'danger',
}

export default function OrderHistory() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const { state } = useLocation()

  useEffect(() => {
    orderAPI.getAll()
      .then(r => setOrders(r.data.data || r.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">My Orders</h2>

      {state?.success && (
        <div className="alert alert-success alert-dismissible">
          ✅ {state.success}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <div className="fs-1 mb-3">📦</div>
          <h4>No orders yet</h4>
        </div>
      ) : (
        orders.map(order => (
          <div key={order.id} className="card border-0 shadow-sm mb-3">
            <div className="card-header bg-white d-flex justify-content-between align-items-center">
              <div>
                <strong>{order.order_number}</strong>
                <small className="text-muted ms-3">
                  {new Date(order.created_at).toLocaleDateString()}
                </small>
              </div>
              <span className={`badge bg-${STATUS_BADGE[order.status] || 'secondary'}`}>
                {order.status}
              </span>
            </div>
            <div className="card-body">
              {order.order_items?.map(item => (
                <div key={item.id} className="d-flex justify-content-between mb-1">
                  <span>{item.product_name} <span className="text-muted">×{item.quantity}</span></span>
                  <span>${Number(item.subtotal).toFixed(2)}</span>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between">
                <div>
                  <small className="text-muted">Shipping to: {order.shipping_name}, {order.shipping_city}</small>
                  <br />
                  <small className="text-muted">Payment: {order.payment_method.toUpperCase()}</small>
                </div>
                <div className="text-end">
                  <strong>Total: ${Number(order.total_amount).toFixed(2)}</strong>
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
