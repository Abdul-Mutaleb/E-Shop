import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { user, logout }   = useAuth()
  const { cartCount }      = useCart()
  const navigate           = useNavigate()
  console.log(navigate);
  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
      <div className="container-fluid px-3 px-lg-4">
        <Link className="navbar-brand fw-bold fs-5" to="/">🛒 ShopNow</Link>

        {/* ✅ RESPONSIVE: Mobile এ cart count + toggler দেখাবে */}
        <div className="d-flex align-items-center gap-2 d-lg-none">
          {user && (
            <Link className="nav-link text-white position-relative" to="/cart">
              🛒
              {cartCount > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle
                  badge rounded-pill bg-danger" style={{ fontSize: '10px' }}>
                  {cartCount}
                </span>
              )}
            </Link>
          )}
          <button className="navbar-toggler border-0" type="button"
            data-bs-toggle="collapse" data-bs-target="#mainNav"
            aria-controls="mainNav" aria-expanded="false">
            <span className="navbar-toggler-icon" />
          </button>
        </div>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/">Home</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/products">Products</Link>
            </li>
            {user && user.role !== 'admin' && (
              <li className="nav-item">
                <Link className="nav-link" to="/dashboard">My Dashboard</Link>
              </li>
            )}
          </ul>

          <ul className="navbar-nav gap-1 align-items-lg-center">
            {user ? (
              <>
                {/* ✅ Cart only for non-admin users */}
                {user.role !== 'admin' && (
                  <li className="nav-item">
                    <Link className="nav-link position-relative" to="/cart">
                      🛒
                      {cartCount > 0 && (
                        <span className="position-absolute top-0 start-100 translate-middle
                          badge rounded-pill bg-danger">
                          {cartCount}
                        </span>
                      )}
                    </Link>
                  </li>
                )}
                <li className="nav-item">
                  <span className="nav-link text-muted small">
                    {user.role === 'admin' ? '👑' : '👤'} {user.name}
                  </span>
                </li>
                {user.role === 'admin' && (
                  <li className="nav-item">
                    <Link className="btn btn-warning btn-sm ms-1 text-dark" to="/admin">
                      ⚙️ Admin Panel
                    </Link>
                  </li>
                )}
                <li className="nav-item">
                  <button className="btn btn-outline-light btn-sm ms-1"
                    onClick={handleLogout}>
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">Login</Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-primary btn-sm ms-1" to="/register">
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  )
}