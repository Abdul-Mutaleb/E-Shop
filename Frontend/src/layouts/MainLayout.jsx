import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'

export default function MainLayout() {
  return (
    <>
      <Navbar />
      <main className="min-vh-100">
        <Outlet />
      </main>
      <footer className="bg-dark text-muted text-center py-3 mt-5">
        <small>© 2025 ShopNow. All rights reserved.</small>
      </footer>
    </>
  )
}