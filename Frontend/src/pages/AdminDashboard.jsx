import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../services/api'
import Spinner from '../components/Spinner'

const STATUS_BADGE = {
  pending:'warning', processing:'info', shipped:'primary',
  delivered:'success', cancelled:'danger'
}

export default function AdminDashboard() {
  const [stats, setStats]   = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = () => {
    Promise.all([adminAPI.stats(), adminAPI.getOrders()])
      .then(([sRes, oRes]) => {
        setStats(sRes.data)
        setOrders((oRes.data.data || oRes.data).slice(0, 10))
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  const handleStatusChange = async (orderId, status) => {
    try {
      await adminAPI.updateOrderStatus(orderId, status)
      setOrders(prev =>
        prev.map(o => o.id === orderId ? { ...o, status } : o)
      )
    } catch (err) {
      alert('Failed to update status')
    }
  }

  if (loading) return <Spinner />

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Admin Dashboard</h2>
        <div className="d-flex gap-2">
          <Link to="/admin/products"   className="btn btn-primary btn-sm">Manage Products</Link>
          <Link to="/admin/categories" className="btn btn-outline-primary btn-sm">Categories</Link>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="row g-3 mb-4">
          {[
            ['📦 Total Orders',    stats.total_orders,    'primary'],
            ['⏳ Pending Orders',  stats.pending_orders,  'warning'],
            ['🛍️ Products',        stats.total_products,  'success'],
            ['👥 Customers',       stats.total_customers, 'info'],
            ['💰 Revenue (Delivered)', `$${Number(stats.total_revenue||0).toFixed(2)}`, 'danger'],
          ].map(([label, value, color]) => (
            <div className="col-sm-6 col-xl" key={label}>
              <div className={`card border-0 shadow-sm border-start border-${color} border-4`}>
                <div className="card-body py-3">
                  <div className="text-muted small">{label}</div>
                  <div className="fs-4 fw-bold">{value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Orders Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white fw-bold">Recent Orders</div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Order Number</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order, idx) => (
                <tr key={order.id}>
                  <td className="text-muted">{idx + 1}</td>
                  <td><strong>{order.order_number}</strong></td>
                  <td>{order.user?.name || '—'}</td>
                  <td>${Number(order.total_amount).toFixed(2)}</td>
                  <td>
                    <span className={`badge bg-${STATUS_BADGE[order.status] || 'secondary'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      style={{ width: '130px' }}
                      value={order.status}
                      onChange={e => handleStatusChange(order.id, e.target.value)}
                    >
                      {['pending','processing','shipped','delivered','cancelled'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="text-muted small">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}