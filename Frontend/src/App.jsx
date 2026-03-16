import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import MainLayout      from './layouts/MainLayout'
import AdminLayout     from './layouts/AdminLayout'
import ProtectedRoute  from './router/ProtectedRoute'

import Home              from './pages/Home'
import Login             from './pages/Login'
import Register          from './pages/Register'
import ProductList       from './pages/ProductList'
import ProductDetails    from './pages/ProductDetails'
import Cart              from './pages/Cart'
import Checkout          from './pages/Checkout'
import OrderHistory      from './pages/OrderHistory'
import UserDashboard     from './pages/UserDashboard'
import AdminDashboard    from './pages/AdminDashboard'
import AdminProducts     from './pages/AdminProducts'
import AdminCategories   from './pages/AdminCategories'

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Routes>

            {/* ══ PUBLIC + USER ROUTES (MainLayout with top Navbar) ══ */}
            <Route path="/" element={<MainLayout />}>
              <Route index             element={<Home />} />
              <Route path="login"      element={<Login />} />
              <Route path="register"   element={<Register />} />
              <Route path="products"   element={<ProductList />} />
              <Route path="products/:slug" element={<ProductDetails />} />

              {/* ✅ Customer-only routes (login required, admin blocked) */}
              <Route element={<ProtectedRoute />}>
                <Route path="dashboard" element={<UserDashboard />} />
                <Route path="cart"      element={<Cart />} />
                <Route path="checkout"  element={<Checkout />} />
                <Route path="orders"    element={<OrderHistory />} />
              </Route>
            </Route>

            {/* ══ ADMIN ROUTES (AdminLayout with left Sidebar) ══ */}
            {/* ✅ Completely separate from user routes — /admin prefix */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route element={<ProtectedRoute adminOnly />}>
                <Route index                  element={<AdminDashboard />} />
                <Route path="products"        element={<AdminProducts />} />
                <Route path="categories"      element={<AdminCategories />} />
              </Route>
            </Route>

          </Routes>
        </Router>
      </CartProvider>
    </AuthProvider>
  )
}

export default App